"""Build JSON and Markdown media reports from real checks."""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from . import config
from .formats import human_size
from .inventory import build_inventory
from .quality import check_quality
from .references import scan_references
from .templates import validate_templates
from .video import video_report


def _write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def _write_json(path: Path, data: Any) -> None:
    _write_text(path, json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def render_markdown(report: dict[str, Any], inventory: dict[str, Any]) -> str:
    summary = report["inventory"]
    lines: list[str] = []
    lines.append("# Media Factory Report")
    lines.append("")
    lines.append(f"Generated: {report['generated_at']}")
    lines.append("Tool: `python tools/media.py report`")
    lines.append("")
    lines.append("This report is produced from real files in the repository. It does not guess media facts.")
    lines.append("")
    lines.append("## Inventory")
    lines.append("")
    lines.append(f"- Total files: **{summary['total_files']}**")
    lines.append(f"- Total size: **{summary['total_human']}** ({summary['total_bytes']} bytes)")
    lines.append(f"- Corrupt files: **{len(summary.get('corrupt_files', []))}**")
    lines.append(f"- Duplicate groups: **{len(summary.get('duplicate_groups', []))}**")
    lines.append("")
    lines.append("| Category | Count | Size |")
    lines.append("|---|---:|---:|")
    for category, bucket in summary["by_category"].items():
        lines.append(f"| {category} | {bucket['count']} | {bucket['size_human']} |")
    lines.append("")
    lines.append("### Format distribution")
    lines.append("")
    lines.append("| Format | Files |")
    lines.append("|---|---:|")
    for fmt, count in summary["by_format"].items():
        lines.append(f"| {fmt} | {count} |")
    lines.append("")

    lines.append("## Largest files")
    lines.append("")
    lines.append("| File | Size |")
    lines.append("|---|---:|")
    for entry in report.get("largest_files", []):
        lines.append(f"| {entry['path']} | {entry['size_human']} |")
    lines.append("")

    refs = report["references"]
    lines.append("## Asset references")
    lines.append("")
    lines.append(f"- Source files scanned: **{refs['sources_scanned']}**")
    lines.append(f"- Unique asset references: **{refs['total_unique_references']}**")
    lines.append(f"- Broken references: **{len(refs['broken'])}**")
    lines.append(f"- Unreferenced public media files: **{len(refs['unused_public_assets'])}**")
    lines.append("")
    if refs["broken"]:
        lines.append("### Broken references")
        lines.append("")
        for broken in refs["broken"]:
            lines.append(f"- `{broken['reference']}` (from {', '.join(broken['sources'])})")
        lines.append("")
    if refs["unused_public_assets"]:
        lines.append("### Unreferenced public media")
        lines.append("")
        for asset in refs["unused_public_assets"]:
            lines.append(f"- `{asset}`")
        lines.append("")

    tpl = report["templates"]
    lines.append("## Template asset matching")
    lines.append("")
    lines.append(f"- Status: **{tpl['status']}**")
    lines.append(f"- Templates listed: **{tpl['templates_total']}** (unique ids: {tpl['unique_ids']})")
    lines.append(f"- Video templates: **{tpl['video_templates_total']}**; image-based templates: **{tpl['image_based_templates_total']}**")
    lines.append(f"- Video assets: **{tpl['video_assets_total']}**")
    lines.append(f"- Valid templates: **{tpl['valid_templates']}**; templates with issues: **{len(tpl['invalid_templates'])}**")
    lines.append(f"- Missing video/poster files: **{len(tpl['missing_assets'])}**")
    lines.append(f"- Missing template image references: **{len(tpl['template_image_references_missing'])}**")
    lines.append("")

    videos = report["videos"]
    lines.append("## Video inventory")
    lines.append("")
    lines.append(f"- Video files: **{videos['count']}**")
    lines.append(f"- ffmpeg available: **{'yes' if videos['ffmpeg_available'] else 'no'}**")
    lines.append("")
    lines.append("| File | Size | Dimensions | Duration (s) | Container |")
    lines.append("|---|---:|---|---:|---|")
    for item in videos["items"]:
        dims = f"{item['width']}x{item['height']}" if item.get("width") else "not parsed"
        duration = item.get("duration_s") if item.get("duration_s") is not None else "not parsed"
        lines.append(
            f"| {item['path']} | {item['size_human']} | {dims} | {duration} | {item.get('container') or 'unknown'} |"
        )
    lines.append("")

    quality = report["quality"]
    lines.append("## Quality findings")
    lines.append("")
    lines.append(f"Total findings: **{quality['total']}** (blocking: {quality['blocking']})")
    lines.append("")
    lines.append("| Severity | Count |")
    lines.append("|---|---:|")
    for sev in ("critical", "high", "medium", "low", "info"):
        lines.append(f"| {sev} | {quality['counts'].get(sev, 0)} |")
    lines.append("")
    lines.append("| ID | Severity | Category | Subject | Message | Suggested correction |")
    lines.append("|---|---|---|---|---|---|")
    for finding in quality["findings"]:
        subject = finding["subject"].replace("|", "\\|")
        message = finding["message"].replace("|", "\\|")
        suggestion = finding["suggestion"].replace("|", "\\|")
        lines.append(
            f"| {finding['id']} | {finding['severity']} | {finding['category']} | `{subject}` | {message} | {suggestion} |"
        )
    lines.append("")
    lines.append("## Scope notes")
    lines.append("")
    lines.append("- Automatic findings only. Subjective visual quality needs human review.")
    lines.append("- Video frame rate is not parsed by the stdlib MP4 reader.")
    lines.append("- WebM (EBML) dimensions and duration are not parsed without ffprobe.")
    lines.append("- Image optimization and thumbnails need Pillow in `.venv-media`.")
    lines.append("- Video thumbnail extraction needs ffmpeg in PATH.")
    lines.append("")
    return "\n".join(lines)


def render_template_markdown(templates: dict[str, Any]) -> str:
    lines: list[str] = []
    lines.append("# Template Asset Validation")
    lines.append("")
    lines.append(f"Generated: {templates['generated_at']}")
    lines.append("")
    lines.append(f"- Status: **{templates['status']}**")
    lines.append(f"- Templates: **{templates['templates_total']}** (unique: {templates['unique_ids']})")
    lines.append(f"- Categories: **{templates['categories_total']}**")
    lines.append(f"- Duplicate ids: **{len(templates['duplicate_ids'])}**")
    lines.append(f"- Unknown categories: **{len(templates['unknown_categories'])}**")
    lines.append(f"- Video assets: **{templates['video_assets_total']}**")
    lines.append(f"- Video templates: **{templates['video_templates_total']}**")
    lines.append(f"- Image-based templates: **{templates['image_based_templates_total']}**")
    lines.append(f"- Valid templates: **{templates['valid_templates']}**")
    lines.append(f"- Invalid templates: **{len(templates['invalid_templates'])}**")
    lines.append(f"- Missing asset fields/files: **{len(templates['missing_assets'])}**")
    lines.append(f"- Unknown video template ids: **{len(templates['unknown_video_templates'])}**")
    lines.append(f"- Unknown video asset ids: **{len(templates['unknown_video_assets'])}**")
    lines.append(f"- Missing template image references: **{len(templates['template_image_references_missing'])}**")
    lines.append("")
    if templates["missing_assets"]:
        lines.append("## Missing video/poster assets")
        lines.append("")
        for miss in templates["missing_assets"]:
            lines.append(
                f"- asset `{miss['assetId']}` field `{miss['field']}`: `{miss['path']}` ({miss['reason']})"
            )
        lines.append("")
    if templates["templates_with_issues"]:
        lines.append("## Templates with issues")
        lines.append("")
        for tid, issues in templates["templates_with_issues"].items():
            lines.append(f"- `{tid}`: " + "; ".join(issues))
        lines.append("")
    lines.append("No template data was modified by this check.")
    lines.append("")
    return "\n".join(lines)


def build_report(root: Path, write: bool = True) -> dict[str, Any]:
    inventory = build_inventory(root)
    references = scan_references(root)
    templates = validate_templates(root)
    videos = video_report(root)
    quality = check_quality(inventory, references, templates)

    largest = sorted(inventory["items"], key=lambda item: -item["bytes"])[:15]
    report: dict[str, Any] = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "tool": "python tools/media.py report",
        "inventory": inventory["summary"],
        "largest_files": [
            {"path": item["path"], "bytes": item["bytes"], "size_human": item["size_human"]}
            for item in largest
        ],
        "references": {
            "sources_scanned": references["sources_scanned"],
            "total_unique_references": references["total_unique_references"],
            "broken": references["broken"],
            "unused_public_assets": references["unused_public_assets"],
        },
        "templates": templates,
        "videos": videos,
        "quality": quality,
    }

    if write:
        rep = root / config.REPORTS_DIR
        _write_json(rep / "media-inventory.json", inventory)
        _write_json(rep / "template-asset-validation.json", templates)
        _write_json(rep / "media-report.json", report)
        _write_text(rep / "media-report.md", render_markdown(report, inventory))
        _write_text(rep / "template-asset-validation.md", render_template_markdown(templates))

    return {
        "report": report,
        "inventory": inventory,
        "references": references,
        "templates": templates,
        "quality": quality,
        "written_to": (root / config.REPORTS_DIR).as_posix() if write else None,
    }
