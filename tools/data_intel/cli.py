"""Command-line interface for the data intelligence toolkit.

Commands:
  python tools/data_intel.py availability
  python tools/data_intel.py catalog
  python tools/data_intel.py events --file export.json
  python tools/data_intel.py recommend --category nikoh --video yes --limit 5
  python tools/data_intel.py forecast --file export.json --metric template_selected
  python tools/data_intel.py report [--events export.json]

Exit codes: 0 ok, 1 data-quality issue found, 2 usage/input error, 3 not enough data for a forecast.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from .catalog import catalog_summary, load_catalog
from .events import analyze_events, validate_events
from .forecast import forecast_events
from .recommend import recommend_templates
from .report import build_report, catalog_quality, data_availability

TOOLS_DIR = Path(__file__).resolve().parents[1]
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))


def repo_root() -> Path:
    return Path(__file__).resolve().parents[2]


def _json(data: Any) -> None:
    print(json.dumps(data, indent=2, ensure_ascii=False))


def _load_events_file(path: str) -> Any:
    file_path = Path(path)
    if not file_path.exists():
        raise FileNotFoundError(path)
    return json.loads(file_path.read_text(encoding="utf-8"))


def cmd_availability(root: Path, args: argparse.Namespace) -> int:
    data = data_availability(root, False)
    if args.json:
        _json(data)
    else:
        for key, value in data.items():
            print(f"{key}: {value}")
    return 0


def cmd_catalog(root: Path, args: argparse.Namespace) -> int:
    catalog = load_catalog(root)
    summary = catalog_summary(catalog)
    quality = catalog_quality(catalog)
    if args.json:
        _json({"summary": summary, "quality": quality})
    else:
        print(
            f"Template catalog ({summary['source']}): {summary['parsed_templates']} parsed / "
            f"{summary['registered_templates']} registered; quality {quality['status']}"
        )
        for key, value in summary["categories"].items():
            print(f"  {key}: {value}")
        if quality["issues"]:
            for issue in quality["issues"]:
                print(f"  ISSUE {issue['id']} [{issue['severity']}] {issue['message']}")
    return 0 if quality["status"] == "pass" else 1


def cmd_events(root: Path, args: argparse.Namespace) -> int:
    try:
        raw = _load_events_file(args.file)
    except FileNotFoundError:
        print(f"Events file not found: {args.file}", file=sys.stderr)
        return 2
    except json.JSONDecodeError as exc:
        print(f"Events file is not valid JSON: {exc}", file=sys.stderr)
        return 2
    validated = validate_events(raw, from_day=args.date_from, to_day=args.date_to)
    if validated["status"] == "invalid-input":
        print(validated.get("reason", "Invalid events input."), file=sys.stderr)
        return 2
    analysis = analyze_events(validated["valid"])
    result = {
        "quality": {
            "total_records": validated["total_records"],
            "valid_records": validated["valid_records"],
            "invalid_records": validated["invalid_records"],
            "duplicates_removed": validated["duplicates_removed"],
            "excluded_by_range": validated["excluded_by_range"],
            "issues": validated["issues"],
            "samples": validated["samples"],
        },
        "analysis": analysis,
    }
    q = result["quality"]
    if args.json:
        _json(result)
    else:
        print(f"Events: {q['total_records']} records, {q['valid_records']} valid, {q['invalid_records']} invalid, {q['duplicates_removed']} duplicates removed")
        if q["issues"]:
            print("Data quality issues: " + ", ".join(f"{k}={v}" for k, v in q["issues"].items()))
        print(f"Sessions: {analysis['sessions_total']}  Active days: {analysis['active_days']}")
        print("Funnel:")
        for step in analysis["funnel"]["steps"]:
            print(f"  {step['id']:<20} {step['sessions']:>5}  rate={step['rate']}  dropped={step['dropped']}")
        print("Segments: " + ", ".join(f"{k}={v}" for k, v in analysis["segments"].items()))
        if analysis["top_template_selections"]:
            print("Top template selections:")
            for row in analysis["top_template_selections"][:10]:
                print(f"  {row['templateId']}: {row['count']}")
        print(f"search_used events: {analysis['search']['search_used_events']} (query text is not stored)")
    return 1 if q["invalid_records"] or q["issues"].get("unexpected-prop-key") else 0


def cmd_recommend(root: Path, args: argparse.Namespace) -> int:
    catalog = load_catalog(root)
    filters: dict[str, Any] = {}
    if args.category:
        filters["category"] = args.category
    if args.style:
        filters["style"] = args.style
    if args.video is not None:
        filters["video"] = args.video == "yes"
    if args.three_d:
        filters["threeD"] = args.three_d
    if args.photo:
        filters["photo"] = args.photo
    if args.color:
        filters["color"] = args.color
    if args.complexity:
        filters["complexity"] = args.complexity
    result = recommend_templates(catalog["templates"], filters, limit=args.limit)
    if args.json:
        _json(result)
    else:
        print(f"Recommendations: {len(result['recommendations'])} of {result['totalCandidates']} eligible templates")
        print("Filters: " + (", ".join(result["filtersApplied"]) or "none"))
        if result["fallback"]:
            print(f"FALLBACK: {result['fallbackReason']}")
        for item in result["recommendations"]:
            reasons = "; ".join(r["message"] for r in item["reasons"])
            print(f"  {item['id']} ({item['name']}) score={item['score']} :: {reasons}")
    return 0


def cmd_forecast(root: Path, args: argparse.Namespace) -> int:
    try:
        raw = _load_events_file(args.file)
    except FileNotFoundError:
        print(f"Events file not found: {args.file}", file=sys.stderr)
        return 2
    except json.JSONDecodeError as exc:
        print(f"Events file is not valid JSON: {exc}", file=sys.stderr)
        return 2
    validated = validate_events(raw)
    if validated["status"] == "invalid-input":
        print(validated.get("reason", "Invalid events input."), file=sys.stderr)
        return 2
    result = forecast_events(validated["valid"], metric=args.metric, template_id=args.template, horizon=args.horizon)
    if args.json:
        _json(result)
    else:
        print(f"Forecast for {args.metric}{' / ' + args.template if args.template else ''}: {result['status']}")
        if result["status"] == "estimate":
            print(f"Method: {result['method']}; slope {result['slope_per_day']} per day")
            for point in result["predictions"]:
                print(f"  {point['day']}: {point['estimate']} (estimate)")
            for caveat in result["caveats"]:
                print(f"  Note: {caveat}")
        else:
            print(f"Reason: {result.get('reason')}")
    return 0 if result["status"] == "estimate" else 3


def cmd_report(root: Path, args: argparse.Namespace) -> int:
    events_path = Path(args.events) if args.events else None
    try:
        report = build_report(root, events_path=events_path, write=not args.no_write)
    except (FileNotFoundError, json.JSONDecodeError, ValueError) as exc:
        print(f"Report error: {exc}", file=sys.stderr)
        return 2
    if args.json:
        _json(report)
    else:
        q = report["catalog_quality"]
        print(f"Data intelligence report: catalog {q['status']} ({report['catalog']['parsed_templates']}/{report['catalog']['registered_templates']} templates)")
        print(f"  Events: {'analyzed' if report['events'] else 'no export supplied (not run)'}")
        fc = report["forecast"]
        if fc:
            print(f"  Forecast: {fc['status']}" + (f" — {fc.get('reason', '')}" if fc["status"] != "estimate" else ""))
        if not args.no_write:
            print(f"  Written to: {(root / 'reports').as_posix()}")
    return 0 if q["status"] == "pass" else 1


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="python tools/data_intel.py",
        description="Data intelligence for Digital Invitation Studio. No cloud calls, no fake metrics.",
    )
    parser.add_argument("--root", help="Repository root (default: parent of tools/).")
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("availability", help="Show which data sources are available.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_availability)

    p = sub.add_parser("catalog", help="Summarize the real template catalog and data quality.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_catalog)

    p = sub.add_parser("events", help="Validate and analyze exported product analytics events.")
    p.add_argument("--file", required=True, help="Path to an events JSON export.")
    p.add_argument("--from", dest="date_from", help="First day (YYYY-MM-DD).")
    p.add_argument("--to", dest="date_to", help="Last day (YYYY-MM-DD).")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_events)

    p = sub.add_parser("recommend", help="Explainable rule-based template recommendations.")
    p.add_argument("--category")
    p.add_argument("--style")
    p.add_argument("--color", help="Match text in the palette display name.")
    p.add_argument("--video", choices=["yes", "no"])
    p.add_argument("--three-d", dest="three_d", choices=["envelope", "book", "none"])
    p.add_argument("--photo", choices=["cover", "portrait", "secondary"])
    p.add_argument("--complexity", choices=["simple", "moderate", "complex"])
    p.add_argument("--limit", type=int, default=10)
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_recommend)

    p = sub.add_parser("forecast", help="Linear-trend estimate from an events export (only if data is sufficient).")
    p.add_argument("--file", required=True)
    p.add_argument("--metric", default="template_selected")
    p.add_argument("--template", help="Optional templateId filter.")
    p.add_argument("--horizon", type=int, default=7)
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_forecast)

    p = sub.add_parser("report", help="Write reports/data-intelligence.json and .md.")
    p.add_argument("--events", help="Optional events JSON export to include.")
    p.add_argument("--json", action="store_true")
    p.add_argument("--no-write", action="store_true")
    p.set_defaults(func=cmd_report)

    return parser


def main(argv: list[str] | None = None, root: Path | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    repo = Path(args.root).resolve() if args.root else (root or repo_root())
    return int(args.func(repo, args))
