#!/usr/bin/env python3
"""Admin operations checks for Digital Invitation Studio.

Runs real, local, read-only checks and writes an operations report. It does
not talk to Supabase, does not require credentials, and never prints secret
values. Environment configuration is reported as present/absent only.

Commands:
  python tools/admin_ops.py health
  python tools/admin_ops.py templates
  python tools/admin_ops.py media
  python tools/admin_ops.py consistency
  python tools/admin_ops.py report
  python tools/admin_ops.py audit-log --list
  python tools/admin_ops.py audit-log --action template_update --target minimal-1 --result ok

Exit codes: 0 ok, 1 a check failed (state "fail"), 2 usage/input error.
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import re
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from media_factory.config import REPORTS_DIR  # noqa: E402
from media_factory.formats import pillow_available  # noqa: E402
from media_factory.inventory import build_inventory  # noqa: E402
from media_factory.quality import check_quality  # noqa: E402
from media_factory.references import scan_references  # noqa: E402
from media_factory.templates import validate_templates  # noqa: E402

AUDIT_LOG_NAME = "admin-audit-log.jsonl"
RPC_RE = re.compile(r"\.rpc\(\s*'([a-zA-Z0-9_]+)'")
FUNC_RE = re.compile(r"create\s+or\s+replace\s+function\s+public\.([a-zA-Z0-9_]+)", re.I)
AUDIT_SQL_RE = re.compile(r"admin_audit|audit_log", re.I)
MAX_FIELD = 200


def repo_root() -> Path:
    return Path(__file__).resolve().parents[1]


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _clean(value: str, field: str) -> str:
    text = re.sub(r"[\r\n\t]+", " ", str(value or "")).strip()
    if not text:
        raise ValueError(f"{field} is required.")
    if len(text) > MAX_FIELD:
        raise ValueError(f"{field} is longer than {MAX_FIELD} characters.")
    return text


# ---------------------------------------------------------------------------
# Environment configuration (names only, never values)
# ---------------------------------------------------------------------------


def configured_keys(root: Path) -> set[str]:
    keys: set[str] = set(os.environ.keys())
    env_path = root / ".env"
    if env_path.exists():
        try:
            for line in env_path.read_text(encoding="utf-8", errors="replace").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key = line.split("=", 1)[0].strip()
                if key:
                    keys.add(key)
        except OSError:
            pass
    return keys


# ---------------------------------------------------------------------------
# Static consistency between the admin client and SQL migrations
# ---------------------------------------------------------------------------


def admin_rpc_consistency(root: Path) -> dict[str, Any]:
    client_path = root / "src/lib/admin.ts"
    used: list[str] = []
    if client_path.exists():
        used = sorted(set(RPC_RE.findall(client_path.read_text(encoding="utf-8", errors="replace"))))

    migrations_dir = root / "supabase/migrations"
    migrations = sorted(migrations_dir.glob("*.sql")) if migrations_dir.exists() else []
    sql_defs: set[str] = set()
    audit_sql = False
    for path in migrations:
        text = path.read_text(encoding="utf-8", errors="replace")
        sql_defs.update(FUNC_RE.findall(text))
        if AUDIT_SQL_RE.search(text):
            audit_sql = True

    missing = [name for name in used if name not in sql_defs]
    return {
        "generated_at": _now(),
        "admin_client_exists": client_path.exists(),
        "rpc_functions_called": used,
        "rpc_functions_called_count": len(used),
        "rpc_functions_defined_in_sql": sorted(
            name for name in sql_defs if name.startswith("admin_") or name == "invitation_analytics"
        ),
        "missing_rpc_definitions": missing,
        "migration_files": [p.name for p in migrations],
        "audit_log_sql_present": audit_sql,
    }


# ---------------------------------------------------------------------------
# Health checks (each one actually runs)
# ---------------------------------------------------------------------------


def _check(check_id: str, label: str, state: str, detail: str) -> dict[str, str]:
    return {"id": check_id, "label": label, "state": state, "detail": detail}


def build_health(root: Path) -> dict[str, Any]:
    checks: list[dict[str, str]] = []

    checks.append(_check("python", "Python runtime", "ok", f"Python {platform.python_version()}"))

    node = shutil.which("node")
    npm = shutil.which("npm")
    checks.append(
        _check(
            "node_tooling",
            "Node tooling",
            "ok" if node and npm else "warn",
            "node and npm found" if node and npm else "node or npm not found in PATH",
        )
    )

    dist = root / "dist"
    build_files = [dist / "index.html", dist / "sitemap.xml", dist / "sw.js"]
    missing_build = [str(p.relative_to(root)) for p in build_files if not p.exists()]
    checks.append(
        _check(
            "frontend_build",
            "Frontend build output",
            "ok" if not missing_build else "warn",
            "dist/index.html, dist/sitemap.xml, dist/sw.js exist"
            if not missing_build
            else "missing: " + ", ".join(missing_build) + " (run npm run build)",
        )
    )

    templates = validate_templates(root)
    checks.append(
        _check(
            "templates",
            "Template registry and assets",
            "ok" if templates["status"] == "pass" else "fail",
            f"{templates['valid_templates']}/{templates['templates_total']} valid, "
            f"{len(templates['missing_assets'])} missing assets",
        )
    )

    refs = scan_references(root)
    checks.append(
        _check(
            "references",
            "Asset references",
            "ok" if not refs["broken"] else "fail",
            f"{refs['total_unique_references']} unique refs, {len(refs['broken'])} broken, "
            f"{len(refs['unused_public_assets'])} unreferenced",
        )
    )

    rpc = admin_rpc_consistency(root)
    checks.append(
        _check(
            "admin_rpc_sql",
            "Admin RPC definitions (static)",
            "ok" if not rpc["missing_rpc_definitions"] else "fail",
            f"{rpc['rpc_functions_called_count']} admin RPC calls in src/lib/admin.ts, "
            f"{len(rpc['missing_rpc_definitions'])} missing in migrations",
        )
    )

    checks.append(
        _check(
            "admin_audit_sql",
            "Server-side admin audit log",
            "ok" if rpc["audit_log_sql_present"] else "warn",
            "audit SQL definitions found in migrations"
            if rpc["audit_log_sql_present"]
            else "no admin audit-log table or function found in supabase/migrations",
        )
    )

    keys = configured_keys(root)
    supabase_keys = ["VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY"]
    supabase_ok = all(key in keys for key in supabase_keys)
    checks.append(
        _check(
            "supabase_env",
            "Supabase client configuration",
            "ok" if supabase_ok else "warn",
            "VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY present (values not shown)"
            if supabase_ok
            else "Supabase client variables are not configured in .env/environment",
        )
    )
    ai_keys = ["AI_API_KEY", "OPENAI_API_KEY", "VITE_AI_ENDPOINT"]
    ai_ok = any(key in keys for key in ai_keys)
    checks.append(
        _check(
            "ai_env",
            "AI proxy configuration",
            "ok" if ai_ok else "warn",
            "Server AI key or AI endpoint variable present (values not shown)"
            if ai_ok
            else "No server AI key variable is set; AI panel stays disabled",
        )
    )

    checks.append(
        _check(
            "pillow",
            "Pillow (image optimization)",
            "ok" if pillow_available() else "warn",
            "installed in this Python environment" if pillow_available() else "not installed here",
        )
    )
    ffmpeg = shutil.which("ffmpeg")
    checks.append(
        _check(
            "ffmpeg",
            "ffmpeg (video processing)",
            "ok" if ffmpeg else "warn",
            "found in PATH" if ffmpeg else "not found in PATH",
        )
    )

    media_report = root / REPORTS_DIR / "media-report.json"
    if media_report.exists():
        try:
            data = json.loads(media_report.read_text(encoding="utf-8"))
            quality = data.get("quality", {})
            blocking = int(quality.get("blocking", 0))
            total = int(quality.get("total", 0))
            checks.append(
                _check(
                    "media_report",
                    "Media factory report",
                    "ok" if blocking == 0 else "warn",
                    f"reports/media-report.json: {total} findings, {blocking} blocking",
                )
            )
        except (OSError, json.JSONDecodeError, ValueError):
            checks.append(
                _check("media_report", "Media factory report", "warn", "report file exists but cannot be parsed")
            )
    else:
        checks.append(
            _check(
                "media_report",
                "Media factory report",
                "warn",
                "reports/media-report.json not found (run python tools/media.py report)",
            )
        )

    counts = {"ok": 0, "warn": 0, "fail": 0}
    for item in checks:
        counts[item["state"]] = counts.get(item["state"], 0) + 1
    return {
        "generated_at": _now(),
        "summary": counts,
        "checks": checks,
        "note": "Local and static checks only. No live database, storage or provider call was made.",
    }


# ---------------------------------------------------------------------------
# Template and media summaries (reuse the media factory)
# ---------------------------------------------------------------------------


def templates_summary(root: Path) -> dict[str, Any]:
    result = validate_templates(root)
    result["video_assets"] = len(result.get("video_assets", {}))
    return result


def media_summary(root: Path) -> dict[str, Any]:
    inventory = build_inventory(root)
    references = scan_references(root)
    templates = validate_templates(root)
    quality = check_quality(inventory, references, templates)
    return {
        "generated_at": _now(),
        "inventory": inventory["summary"],
        "largest_files": [
            {"path": item["path"], "size_human": item["size_human"], "bytes": item["bytes"]}
            for item in sorted(inventory["items"], key=lambda i: -i["bytes"])[:10]
        ],
        "references": {
            "total_unique_references": references["total_unique_references"],
            "broken": references["broken"],
            "unused_public_assets": references["unused_public_assets"],
        },
        "quality": {
            "total": quality["total"],
            "counts": quality["counts"],
            "blocking": quality["blocking"],
        },
    }


# ---------------------------------------------------------------------------
# Local operator audit trail (JSON lines, not a server audit log)
# ---------------------------------------------------------------------------


def audit_log_path(root: Path) -> Path:
    return root / REPORTS_DIR / AUDIT_LOG_NAME


def list_audit(root: Path, limit: int | None = None) -> list[dict[str, Any]]:
    path = audit_log_path(root)
    if not path.exists():
        return []
    entries: list[dict[str, Any]] = []
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            item = json.loads(line)
        except json.JSONDecodeError:
            continue
        if isinstance(item, dict):
            entries.append(item)
    if limit:
        entries = entries[-limit:]
    return entries


def append_audit(root: Path, actor: str, action: str, target: str, result: str) -> dict[str, Any]:
    actor_clean = _clean(actor, "actor")
    action_clean = _clean(action, "action")
    target_clean = _clean(target, "target")
    result_clean = _clean(result, "result")
    existing = list_audit(root)
    entry = {
        "id": f"AUD-{len(existing) + 1:04d}",
        "at": _now(),
        "actor": actor_clean,
        "action": action_clean,
        "target": target_clean,
        "result": result_clean,
    }
    path = audit_log_path(root)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(entry, ensure_ascii=False) + "\n")
    return entry


# ---------------------------------------------------------------------------
# Combined report
# ---------------------------------------------------------------------------


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def render_report_markdown(report: dict[str, Any]) -> str:
    lines: list[str] = []
    lines.append("# Admin Operations Report")
    lines.append("")
    lines.append(f"Generated: {report['generated_at']}")
    lines.append("Tool: `python tools/admin_ops.py report`")
    lines.append("")
    lines.append("Local and static checks only. No cloud admin metric is shown because no live database was queried.")
    lines.append("")
    lines.append("## Health checks")
    lines.append("")
    summary = report["health"]["summary"]
    lines.append(f"Summary: **{summary.get('ok', 0)} ok**, **{summary.get('warn', 0)} warn**, **{summary.get('fail', 0)} fail**")
    lines.append("")
    lines.append("| ID | Check | State | Detail |")
    lines.append("|---|---|---|---|")
    for check in report["health"]["checks"]:
        detail = check["detail"].replace("|", "\\|")
        lines.append(f"| {check['id']} | {check['label']} | {check['state']} | {detail} |")
    lines.append("")

    tpl = report["templates"]
    lines.append("## Template management data")
    lines.append("")
    lines.append(f"- Status: **{tpl['status']}**")
    lines.append(f"- Templates: **{tpl['templates_total']}** (unique: {tpl['unique_ids']}); categories: **{tpl['categories_total']}**")
    lines.append(f"- Video assets: **{tpl['video_assets']}**; video templates: **{tpl['video_templates_total']}**; image-based: **{tpl['image_based_templates_total']}**")
    lines.append(f"- Valid templates: **{tpl['valid_templates']}**; invalid: **{len(tpl['invalid_templates'])}**; missing assets: **{len(tpl['missing_assets'])}**")
    lines.append("")

    media = report["media"]
    inv = media["inventory"]
    lines.append("## Media management data")
    lines.append("")
    lines.append(f"- Files: **{inv['total_files']}**; size: **{inv['total_human']}**; corrupt: **{len(inv.get('corrupt_files', []))}**; duplicate groups: **{len(inv.get('duplicate_groups', []))}**")
    lines.append(f"- References: {media['references']['total_unique_references']} unique, {len(media['references']['broken'])} broken, {len(media['references']['unused_public_assets'])} unreferenced")
    q = media["quality"]
    lines.append(f"- Quality findings: {q['total']} total, {q['blocking']} blocking ({', '.join(f'{k}: {v}' for k, v in q['counts'].items())})")
    lines.append("")
    lines.append("| Largest file | Size |")
    lines.append("|---|---:|")
    for item in media["largest_files"]:
        lines.append(f"| {item['path']} | {item['size_human']} |")
    lines.append("")

    rpc = report["consistency"]
    lines.append("## Admin client / SQL consistency (static)")
    lines.append("")
    lines.append("- Admin RPC calls in `src/lib/admin.ts`: **" + str(rpc["rpc_functions_called_count"]) + "**")
    lines.append("- RPC names: " + ", ".join(f"`{name}`" for name in rpc["rpc_functions_called"]))
    lines.append("- Missing SQL definitions: **" + str(len(rpc["missing_rpc_definitions"])) + "**")
    lines.append("- Server-side audit log SQL present: **" + ("yes" if rpc["audit_log_sql_present"] else "no") + "**")
    lines.append("")
    lines.append("## Scope limits")
    lines.append("")
    lines.append("- Live Supabase connectivity, RLS enforcement and cloud admin metrics were not checked.")
    lines.append("- The local operator audit trail (`reports/admin-audit-log.jsonl`) is a file on this machine, not a server audit log.")
    lines.append("")
    return "\n".join(lines)


def build_report(root: Path, write: bool = True) -> dict[str, Any]:
    health = build_health(root)
    templates = templates_summary(root)
    media = media_summary(root)
    consistency = admin_rpc_consistency(root)
    report: dict[str, Any] = {
        "generated_at": _now(),
        "tool": "python tools/admin_ops.py report",
        "health": health,
        "templates": templates,
        "media": media,
        "consistency": consistency,
        "local_audit_entries": len(list_audit(root)),
    }
    if write:
        rep = root / REPORTS_DIR
        _write(rep / "admin-ops.json", json.dumps(report, indent=2, ensure_ascii=False) + "\n")
        _write(rep / "admin-ops.md", render_report_markdown(report))
    return report


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------


def cmd_health(root: Path, args: argparse.Namespace) -> int:
    data = build_health(root)
    if args.json:
        print(json.dumps(data, indent=2, ensure_ascii=False))
    else:
        s = data["summary"]
        print(f"Admin health: {s.get('ok', 0)} ok, {s.get('warn', 0)} warn, {s.get('fail', 0)} fail")
        for check in data["checks"]:
            print(f"  [{check['state']}] {check['id']}: {check['detail']}")
    return 1 if data["summary"].get("fail", 0) else 0


def cmd_templates(root: Path, args: argparse.Namespace) -> int:
    data = templates_summary(root)
    if args.json:
        print(json.dumps(data, indent=2, ensure_ascii=False))
    else:
        print(
            f"Templates: {data['valid_templates']}/{data['templates_total']} valid, "
            f"{data['categories_total']} categories, {data['video_templates_total']} video, "
            f"{data['image_based_templates_total']} image-based, status {data['status']}"
        )
    return 0 if data["status"] == "pass" else 1


def cmd_media(root: Path, args: argparse.Namespace) -> int:
    data = media_summary(root)
    if args.json:
        print(json.dumps(data, indent=2, ensure_ascii=False))
    else:
        inv = data["inventory"]
        print(
            f"Media: {inv['total_files']} files, {inv['total_human']}, "
            f"{len(inv.get('duplicate_groups', []))} duplicate groups, "
            f"{len(data['references']['broken'])} broken refs, "
            f"{data['quality']['total']} findings ({data['quality']['blocking']} blocking)"
        )
    return 0 if not data["references"]["broken"] else 1


def cmd_consistency(root: Path, args: argparse.Namespace) -> int:
    data = admin_rpc_consistency(root)
    if args.json:
        print(json.dumps(data, indent=2, ensure_ascii=False))
    else:
        print(f"Admin RPC calls: {data['rpc_functions_called_count']}")
        print("  " + ", ".join(data["rpc_functions_called"]))
        print(f"Missing SQL definitions: {len(data['missing_rpc_definitions'])}")
        if data["missing_rpc_definitions"]:
            print("  MISSING: " + ", ".join(data["missing_rpc_definitions"]))
        print(f"Server-side audit log SQL present: {data['audit_log_sql_present']}")
    return 0 if not data["missing_rpc_definitions"] else 1


def cmd_report(root: Path, args: argparse.Namespace) -> int:
    data = build_report(root, write=not args.no_write)
    if args.json:
        print(json.dumps(data, indent=2, ensure_ascii=False))
    else:
        s = data["health"]["summary"]
        print(f"Admin operations report: {s.get('ok', 0)} ok, {s.get('warn', 0)} warn, {s.get('fail', 0)} fail")
        print(f"  Templates: {data['templates']['valid_templates']}/{data['templates']['templates_total']} valid")
        print(f"  Media: {data['media']['inventory']['total_files']} files, {data['media']['inventory']['total_human']}")
        print(f"  Admin RPC calls: {data['consistency']['rpc_functions_called_count']}, missing SQL: {len(data['consistency']['missing_rpc_definitions'])}")
        if not args.no_write:
            print(f"  Written to: {(root / REPORTS_DIR).as_posix()}")
    return 1 if s.get("fail", 0) else 0


def cmd_audit_log(root: Path, args: argparse.Namespace) -> int:
    if args.list:
        entries = list_audit(root, limit=args.limit)
        if args.json:
            print(json.dumps(entries, indent=2, ensure_ascii=False))
        elif not entries:
            print("No local operator audit entries.")
        else:
            for entry in entries:
                print(
                    f"{entry.get('id')} | {entry.get('at')} | {entry.get('actor')} | "
                    f"{entry.get('action')} | {entry.get('target')} | {entry.get('result')}"
                )
        return 0
    actor = args.actor or os.environ.get("USERNAME") or os.environ.get("USER") or "local-operator"
    try:
        entry = append_audit(root, actor, args.action or "", args.target or "", args.result or "")
    except ValueError as exc:
        print(f"Input error: {exc}", file=sys.stderr)
        return 2
    if args.json:
        print(json.dumps(entry, indent=2, ensure_ascii=False))
    else:
        print(f"Recorded {entry['id']}: {entry['action']} on {entry['target']} ({entry['result']})")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="python tools/admin_ops.py",
        description="Local admin operations checks. No cloud calls, no secret values are printed.",
    )
    parser.add_argument("--root", help="Repository root (default: parent of tools/).")
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("health", help="Run local/static health checks.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_health)

    p = sub.add_parser("templates", help="Template registry asset check.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_templates)

    p = sub.add_parser("media", help="Media inventory and quality summary.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_media)

    p = sub.add_parser("consistency", help="Compare admin RPC calls with SQL definitions.")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_consistency)

    p = sub.add_parser("report", help="Run all checks and write reports/admin-ops.json and .md.")
    p.add_argument("--json", action="store_true")
    p.add_argument("--no-write", action="store_true")
    p.set_defaults(func=cmd_report)

    p = sub.add_parser("audit-log", help="List entries or append one local operator audit entry.")
    p.add_argument("--list", action="store_true")
    p.add_argument("--limit", type=int)
    p.add_argument("--actor")
    p.add_argument("--action")
    p.add_argument("--target")
    p.add_argument("--result")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_audit_log)

    return parser


def main(argv: list[str] | None = None, root: Path | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    repo = Path(args.root).resolve() if args.root else (root or repo_root())
    return int(args.func(repo, args))


if __name__ == "__main__":
    raise SystemExit(main())
