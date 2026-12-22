"""Tests for tools/admin_ops.py.

Run from the repository root:
  python -m unittest tools/test_admin_ops.py -v
  python -m unittest discover -s tools -p "test_admin_ops.py" -v

All tests use temporary directories except the read-only real-repo checks.
"""
from __future__ import annotations

import json
import struct
import sys
import tempfile
import unittest
import zlib
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
if str(TOOLS) not in sys.path:
    sys.path.insert(0, str(TOOLS))

import admin_ops  # noqa: E402


def make_png(width: int = 16, height: int = 16) -> bytes:
    raw = b"".join(b"\x00" + bytes((10, 20, 30)) * width for _ in range(height))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw))
        + chunk(b"IEND", b"")
    )


def write(root: Path, rel: str, data: bytes) -> Path:
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return path


def make_minimal_repo(root: Path) -> None:
    write(
        root,
        "src/lib/templates/sitemap-paths.json",
        json.dumps({"categories": ["nikoh"], "templates": ["minimal-1"]}).encode("utf-8"),
    )
    write(root, "src/lib/templates/catalog.ts", b"export const CATEGORIES = [{ id: 'nikoh' }];\n")
    write(root, "src/lib/admin.ts", b"export async function f(){ return client().rpc('admin_overview', {}); }\n")
    write(
        root,
        "supabase/migrations/0002_admin_analytics.sql",
        b"create or replace function public.admin_overview(p_days integer default 30) returns jsonb language plpgsql as $$ begin end; $$;\n",
    )
    write(root, "public/images/a.png", make_png())


class EnvironmentTests(unittest.TestCase):
    def test_configured_keys_never_expose_values(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_minimal_repo(root)
            write(root, ".env", b"VITE_SUPABASE_URL=https://example.invalid\nVITE_SUPABASE_ANON_KEY=supersecretvalue\n")
            keys = admin_ops.configured_keys(root)
            self.assertIn("VITE_SUPABASE_URL", keys)
            self.assertIn("VITE_SUPABASE_ANON_KEY", keys)
            health = admin_ops.build_health(root)
            dumped = json.dumps(health)
            self.assertNotIn("supersecretvalue", dumped)
            self.assertNotIn("example.invalid", dumped)
            supabase = next(c for c in health["checks"] if c["id"] == "supabase_env")
            self.assertEqual(supabase["state"], "ok")

    def test_health_reports_missing_supabase_config(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_minimal_repo(root)
            health = admin_ops.build_health(root)
            supabase = next(c for c in health["checks"] if c["id"] == "supabase_env")
            self.assertEqual(supabase["state"], "warn")


class ConsistencyTests(unittest.TestCase):
    def test_missing_rpc_definition_is_reported(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_minimal_repo(root)
            write(
                root,
                "src/lib/admin.ts",
                b"client().rpc('admin_overview', {}); client().rpc('admin_missing_thing', {});\n",
            )
            result = admin_ops.admin_rpc_consistency(root)
            self.assertEqual(result["rpc_functions_called"], ["admin_missing_thing", "admin_overview"])
            self.assertEqual(result["missing_rpc_definitions"], ["admin_missing_thing"])
            self.assertFalse(result["audit_log_sql_present"])

    def test_audit_sql_detection(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_minimal_repo(root)
            write(
                root,
                "supabase/migrations/0006_admin_audit.sql",
                b"create table public.admin_audit_log (id bigint);\n",
            )
            result = admin_ops.admin_rpc_consistency(root)
            self.assertTrue(result["audit_log_sql_present"])
            self.assertIn("0006_admin_audit.sql", result["migration_files"])


class SummaryTests(unittest.TestCase):
    def test_template_and_media_summaries(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            make_minimal_repo(root)
            templates = admin_ops.templates_summary(root)
            self.assertEqual(templates["status"], "pass")
            self.assertEqual(templates["templates_total"], 1)
            self.assertEqual(templates["video_assets"], 0)
            media = admin_ops.media_summary(root)
            self.assertEqual(media["inventory"]["total_files"], 1)
            self.assertEqual(media["quality"]["blocking"], 0)
            self.assertEqual(media["references"]["broken"], [])


class AuditLogTests(unittest.TestCase):
    def test_append_and_list(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            first = admin_ops.append_audit(root, "admin@example.invalid", "template_update", "minimal-1", "ok")
            second = admin_ops.append_audit(root, "admin@example.invalid", "template_archive", "minimal-1", "ok")
            self.assertEqual(first["id"], "AUD-0001")
            self.assertEqual(second["id"], "AUD-0002")
            self.assertEqual(len(admin_ops.list_audit(root)), 2)
            self.assertEqual(len(admin_ops.list_audit(root, limit=1)), 1)
            self.assertEqual(admin_ops.list_audit(root, limit=1)[0]["id"], "AUD-0002")

    def test_newlines_are_removed_and_fields_required(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            entry = admin_ops.append_audit(root, "operator", "template_update\ninjected", "minimal-1", "ok")
            self.assertNotIn("\n", entry["action"])
            with self.assertRaises(ValueError):
                admin_ops.append_audit(root, "operator", "", "minimal-1", "ok")
            with self.assertRaises(ValueError):
                admin_ops.append_audit(root, "operator", "x" * 201, "minimal-1", "ok")

    def test_cli_audit_log_roundtrip(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            code = admin_ops.main(
                [
                    "--root",
                    str(root),
                    "audit-log",
                    "--actor",
                    "tester",
                    "--action",
                    "media_report",
                    "--target",
                    "reports/media-report.json",
                    "--result",
                    "ok",
                ]
            )
            self.assertEqual(code, 0)
            self.assertEqual(admin_ops.list_audit(root)[0]["actor"], "tester")

    def test_cli_rejects_empty_action(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            code = admin_ops.main(["--root", str(root), "audit-log", "--action", "", "--target", "x", "--result", "ok"])
            self.assertEqual(code, 2)


class RealRepoReadOnlyTests(unittest.TestCase):
    def test_real_admin_rpc_calls_exist_in_migrations(self) -> None:
        result = admin_ops.admin_rpc_consistency(ROOT)
        self.assertTrue(result["admin_client_exists"])
        self.assertGreaterEqual(result["rpc_functions_called_count"], 6)
        self.assertIn("admin_overview", result["rpc_functions_called"])
        self.assertEqual(result["missing_rpc_definitions"], [])

    def test_real_health_checks_return_entries(self) -> None:
        health = admin_ops.build_health(ROOT)
        self.assertGreaterEqual(len(health["checks"]), 8)
        for check in health["checks"]:
            self.assertIn(check["state"], ("ok", "warn", "fail"))
            self.assertTrue(check["detail"])
        ids = {c["id"] for c in health["checks"]}
        for expected in ("templates", "references", "frontend_build", "media_report", "admin_rpc_sql"):
            self.assertIn(expected, ids)


if __name__ == "__main__":
    unittest.main()
