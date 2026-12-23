"""Combined data intelligence report. Uses only available data."""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .catalog import catalog_summary, load_catalog
from .events import analyze_events, validate_events
from .forecast import forecast_events
from .recommend import recommend_templates

DATA_TABLES = [
    "profiles",
    "categories",
    "templates",
    "invitations",
    "guests",
    "rsvps",
    "invitation_views",
]


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _raw_write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def data_availability(root: Path, events_provided: bool) -> dict[str, Any]:
    migrations_dir = root / "supabase/migrations"
    migrations = sorted(migrations_dir.glob("*.sql")) if migrations_dir.exists() else []
    sql_text = "\n".join(p.read_text(encoding="utf-8", errors="replace") for p in migrations)
    tables_present = [name for name in DATA_TABLES if f"create table if not exists public.{name}" in sql_text]
    event_table = any(
        needle in sql_text for needle in ("product_events", "analytics_events", "event_log")
    )
    export_path = root / "reports/template-catalog.json"
    return {
        "template_catalog": "available (reports/template-catalog.json)" if export_path.exists() else "seed parser only",
        "cloud_database": "not connected in this environment (no live Supabase credentials)",
        "tables_defined_in_migrations": tables_present,
        "server_product_event_table": "present" if event_table else "absent",
        "product_events_storage": "browser localStorage 'taklifnoma.analytics.v1'; optional VITE_ANALYTICS_URL beacon",
        "invitation_views": "privacy-conscious rows: invitation_id, guest_id, device, viewed_at (no IP, no user agent)",
        "search_query_text": "not stored by the client; only that a search happened",
        "events_export_supplied": events_provided,
        "migration_files": [p.name for p in migrations],
    }


def catalog_quality(catalog: dict[str, Any]) -> dict[str, Any]:
    categories = catalog.get("categories", {})
    unknown_categories = sorted(
        {
            str(t.get("category"))
            for t in catalog["templates"].values()
            if t.get("category") and categories and t["category"] not in categories
        }
    )
    issues: list[dict[str, str]] = []
    if catalog.get("missing_from_parse"):
        issues.append(
            {
                "id": "DQ-001",
                "severity": "medium",
                "message": f"{len(catalog['missing_from_parse'])} registered template ids have no parsed metadata.",
            }
        )
    if catalog.get("extra_not_registered"):
        issues.append(
            {
                "id": "DQ-002",
                "severity": "medium",
                "message": f"{len(catalog['extra_not_registered'])} parsed template ids are not in sitemap-paths.json.",
            }
        )
    if unknown_categories:
        issues.append(
            {
                "id": "DQ-003",
                "severity": "medium",
                "message": "Templates use categories missing from CATEGORIES: " + ", ".join(unknown_categories),
            }
        )
    return {
        "source": catalog.get("source"),
        "registered_templates": catalog.get("registered_count"),
        "parsed_templates": catalog.get("parsed_count"),
        "missing_metadata_ids": catalog.get("missing_from_parse", []),
        "unregistered_ids": catalog.get("extra_not_registered", []),
        "unknown_categories": unknown_categories,
        "issues": issues,
        "status": "pass" if not issues else "fail",
    }


def render_markdown(report: dict[str, Any]) -> str:
    lines: list[str] = []
    lines.append("# Data Intelligence Report")
    lines.append("")
    lines.append(f"Generated: {report['generated_at']}")
    lines.append("Tool: `python tools/data_intel.py report`")
    lines.append("")
    lines.append("This report uses real local data only. No cloud metric is shown because no live database was queried.")
    lines.append("")
    lines.append("## Data availability")
    lines.append("")
    avail = report["availability"]
    lines.append(f"- Template catalog: {avail['template_catalog']}")
    lines.append(f"- Cloud database: {avail['cloud_database']}")
    lines.append(f"- Tables defined in migrations: {', '.join(avail['tables_defined_in_migrations']) or 'none'}")
    lines.append(f"- Server product-event table: {avail['server_product_event_table']}")
    lines.append(f"- Product event storage: {avail['product_events_storage']}")
    lines.append(f"- Events export supplied: {'yes' if avail['events_export_supplied'] else 'no'}")
    lines.append("")

    summary = report["catalog"]
    lines.append("## Template catalog data")
    lines.append("")
    lines.append(f"- Source: **{summary['source']}**; parsed: **{summary['parsed_templates']}** / registered: **{summary['registered_templates']}**")
    lines.append(f"- Video templates: **{summary['video_templates']}**; image-based: **{summary['image_templates']}**; featured: **{summary['featured_templates']}**")
    lines.append("")
    lines.append("| Category | Templates |")
    lines.append("|---|---:|")
    for key, value in summary["categories"].items():
        lines.append(f"| {key} | {value} |")
    lines.append("")
    lines.append("## Template data quality")
    lines.append("")
    quality = report["catalog_quality"]
    lines.append(f"- Status: **{quality['status']}**")
    lines.append(f"- Missing metadata ids: **{len(quality['missing_metadata_ids'])}**")
    lines.append(f"- Unregistered parsed ids: **{len(quality['unregistered_ids'])}**")
    lines.append(f"- Unknown categories: **{len(quality['unknown_categories'])}**")
    lines.append("")

    events = report.get("events")
    lines.append("## Product events analysis")
    lines.append("")
    if not events:
        lines.append("Not run: no product events export was supplied. Use `python tools/data_intel.py events --file <export.json>`.")
    else:
        lines.append(f"- Records in file: {events['quality']['total_records']}; valid: {events['quality']['valid_records']}; invalid: {events['quality']['invalid_records']}; duplicates removed: {events['quality']['duplicates_removed']}")
        lines.append(f"- Sessions: {events['analysis']['sessions_total']}; active days: {events['analysis']['active_days']}")
        lines.append("")
        lines.append("| Funnel step | Sessions | Rate | Dropped |")
        lines.append("|---|---:|---:|---:|")
        for step in events["analysis"]["funnel"]["steps"]:
            lines.append(f"| {step['label']} | {step['sessions']} | {step['rate']} | {step['dropped']} |")
        lines.append("")
        lines.append("Segment counts: " + ", ".join(f"{k}={v}" for k, v in events["analysis"]["segments"].items()))
        lines.append("")
    lines.append("## Forecast")
    lines.append("")
    fc = report.get("forecast")
    if not fc:
        lines.append("Not run: no events export was supplied.")
    else:
        lines.append(f"- Status: **{fc['status']}**")
        if fc["status"] == "estimate":
            for point in fc["predictions"]:
                lines.append(f"- {point['day']}: {point['estimate']} (estimate)")
        else:
            lines.append(f"- Reason: {fc.get('reason', 'not enough data')}")
    lines.append("")

    rec = report.get("example_recommendation")
    if rec:
        lines.append("## Recommendation example (real catalog, category=nikoh)")
        lines.append("")
        lines.append("| Template | Score | Reasons |")
        lines.append("|---|---:|---|")
        for item in rec["recommendations"]:
            reasons = "; ".join(r["message"] for r in item["reasons"])
            lines.append(f"| {item['name']} (`{item['id']}`) | {item['score']} | {reasons} |")
        lines.append("")

    lines.append("## Missing data")
    lines.append("")
    lines.append("- No product funnel event table exists on the server; funnel analysis needs an exported events file.")
    lines.append("- Search phrases, empty-result searches and misspellings cannot be analyzed because typed words are not stored.")
    lines.append("- Template selections/previews are not stored on the server; cloud usage must come from invitations.template_id and invitation_views.")
    lines.append("- Storage growth and RSVP trend forecasts need real historical data.")
    lines.append("")
    return "\n".join(lines)


def build_report(root: Path, events_path: Path | None = None, write: bool = True) -> dict[str, Any]:
    catalog = load_catalog(root)
    summary = catalog_summary(catalog)
    quality = catalog_quality(catalog)

    events_block: dict[str, Any] | None = None
    forecast_block: dict[str, Any] | None = None
    if events_path is not None:
        raw = json.loads(Path(events_path).read_text(encoding="utf-8"))
        validated = validate_events(raw)
        if validated["status"] == "invalid-input":
            raise ValueError(validated.get("reason", "Invalid events file."))
        analysis = analyze_events(validated["valid"])
        forecast_block = forecast_events(validated["valid"], metric="template_selected", horizon=7)
        events_block = {
            "quality": {
                "total_records": validated["total_records"],
                "valid_records": validated["valid_records"],
                "invalid_records": validated["invalid_records"],
                "duplicates_removed": validated["duplicates_removed"],
                "issues": validated["issues"],
                "samples": validated["samples"],
            },
            "analysis": analysis,
        }

    example = recommend_templates(catalog["templates"], {"category": "nikoh"}, limit=5)
    report: dict[str, Any] = {
        "generated_at": _now(),
        "tool": "python tools/data_intel.py report",
        "availability": data_availability(root, events_path is not None),
        "catalog": summary,
        "catalog_quality": quality,
        "events": events_block,
        "forecast": forecast_block,
        "example_recommendation": {
            "filters": {"category": "nikoh"},
            "fallback": example["fallback"],
            "recommendations": example["recommendations"],
        },
    }
    if write:
        rep = root / "reports"
        _raw_write(rep / "data-intelligence.json", json.dumps(report, indent=2, ensure_ascii=False) + "\n")
        _raw_write(rep / "data-intelligence.md", render_markdown(report))
    return report
