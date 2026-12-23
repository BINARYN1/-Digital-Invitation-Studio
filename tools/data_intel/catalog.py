"""Read real template metadata from the TypeScript seeds.

Sources:
  src/lib/templates/families.ts  (FamilySeed objects)
  src/lib/templates/catalog.ts   (TemplateSeed objects, CATEGORIES, PALETTES)
  src/lib/templates/sitemap-paths.json (authoritative registered ids)
"""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path
from typing import Any

OBJECT_RE = re.compile(r"\{([^{}]*)\}", re.S)


def _field(block: str, name: str) -> str | None:
    match = re.search(rf"\b{name}:\s*'([^']*)'", block)
    return match.group(1) if match else None


def _traits(block: str) -> list[str]:
    match = re.search(r"traits:\s*\[([^\]]*)\]", block, re.S)
    if not match:
        return []
    return re.findall(r"'([^']*)'", match.group(1))


def _is_true(block: str, name: str) -> bool:
    return re.search(rf"\b{name}:\s*true\b", block) is not None


def complexity_of(template: dict[str, Any]) -> str:
    """Same rule as src/lib/template-recommendation.ts getComplexity()."""
    score = len(template.get("traits", []))
    if template.get("threeD") not in (None, "none"):
        score += 3
    if template.get("video"):
        score += 2
    if score <= 4:
        return "simple"
    if score <= 7:
        return "moderate"
    return "complex"


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def load_catalog(root: Path) -> dict[str, Any]:
    families_path = root / "src/lib/templates/families.ts"
    catalog_path = root / "src/lib/templates/catalog.ts"
    sitemap_path = root / "src/lib/templates/sitemap-paths.json"

    templates: dict[str, dict[str, Any]] = {}
    categories: dict[str, dict[str, str]] = {}
    palettes: dict[str, str] = {}
    source_kind = "seed-parse"

    # Preferred source: the real catalog exported from the application with
    # `bun tools/export_template_catalog.mjs` (reports/template-catalog.json).
    export_path = root / "reports/template-catalog.json"
    export_templates: list[dict[str, Any]] = []
    if export_path.exists():
        try:
            exported = json.loads(_read(export_path))
            if isinstance(exported, dict) and isinstance(exported.get("templates"), list):
                export_templates = exported["templates"]
        except json.JSONDecodeError:
            export_templates = []

    sources: list[tuple[str, str]] = []
    if catalog_path.exists():
        sources.append(("catalog.ts", _read(catalog_path)))
    if families_path.exists():
        sources.append(("families.ts", _read(families_path)))

    for source_name, text in sources:
        for match in OBJECT_RE.finditer(text):
            block = match.group(1)
            if "id:" not in block:
                continue

            # Category object: id, name, latin, description, order
            if "latin:" in block and "order:" in block and "category:" not in block:
                cid = _field(block, "id")
                cname = _field(block, "name")
                if cid and cname:
                    categories[cid] = {"id": cid, "name": cname, "latin": _field(block, "latin") or cname}
                continue

            # Palette object: id, name, paper, ink, ...
            if "paper:" in block and "accent:" in block and "category:" not in block:
                pid = _field(block, "id")
                pname = _field(block, "name")
                if pid and pname:
                    palettes[pid] = pname
                continue

            # Template seed object: id, name, category, layout, palette, font, photo, traits, threeD
            if "category:" in block and "layout:" in block and "name:" in block:
                tid = _field(block, "id")
                if not tid:
                    continue
                traits = _traits(block)
                has_video = (
                    _is_true(block, "video")
                    or any("video" in trait.lower() for trait in traits)
                    or tid.startswith("video-")
                    or tid.startswith("cinematic")
                )
                record: dict[str, Any] = {
                    "id": tid,
                    "name": _field(block, "name") or tid,
                    "category": _field(block, "category"),
                    "style": _field(block, "style"),
                    "layout": _field(block, "layout"),
                    "palette": _field(block, "palette"),
                    "palette_name": palettes.get(_field(block, "palette") or "", ""),
                    "font": _field(block, "font"),
                    "photo": _field(block, "photo"),
                    "threeD": _field(block, "threeD") or "none",
                    "traits": traits,
                    "featured": _is_true(block, "featured"),
                    "video": has_video,
                    "source": source_name,
                }
                record["complexity"] = complexity_of(record)
                templates.setdefault(tid, record)

    # Palette names can be defined after the first scan; fill them in.
    for record in templates.values():
        if not record.get("palette_name"):
            record["palette_name"] = palettes.get(record.get("palette") or "", "")

    if export_templates:
        exported_map: dict[str, dict[str, Any]] = {}
        for item in export_templates:
            if not isinstance(item, dict) or not item.get("id"):
                continue
            tid = str(item["id"])
            record = {
                "id": tid,
                "name": str(item.get("name") or tid),
                "category": item.get("category"),
                "style": item.get("style"),
                "layout": item.get("layout"),
                "palette": item.get("palette"),
                "palette_name": item.get("palette_name") or palettes.get(item.get("palette") or "", ""),
                "font": item.get("font"),
                "photo": item.get("photo"),
                "threeD": item.get("threeD") or "none",
                "traits": item.get("traits") if isinstance(item.get("traits"), list) else [],
                "featured": bool(item.get("featured")),
                "archived": bool(item.get("archived")),
                "video": bool(item.get("video")),
                "source": "catalog-export",
            }
            record["complexity"] = complexity_of(record)
            exported_map[tid] = record
        if exported_map:
            templates = exported_map
            source_kind = "catalog-export"

    registered: list[str] = []
    if sitemap_path.exists():
        try:
            data = json.loads(_read(sitemap_path))
            registered = [str(t) for t in data.get("templates", [])]
        except json.JSONDecodeError:
            registered = []

    missing_from_parse = sorted(tid for tid in registered if tid not in templates)
    extra_not_registered = sorted(tid for tid in templates if registered and tid not in registered)
    return {
        "templates": templates,
        "categories": categories,
        "palettes": palettes,
        "registered_ids": registered,
        "parsed_count": len(templates),
        "registered_count": len(registered),
        "missing_from_parse": missing_from_parse,
        "extra_not_registered": extra_not_registered,
        "source": source_kind,
    }


def catalog_summary(catalog: dict[str, Any]) -> dict[str, Any]:
    templates = list(catalog["templates"].values())
    category_counts = Counter(t["category"] or "unknown" for t in templates)
    style_counts = Counter(t["style"] or "unspecified" for t in templates)
    three_d = Counter(t["threeD"] for t in templates)
    complexity = Counter(t["complexity"] for t in templates)
    return {
        "source": catalog.get("source", "seed-parse"),
        "registered_templates": catalog["registered_count"],
        "parsed_templates": catalog["parsed_count"],
        "missing_from_parse": catalog["missing_from_parse"],
        "extra_not_registered": catalog.get("extra_not_registered", []),
        "categories": dict(sorted(category_counts.items(), key=lambda kv: (-kv[1], kv[0]))),
        "styles": dict(sorted(style_counts.items(), key=lambda kv: (-kv[1], kv[0]))),
        "video_templates": sum(1 for t in templates if t["video"]),
        "image_templates": sum(1 for t in templates if not t["video"]),
        "featured_templates": sum(1 for t in templates if t["featured"]),
        "three_d_modes": dict(sorted(three_d.items())),
        "complexity": dict(sorted(complexity.items())),
        "palette_count": len(catalog["palettes"]),
        "category_name_count": len(catalog["categories"]),
    }
