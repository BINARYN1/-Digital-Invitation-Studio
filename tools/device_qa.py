#!/usr/bin/env python3
"""Device-QA helper for Digital Invitation Studio.

Uses only the Python standard library. It does two small, real jobs:
  1. Write the viewport/device test matrix as JSON for Playwright runs.
  2. Read Playwright's JSON report and produce a JSON + HTML summary with
     pass/fail counts per browser project, and a non-zero exit code on failure.

Usage:
  python tools/device_qa.py --write-config
  python tools/device_qa.py --report reports/device-qa/playwright-results.json
  python tools/device_qa.py --self-test
"""
from __future__ import annotations

import argparse
import html
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "reports" / "device-qa"

VIEWPORTS = [320, 360, 375, 390, 414, 430, 480, 600, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920, 2560]

DEVICE_CLASSES = [
    {"name": "small-phone", "width": 320, "height": 568, "touch": True},
    {"name": "android-phone", "width": 360, "height": 800, "touch": True},
    {"name": "iphone-se", "width": 375, "height": 667, "touch": True},
    {"name": "iphone-14", "width": 390, "height": 844, "touch": True},
    {"name": "iphone-plus", "width": 414, "height": 896, "touch": True},
    {"name": "iphone-pro-max", "width": 430, "height": 932, "touch": True},
    {"name": "large-phone", "width": 480, "height": 854, "touch": True},
    {"name": "small-tablet", "width": 600, "height": 960, "touch": True},
    {"name": "ipad-portrait", "width": 768, "height": 1024, "touch": True},
    {"name": "ipad-air", "width": 820, "height": 1180, "touch": True},
    {"name": "ipad-landscape", "width": 1024, "height": 768, "touch": True},
    {"name": "small-laptop", "width": 1280, "height": 800, "touch": False},
    {"name": "laptop", "width": 1366, "height": 768, "touch": False},
    {"name": "laptop-large", "width": 1440, "height": 900, "touch": False},
    {"name": "desktop", "width": 1600, "height": 900, "touch": False},
    {"name": "desktop-fhd", "width": 1920, "height": 1080, "touch": False},
    {"name": "monitor-qhd", "width": 2560, "height": 1440, "touch": False},
]


def write_config(path: Path) -> dict:
    data = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": "tools/device_qa.py",
        "note": "Simulated browser viewports, not physical-device runs.",
        "viewports": VIEWPORTS,
        "devices": DEVICE_CLASSES,
        "browser_projects": ["chromium", "firefox", "webkit"],
        "suite": "e2e/device-compat.spec.ts",
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    return data


def _walk_specs(suites: list, project: str = "", out: list | None = None) -> list:
    """Flattens Playwright's nested suite/spec tree into spec rows."""
    if out is None:
        out = []
    for suite in suites or []:
        current = suite.get("title") or project
        for spec in suite.get("specs", []) or []:
            for test in spec.get("tests", []) or []:
                results = test.get("results", []) or []
                status = test.get("status") or (results[-1].get("status") if results else "unknown")
                duration = sum(int(result.get("duration", 0)) for result in results)
                normalized = {"expected": "passed", "unexpected": "failed"}.get(status, status)
                errors: list[str] = []
                for result in results:
                    if result.get("error"):
                        errors.append(str(result["error"].get("message", "")))
                    for error in result.get("errors", []) or []:
                        if isinstance(error, dict) and error.get("message"):
                            errors.append(str(error["message"]))
                out.append(
                    {
                        "project": test.get("projectName") or current,
                        "title": spec.get("title", "untitled"),
                        "file": spec.get("file", ""),
                        "status": normalized,
                        "raw_status": status,
                        "duration_ms": duration,
                        "errors": errors,
                    }
                )
        out = _walk_specs(suite.get("suites", []) or [], current, out)
    return out


def summarize(report: dict) -> dict:
    rows: list[dict] = _walk_specs(report.get("suites", []) or [])
    if not rows and report.get("specs"):
        rows = [
            {
                "project": "default",
                "title": spec.get("title", "untitled"),
                "file": spec.get("file", ""),
                "status": "passed"
                if spec.get("ok")
                else "failed",
                "duration_ms": 0,
                "errors": [],
            }
            for spec in report["specs"]
        ]

    by_project: dict[str, dict[str, int]] = {}
    for row in rows:
        bucket = by_project.setdefault(row["project"], {"passed": 0, "failed": 0, "skipped": 0, "total": 0})
        bucket["total"] += 1
        if row["status"] in ("passed", "expected"):
            bucket["passed"] += 1
        elif row["status"] == "skipped":
            bucket["skipped"] += 1
        else:
            bucket["failed"] += 1

    total = len(rows)
    passed = sum(1 for row in rows if row["status"] in ("passed", "expected"))
    failed = sum(1 for row in rows if row["status"] not in ("passed", "expected", "skipped"))
    skipped = total - passed - failed

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source_report": report.get("config", {}).get("rootDir", ""),
        "playwright_start_time": report.get("stats", {}).get("startTime"),
        "playwright_duration_ms": report.get("stats", {}).get("duration", 0),
        "totals": {"total": total, "passed": passed, "failed": failed, "skipped": skipped},
        "by_project": by_project,
        "rows": rows,
    }


def render_html(summary: dict) -> str:
    totals = summary["totals"]
    project_rows = "\n".join(
        f"<tr><td>{html.escape(name)}</td><td>{values['passed']}</td><td>{values['failed']}</td>"
        f"<td>{values['skipped']}</td><td>{values['total']}</td></tr>"
        for name, values in sorted(summary["by_project"].items())
    )
    test_rows = "\n".join(
        f"<tr class=\"{html.escape(row['status'])}\"><td>{html.escape(row['project'])}</td>"
        f"<td>{html.escape(row['title'])}</td><td>{html.escape(row['status'])}</td>"
        f"<td>{row['duration_ms']} ms</td>"
        f"<td><pre>{html.escape('; '.join(row.get('errors', []))[:600])}</pre></td></tr>"
        for row in summary["rows"]
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Digital Invitation Studio — Device QA Report</title>
<style>
  body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 32px; color: #191510; background: #f5f1e8; }}
  h1, h2 {{ font-family: Georgia, serif; font-weight: 400; }}
  table {{ border-collapse: collapse; width: 100%; margin: 16px 0 32px; background: #fbf8f1; }}
  th, td {{ border: 1px solid #dfd6c5; padding: 8px 10px; text-align: left; vertical-align: top; font-size: 13px; }}
  th {{ background: #efe9dc; }}
  tr.failed {{ background: #f2dfdb; }}
  tr.passed {{ background: #e3e9df; }}
  pre {{ white-space: pre-wrap; margin: 0; font-size: 11px; }}
  .meta {{ color: #6b6255; font-size: 12px; }}
</style>
</head>
<body>
<h1>Device QA Report</h1>
<p class="meta">Generated {html.escape(summary['generated_at'])}. Simulated browser engines, not physical devices.</p>
<p><strong>Total:</strong> {totals['total']} &nbsp; <strong>Passed:</strong> {totals['passed']} &nbsp;
<strong>Failed:</strong> {totals['failed']} &nbsp; <strong>Skipped:</strong> {totals['skipped']}</p>
<h2>By browser project</h2>
<table><thead><tr><th>Project</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Total</th></tr></thead>
<tbody>{project_rows}</tbody></table>
<h2>Tests</h2>
<table><thead><tr><th>Project</th><th>Test</th><th>Status</th><th>Duration</th><th>Error</th></tr></thead>
<tbody>{test_rows}</tbody></table>
</body>
</html>
"""


def report_command(report_path: Path, out_dir: Path) -> int:
    if not report_path.exists():
        print(f"Report not found: {report_path}", file=sys.stderr)
        print("Run: npx playwright test --project=chromium --project=firefox", file=sys.stderr)
        return 2
    report = json.loads(report_path.read_text(encoding="utf-8"))
    summary = summarize(report)
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    (out_dir / "summary.html").write_text(render_html(summary), encoding="utf-8")
    print(
        "Device QA summary: "
        f"{summary['totals']['passed']} passed, {summary['totals']['failed']} failed, "
        f"{summary['totals']['skipped']} skipped of {summary['totals']['total']}"
    )
    for name, values in sorted(summary["by_project"].items()):
        print(f"  {name}: {values['passed']} pass / {values['failed']} fail / {values['skipped']} skip")
    print(f"Wrote {out_dir / 'summary.json'} and {out_dir / 'summary.html'}")
    return 0 if summary["totals"]["failed"] == 0 else 1


def self_test() -> int:
    expected = {320, 360, 375, 390, 414, 430, 480, 600, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920, 2560}
    assert expected.issubset(set(VIEWPORTS)), "viewport list is missing required widths"
    assert len(VIEWPORTS) == len(set(VIEWPORTS)), "duplicate viewport widths"
    assert any(d["touch"] for d in DEVICE_CLASSES) and any(not d["touch"] for d in DEVICE_CLASSES)
    sample = {
        "suites": [
            {
                "title": "device-compat",
                "suites": [
                    {
                        "title": "chromium",
                        "specs": [
                            {
                                "title": "example pass",
                                "file": "device-compat.spec.ts",
                                "tests": [
                                    {
                                        "projectName": "chromium",
                                        "status": "expected",
                                        "results": [{"status": "passed", "duration": 120}],
                                    }
                                ],
                            },
                            {
                                "title": "example fail",
                                "file": "device-compat.spec.ts",
                                "tests": [
                                    {
                                        "projectName": "chromium",
                                        "status": "unexpected",
                                        "results": [
                                            {
                                                "status": "failed",
                                                "duration": 90,
                                                "error": {"message": "overflow"},
                                            }
                                        ],
                                    }
                                ],
                            },
                        ],
                    }
                ],
            }
        ]
    }
    summary = summarize(sample)
    assert summary["totals"] == {"total": 2, "passed": 1, "failed": 1, "skipped": 0}, summary["totals"]
    assert summary["by_project"]["chromium"]["passed"] == 1
    html_output = render_html(summary)
    assert "Device QA Report" in html_output and "example fail" in html_output
    print("device_qa self-test: OK (17 viewports, summary and HTML rendering)")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Device QA matrix and Playwright report summary")
    parser.add_argument("--write-config", nargs="?", const=str(OUT_DIR / "viewports.json"), help="Write viewport/device matrix JSON")
    parser.add_argument("--report", metavar="PLAYWRIGHT_JSON", help="Summarize a Playwright JSON report")
    parser.add_argument("--out", default=str(OUT_DIR), help="Output directory for summaries")
    parser.add_argument("--self-test", action="store_true", help="Run internal checks")
    args = parser.parse_args()

    if args.self_test:
        return self_test()
    if args.write_config:
        data = write_config(Path(args.write_config))
        print(f"Wrote {args.write_config}: {len(data['viewports'])} viewports, {len(data['devices'])} device profiles")
        return 0
    if args.report:
        return report_command(Path(args.report), Path(args.out))
    parser.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
