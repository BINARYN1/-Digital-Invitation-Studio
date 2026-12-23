"""Isolated tests for the Python data intelligence toolkit.

These tests use the real template catalog (read-only) and synthetic event or
catalog fixtures in temporary directories. Synthetic fixtures are never
written to production reports.
"""
from __future__ import annotations

import contextlib
import io
import json
import sys
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TOOLS = ROOT / "tools"
if str(TOOLS) not in sys.path:
    sys.path.insert(0, str(TOOLS))

from data_intel.catalog import catalog_summary, load_catalog  # noqa: E402
from data_intel.cli import main  # noqa: E402
from data_intel.events import analyze_events, compute_funnel, summarize_segments, validate_events  # noqa: E402
from data_intel.forecast import forecast_daily_counts, forecast_events  # noqa: E402
from data_intel.recommend import recommend_templates  # noqa: E402
from data_intel.report import build_report, catalog_quality  # noqa: E402


def ev(event: str, session: str, at: str = "2026-12-01T10:00:00+00:00", **props):
    return {"event": event, "at": at, "session": session, "props": props}


def sample_events():
    return [
        ev("home_visit", "s1", "2026-12-01T10:00:00+00:00"),
        ev("catalog_visit", "s1", "2026-12-01T10:00:05+00:00"),
        ev("template_view", "s1", "2026-12-01T10:00:10+00:00", templateId="t1"),
        ev("template_selected", "s1", "2026-12-01T10:01:00+00:00", templateId="t1"),
        ev("editor_opened", "s1", "2026-12-01T10:01:10+00:00", templateId="t1"),
        ev("edit_started", "s1", "2026-12-01T10:01:20+00:00"),
        ev("publish_completed", "s1", "2026-12-01T10:05:00+00:00", result="ok"),
        ev("home_visit", "s2", "2026-12-01T11:00:00+00:00"),
        ev("search_used", "s2", "2026-12-01T11:00:05+00:00"),
        ev("template_preview", "s2", "2026-12-01T11:00:10+00:00", templateId="t2"),
        ev("template_selected", "s2", "2026-12-01T11:00:20+00:00", templateId="t2"),
        ev("home_visit", "s3", "2026-12-01T12:00:00+00:00"),
    ]


def sample_templates():
    return {
        "t1": {
            "id": "t1", "name": "Oltin To'y", "category": "nikoh", "style": "classic",
            "layout": "classic-frame", "palette": "gold", "palette_name": "Oltin",
            "threeD": "envelope", "photo": "cover", "video": True, "featured": True,
            "complexity": "moderate", "archived": False,
        },
        "t2": {
            "id": "t2", "name": "Sokin Fotiha", "category": "fotiha", "style": "minimal",
            "layout": "minimal-type", "palette": "gray", "palette_name": "Kulrang",
            "threeD": "none", "photo": "portrait", "video": False, "featured": False,
            "complexity": "simple", "archived": False,
        },
        "t3": {
            "id": "t3", "name": "Tungi Nikoh", "category": "nikoh", "style": "minimal",
            "layout": "grid-poster", "palette": "white", "palette_name": "Oq",
            "threeD": "book", "photo": "secondary", "video": False, "featured": True,
            "complexity": "complex", "archived": False,
        },
        "t4": {
            "id": "t4", "name": "Arxiv", "category": "nikoh", "style": "classic",
            "layout": "x", "palette": "gold", "palette_name": "Oltin",
            "threeD": "envelope", "photo": "cover", "video": True, "featured": True,
            "complexity": "moderate", "archived": True,
        },
    }


class CatalogTests(unittest.TestCase):
    def test_real_catalog_matches_registered_templates(self):
        catalog = load_catalog(ROOT)
        summary = catalog_summary(catalog)
        self.assertEqual(summary["registered_templates"], 211)
        self.assertEqual(summary["parsed_templates"], 211)
        self.assertEqual(summary["missing_from_parse"], [])
        self.assertEqual(summary["extra_not_registered"], [])
        self.assertEqual(catalog_quality(catalog)["status"], "pass")
        self.assertEqual(sum(summary["categories"].values()), 211)
        self.assertIn("nikoh", summary["categories"])

    def test_seed_parser_fallback_with_fixture(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "src/lib/templates").mkdir(parents=True)
            (root / "src/lib/templates/catalog.ts").write_text(
                "const seeds = [\n"
                "  { id: 'a1', name: 'Alpha', category: 'nikoh', layout: 'x', palette: 'p1', font: 'serif', photo: 'cover', traits: ['Klassik'], threeD: 'none' },\n"
                "  { id: 'b1', name: 'Beta', category: 'fotiha', layout: 'y', palette: 'p1', font: 'serif', photo: 'secondary', traits: ['Minimal', 'Video'], threeD: 'book' },\n"
                "];\n"
                "const CATEGORIES = { nikoh: { id: 'nikoh', name: 'Nikoh', latin: 'Nikoh', order: 1 }, fotiha: { id: 'fotiha', name: 'Fotiha', latin: 'Fotiha', order: 2 } };\n"
                "const PALETTES = { p1: { id: 'p1', name: 'Oltin', paper: '#fff', accent: '#000' } };\n",
                encoding="utf-8",
            )
            (root / "src/lib/templates/families.ts").write_text("", encoding="utf-8")
            (root / "src/lib/templates/sitemap-paths.json").write_text(
                json.dumps({"templates": ["a1", "b1", "z9"]}), encoding="utf-8"
            )
            catalog = load_catalog(root)
            self.assertEqual(catalog["source"], "seed-parse")
            self.assertEqual(catalog["parsed_count"], 2)
            self.assertEqual(catalog["missing_from_parse"], ["z9"])
            self.assertEqual(catalog["extra_not_registered"], [])
            self.assertEqual(catalog["categories"]["nikoh"]["name"], "Nikoh")
            self.assertEqual(catalog["templates"]["a1"]["palette_name"], "Oltin")
            self.assertEqual(catalog["templates"]["a1"]["complexity"], "simple")
            self.assertTrue(catalog["templates"]["b1"]["video"])
            self.assertEqual(catalog["templates"]["b1"]["complexity"], "moderate")
            quality = catalog_quality(catalog)
            self.assertEqual(quality["status"], "fail")

    def test_unknown_category_is_reported(self):
        catalog = {
            "source": "catalog-export", "parsed_count": 1, "registered_count": 1,
            "missing_from_parse": [], "extra_not_registered": [],
            "categories": {"nikoh": {"name": "Nikoh"}},
            "templates": {"x": {"id": "x", "category": "not-a-category"}},
        }
        quality = catalog_quality(catalog)
        self.assertEqual(quality["status"], "fail")
        self.assertEqual(quality["unknown_categories"], ["not-a-category"])


class EventValidationTests(unittest.TestCase):
    def test_valid_events_pass(self):
        result = validate_events(sample_events())
        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["valid_records"], 12)
        self.assertEqual(result["invalid_records"], 0)
        self.assertEqual(result["issues"], {})

    def test_invalid_records_are_separated(self):
        raw = sample_events() + [
            ev("not_an_event", "s1"),
            {"event": "home_visit", "at": "not-a-date", "session": "s1"},
            {"event": "home_visit", "at": "2026-12-01T10:00:00Z"},
            "not-an-object",
        ]
        result = validate_events(raw)
        self.assertEqual(result["valid_records"], 12)
        self.assertEqual(result["invalid_records"], 4)
        self.assertEqual(result["issues"]["unknown-event"], 1)
        self.assertEqual(result["issues"]["invalid-timestamp"], 1)
        self.assertEqual(result["issues"]["missing-session"], 1)
        self.assertEqual(result["issues"]["invalid-record"], 1)

    def test_duplicate_events_removed(self):
        raw = sample_events()
        raw.append(dict(raw[0]))
        result = validate_events(raw)
        self.assertEqual(result["duplicates_removed"], 1)
        self.assertEqual(result["issues"]["duplicate-event"], 1)
        self.assertEqual(result["valid_records"], 12)

    def test_unexpected_prop_keys_are_dropped(self):
        raw = [ev("template_selected", "s1", templateId="t1", email="a@example.com", guestName="Ali")]
        result = validate_events(raw)
        self.assertEqual(result["issues"]["unexpected-prop-key"], 2)
        clean = result["valid"][0]
        self.assertEqual(clean["props"], {"templateId": "t1"})
        self.assertNotIn("a@example.com", json.dumps(result))
        self.assertNotIn("Ali", json.dumps(result["valid"]))

    def test_date_filter(self):
        raw = [
            ev("home_visit", "s1", "2026-11-30T23:59:59+00:00"),
            ev("home_visit", "s1", "2026-12-01T00:00:00+00:00"),
            ev("home_visit", "s1", "2026-12-03T23:59:59+00:00"),
            ev("home_visit", "s1", "2026-12-04T00:00:00+00:00"),
        ]
        result = validate_events(raw, from_day="2026-12-01", to_day="2026-12-03")
        self.assertEqual(result["valid_records"], 2)
        self.assertEqual(result["excluded_by_range"], 2)
        self.assertEqual(result["issues"], {})

    def test_empty_dataset(self):
        result = validate_events([])
        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["valid_records"], 0)
        analysis = analyze_events([])
        self.assertEqual(analysis["sessions_total"], 0)
        self.assertEqual(analysis["funnel"]["steps"][0]["sessions"], 0)
        self.assertEqual(analysis["funnel"]["steps"][0]["rate"], 0.0)

    def test_invalid_input_shape(self):
        result = validate_events({"wrong": []})
        self.assertEqual(result["status"], "invalid-input")


class FunnelTests(unittest.TestCase):
    def test_funnel_and_segments(self):
        validated = validate_events(sample_events())
        events = validated["valid"]
        funnel = compute_funnel(events)
        counts = {step["id"]: step["sessions"] for step in funnel["steps"]}
        self.assertEqual(funnel["totalSessions"], 3)
        self.assertEqual(counts["visited"], 3)
        self.assertEqual(counts["browsed_catalog"], 2)
        self.assertEqual(counts["previewed_template"], 2)
        self.assertEqual(counts["selected_template"], 2)
        self.assertEqual(counts["opened_editor"], 1)
        self.assertEqual(counts["started_editing"], 1)
        self.assertEqual(counts["generated_preview"], 0)
        self.assertEqual(counts["published"], 1)
        steps = {step["id"]: step for step in funnel["steps"]}
        self.assertEqual(steps["browsed_catalog"]["dropped"], 1)
        self.assertEqual(steps["opened_editor"]["dropped"], 1)
        segments = summarize_segments(events)["counts"]
        self.assertEqual(segments["published"], 1)
        self.assertEqual(segments["selected_only"], 1)
        self.assertEqual(segments["left_immediately"], 1)
        self.assertEqual(segments["browsed_only"], 0)

    def test_aggregate_output_is_privacy_safe(self):
        validated = validate_events(sample_events())
        analysis = analyze_events(validated["valid"])
        text = json.dumps(analysis)
        self.assertEqual(analysis["top_template_selections"][0], {"templateId": "t1", "count": 1})
        self.assertEqual(analysis["search"]["search_used_events"], 1)
        self.assertFalse(analysis["search"]["query_text_available"])
        self.assertNotIn("s1", text)
        self.assertNotIn("email", text)


class RecommendationTests(unittest.TestCase):
    def test_weighted_explanations_and_limit(self):
        result = recommend_templates(sample_templates(), {"category": "nikoh", "video": True}, limit=5)
        ids = [item["id"] for item in result["recommendations"]]
        self.assertEqual(ids, ["t1", "t3"])
        self.assertFalse(result["fallback"])
        self.assertNotIn("t4", ids)  # archived templates are never recommended
        top = result["recommendations"][0]
        self.assertEqual(top["score"], 30 + 15 + 10)
        types = {reason["type"] for reason in top["reasons"]}
        self.assertEqual(types, {"category", "video", "featured"})
        self.assertEqual(result["totalCandidates"], 3)

    def test_color_style_photo_complexity(self):
        result = recommend_templates(sample_templates(), {"color": "oltin", "photo": "cover", "style": "classic"})
        self.assertEqual([item["id"] for item in result["recommendations"]], ["t1"])
        self.assertEqual(result["recommendations"][0]["score"], 20 + 10 + 10 + 10)
        simple = recommend_templates(sample_templates(), {"complexity": "simple"})
        self.assertEqual([item["id"] for item in simple["recommendations"]], ["t2"])

    def test_no_match_falls_back_to_featured(self):
        result = recommend_templates(sample_templates(), {"category": "unknown-category"})
        self.assertTrue(result["fallback"])
        self.assertIn("No template matches", result["fallbackReason"])
        ids = [item["id"] for item in result["recommendations"]]
        self.assertEqual(ids, ["t1", "t3"])
        self.assertEqual(result["recommendations"][0]["reasons"][-1]["type"], "fallback")

    def test_no_preferences_falls_back(self):
        result = recommend_templates(sample_templates(), {})
        self.assertTrue(result["fallback"])
        self.assertEqual(len(result["recommendations"]), 2)
        self.assertEqual(result["filtersApplied"], [])

    def test_real_catalog_recommendation_filters_category(self):
        catalog = load_catalog(ROOT)
        result = recommend_templates(catalog["templates"], {"category": "nikoh", "video": True}, limit=10)
        self.assertFalse(result["fallback"])
        self.assertEqual(len(result["recommendations"]), 10)
        for item in result["recommendations"]:
            self.assertEqual(item["category"], "nikoh")
            self.assertTrue(item["video"])
            self.assertTrue(item["reasons"])


class ForecastTests(unittest.TestCase):
    def test_insufficient_data_is_refused(self):
        result = forecast_daily_counts({"2026-12-01": 5, "2026-12-02": 7, "2026-12-03": 9})
        self.assertEqual(result["status"], "insufficient-data")
        self.assertEqual(result["predictions"], [])
        self.assertIn("at least 14 days", result["reason"])

    def test_empty_data_is_refused(self):
        self.assertEqual(forecast_daily_counts({})["status"], "insufficient-data")

    def test_linear_trend_estimate(self):
        start = date(2026, 11, 1)
        daily = {(start + timedelta(days=i)).isoformat(): 10 + 2 * i for i in range(21)}
        result = forecast_daily_counts(daily, horizon=3)
        self.assertEqual(result["status"], "estimate")
        self.assertAlmostEqual(result["slope_per_day"], 2.0, places=3)
        self.assertEqual(len(result["predictions"]), 3)
        self.assertEqual(result["predictions"][0]["day"], "2026-11-22")
        self.assertAlmostEqual(result["predictions"][0]["estimate"], 52.0, places=2)
        self.assertAlmostEqual(result["predictions"][2]["estimate"], 56.0, places=2)
        self.assertIn("estimate", result["caveats"][0])

    def test_zero_days_and_negative_clamp(self):
        start = date(2026, 11, 1)
        # 16 days from 15 down to 0: enough span and active days, next step is negative.
        daily = {(start + timedelta(days=i)).isoformat(): 15 - i for i in range(16)}
        result = forecast_daily_counts(daily, horizon=2)
        self.assertEqual(result["status"], "estimate")
        self.assertEqual(result["history"]["active_days"], 15)
        self.assertEqual(result["predictions"][0]["estimate"], 0.0)
        self.assertEqual(result["predictions"][1]["estimate"], 0.0)

        # Long span but too few active days must refuse, never clamp silently.
        sparse = {(start + timedelta(days=i)).isoformat(): (10 if i in (0, 5, 10, 15) else 0) for i in range(21)}
        refused = forecast_daily_counts(sparse)
        self.assertEqual(refused["status"], "insufficient-data")
        self.assertEqual(refused["predictions"], [])
        self.assertIn("active days", refused["reason"])

    def test_events_forecast_filters_template(self):
        start = date(2026, 11, 1)
        events = []
        for i in range(16):
            day = (start + timedelta(days=i)).isoformat() + "T10:00:00+00:00"
            events.append(ev("template_selected", f"s{i}", day, templateId="t1"))
            if i < 10:
                events.append(ev("template_selected", f"s{i}", day, templateId="t2"))
        result = forecast_events(events, metric="template_selected", template_id="t1", horizon=2)
        self.assertEqual(result["status"], "estimate")
        self.assertEqual(result["templateId"], "t1")
        self.assertEqual(result["history"]["total"], 16)


class ReportAndCliTests(unittest.TestCase):
    def test_report_real_catalog_without_events(self):
        report = build_report(ROOT, events_path=None, write=False)
        self.assertEqual(report["catalog"]["parsed_templates"], 211)
        self.assertEqual(report["catalog_quality"]["status"], "pass")
        self.assertIn("not connected", report["availability"]["cloud_database"])
        self.assertEqual(report["availability"]["server_product_event_table"], "absent")
        self.assertIsNone(report["events"])
        self.assertIsNone(report["forecast"])
        recs = report["example_recommendation"]["recommendations"]
        self.assertEqual(len(recs), 5)
        self.assertTrue(all(r["category"] == "nikoh" for r in recs))

    def test_report_with_events_forecast(self):
        start = date(2026, 11, 1)
        events = []
        for i in range(18):
            day = (start + timedelta(days=i)).isoformat() + "T10:00:00+00:00"
            events.append(ev("home_visit", f"s{i}", day))
            events.append(ev("template_selected", f"s{i}", day, templateId="t1"))
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "events.json"
            path.write_text(json.dumps({"events": events}), encoding="utf-8")
            report = build_report(ROOT, events_path=path, write=False)
        self.assertEqual(report["events"]["quality"]["valid_records"], 36)
        self.assertEqual(report["forecast"]["status"], "estimate")
        self.assertEqual(report["forecast"]["metric"], "template_selected")

    def test_cli_catalog_and_recommend(self):
        buffer = io.StringIO()
        with contextlib.redirect_stdout(buffer):
            code = main(["catalog", "--json"], root=ROOT)
        self.assertEqual(code, 0)
        payload = json.loads(buffer.getvalue())
        self.assertEqual(payload["summary"]["parsed_templates"], 211)

        buffer = io.StringIO()
        with contextlib.redirect_stdout(buffer):
            code = main(["recommend", "--category", "nikoh", "--video", "yes", "--limit", "3", "--json"], root=ROOT)
        self.assertEqual(code, 0)
        result = json.loads(buffer.getvalue())
        self.assertEqual(result["filtersApplied"], ["category=nikoh", "video=yes"])
        self.assertEqual(len(result["recommendations"]), 3)
        self.assertTrue(all(r["reasons"] for r in result["recommendations"]))

    def test_cli_events_exit_codes(self):
        with tempfile.TemporaryDirectory() as tmp:
            valid = Path(tmp) / "valid.json"
            valid.write_text(json.dumps(sample_events()), encoding="utf-8")
            buffer = io.StringIO()
            with contextlib.redirect_stdout(buffer):
                code = main(["events", "--file", str(valid), "--json"], root=ROOT)
            self.assertEqual(code, 0)
            payload = json.loads(buffer.getvalue())
            self.assertEqual(payload["analysis"]["sessions_total"], 3)

            bad = Path(tmp) / "bad.json"
            bad.write_text(
                json.dumps([ev("home_visit", "s1", "2026-12-01T10:00:00Z", email="x@y.z"), ev("bogus", "s1")]),
                encoding="utf-8",
            )
            buffer = io.StringIO()
            with contextlib.redirect_stdout(buffer), contextlib.redirect_stderr(io.StringIO()):
                code = main(["events", "--file", str(bad)], root=ROOT)
            self.assertEqual(code, 1)

            missing = Path(tmp) / "missing.json"
            with contextlib.redirect_stderr(io.StringIO()):
                code = main(["events", "--file", str(missing)], root=ROOT)
            self.assertEqual(code, 2)

    def test_cli_forecast_insufficient(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "few.json"
            path.write_text(json.dumps(sample_events()), encoding="utf-8")
            buffer = io.StringIO()
            with contextlib.redirect_stdout(buffer):
                code = main(["forecast", "--file", str(path)], root=ROOT)
            self.assertEqual(code, 3)
            self.assertIn("insufficient-data", buffer.getvalue())


if __name__ == "__main__":
    unittest.main()
