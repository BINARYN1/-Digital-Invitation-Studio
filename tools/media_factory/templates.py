"""Match template definitions with their media assets.

Inputs are real project files:
  src/lib/templates/sitemap-paths.json  (generated template + category ids)
  src/lib/video-mapping.ts              (VIDEO_ASSETS + cfg(...) template rows)
  public/                               (asset files)
"""
from __future__ import annotations

import json
import re
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def load_sitemap_paths(root: Path) -> tuple[list[str], list[str]]:
    path = root / "src/lib/templates/sitemap-paths.json"
    if not path.exists():
        return [], []
    try:
        data = json.loads(_read(path))
    except json.JSONDecodeError:
        return [], []
    templates = [str(t) for t in data.get("templates", [])]
    categories = [str(c) for c in data.get("categories", [])]
    return templates, categories


def parse_video_mapping(root: Path) -> tuple[dict[str, dict[str, str]], list[dict[str, str]]]:
    path = root / "src/lib/video-mapping.ts"
    assets: dict[str, dict[str, str]] = {}
    configs: list[dict[str, str]] = []
    if not path.exists():
        return assets, configs
    text = _read(path)

    marker = "export const VIDEO_ASSETS"
    if marker in text:
        block = text.split(marker, 1)[1]
        if "\n};" in block:
            block = block.split("\n};", 1)[0]
        for match in re.finditer(r"(\w+):\s*\{([^{}]*)\}", block, re.S):
            asset_id, body = match.group(1), match.group(2)
            entry = {"id": asset_id}
            for field in ("desktopSrc", "mobileSrc", "desktopPoster", "mobilePoster"):
                found = re.search(rf"{field}:\s*'([^']+)'", body)
                if found:
                    entry[field] = found.group(1)
            assets[asset_id] = entry

    for match in re.finditer(r"cfg\(\s*'([^']+)'\s*,\s*'([^']+)'", text):
        configs.append({"templateId": match.group(1), "videoId": match.group(2)})

    return assets, configs


def validate_templates(root: Path) -> dict[str, Any]:
    templates, categories = load_sitemap_paths(root)
    assets, configs = parse_video_mapping(root)
    template_set = set(templates)
    counts = Counter(templates)
    duplicate_ids = sorted(tid for tid, count in counts.items() if count > 1)

    public = root / "public"
    catalog_path = root / "src/lib/templates/catalog.ts"
    catalog_text = _read(catalog_path) if catalog_path.exists() else ""
    unknown_categories = [
        category
        for category in categories
        if not re.search(rf"id:\s*'{re.escape(category)}'", catalog_text)
    ]

    # 1. Every video asset source and poster must exist under public/.
    missing_assets: list[dict[str, str]] = []
    for asset_id, entry in sorted(assets.items()):
        for field in ("desktopSrc", "mobileSrc", "desktopPoster", "mobilePoster"):
            rel = entry.get(field)
            if not rel:
                missing_assets.append(
                    {"assetId": asset_id, "field": field, "path": "", "reason": "field missing"}
                )
                continue
            if not (public / rel.lstrip("/")).exists():
                missing_assets.append(
                    {
                        "assetId": asset_id,
                        "field": field,
                        "path": rel,
                        "reason": "file not found under public/",
                    }
                )

    unknown_video_templates = sorted(
        {cfg["templateId"] for cfg in configs if cfg["templateId"] not in template_set}
    )
    unknown_video_assets = sorted(
        {cfg["videoId"] for cfg in configs if cfg["videoId"] not in assets}
    )

    # 2. Image references inside template source files must exist.
    template_image_missing: list[dict[str, str]] = []
    image_ref_re = re.compile(r"""['"](/images/[A-Za-z0-9_\-./]+\.[A-Za-z0-9]{2,5})['"]""")
    tpl_dir = root / "src/lib/templates"
    if tpl_dir.exists():
        for src in sorted(tpl_dir.glob("*.ts")):
            for ref in sorted(set(image_ref_re.findall(_read(src)))):
                if not (public / ref.lstrip("/")).exists():
                    template_image_missing.append(
                        {"source": src.relative_to(root).as_posix(), "path": ref}
                    )

    # 3. Per-template issues for templates mapped to video assets.
    asset_missing_fields: dict[str, list[dict[str, str]]] = {}
    for miss in missing_assets:
        asset_missing_fields.setdefault(miss["assetId"], []).append(miss)

    templates_with_issues: dict[str, list[str]] = {}
    for cfg in configs:
        miss = asset_missing_fields.get(cfg["videoId"])
        if miss:
            bucket = templates_with_issues.setdefault(cfg["templateId"], [])
            for entry in miss:
                text = entry["path"] or f"missing field {entry['field']}"
                if text not in bucket:
                    bucket.append(text)
    for tid in unknown_video_templates:
        templates_with_issues.setdefault(tid, []).append(
            "video config references an unknown template id"
        )

    # Unknown video asset ids are also issues on the templates that use them.
    for cfg in configs:
        if cfg["videoId"] not in assets and cfg["templateId"] in template_set:
            bucket = templates_with_issues.setdefault(cfg["templateId"], [])
            label = f"video asset '{cfg['videoId']}' is not defined"
            if label not in bucket:
                bucket.append(label)

    video_template_ids = sorted({cfg["templateId"] for cfg in configs})
    valid_templates = len([t for t in template_set if t not in templates_with_issues])
    invalid_templates = sorted(t for t in templates_with_issues if t in template_set)

    status = "pass"
    if (
        duplicate_ids
        or unknown_categories
        or missing_assets
        or unknown_video_templates
        or unknown_video_assets
        or template_image_missing
        or invalid_templates
    ):
        status = "fail"

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "status": status,
        "templates_total": len(templates),
        "unique_ids": len(template_set),
        "duplicate_ids": duplicate_ids,
        "categories_total": len(categories),
        "unknown_categories": unknown_categories,
        "video_assets_total": len(assets),
        "video_assets": assets,
        "video_templates_total": len(video_template_ids),
        "image_based_templates_total": max(len(template_set) - len(video_template_ids), 0),
        "valid_templates": valid_templates,
        "invalid_templates": invalid_templates,
        "templates_with_issues": dict(sorted(templates_with_issues.items())),
        "missing_assets": missing_assets,
        "unknown_video_templates": unknown_video_templates,
        "unknown_video_assets": unknown_video_assets,
        "template_image_references_missing": template_image_missing,
    }
