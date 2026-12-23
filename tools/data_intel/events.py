"""Validate and analyze exported product analytics events.

Input format matches src/lib/product-analytics.ts ProductEventRecord:
  {"event": "...", "at": "ISO timestamp", "session": "...", "props": {...}}

The event set, allowed property keys, funnel steps and session segments mirror
src/lib/product-analytics.ts. Nothing here reads or stores personal data.
"""
from __future__ import annotations

from collections import Counter, defaultdict
from datetime import datetime, timezone
from typing import Any

PRODUCT_EVENTS = (
    "home_visit",
    "hero_cta_click",
    "catalog_visit",
    "category_select",
    "search_used",
    "filter_used",
    "template_view",
    "template_preview",
    "template_selected",
    "editor_opened",
    "edit_started",
    "preview_generated",
    "publish_attempted",
    "publish_completed",
    "share_action",
    "rsvp_interaction",
    "invitation_view",
    "error_encountered",
)
EVENT_SET = set(PRODUCT_EVENTS)

ALLOWED_PROP_KEYS = {
    "category",
    "style",
    "tone",
    "font",
    "sort",
    "filter",
    "value",
    "target",
    "templateId",
    "area",
    "kind",
    "action",
    "result",
    "device",
    "queued",
    "route",
    "source",
}

FUNNEL_STEPS: list[dict[str, Any]] = [
    {"id": "visited", "label": "Visited the site", "events": ["home_visit", "catalog_visit", "template_view", "invitation_view"]},
    {"id": "browsed_catalog", "label": "Browsed the catalogue", "events": ["catalog_visit", "category_select", "search_used", "filter_used", "template_view"]},
    {"id": "previewed_template", "label": "Viewed or previewed a template", "events": ["template_view", "template_preview"]},
    {"id": "selected_template", "label": "Selected a template", "events": ["template_selected"]},
    {"id": "opened_editor", "label": "Opened the editor", "events": ["editor_opened"]},
    {"id": "started_editing", "label": "Started editing", "events": ["edit_started"]},
    {"id": "generated_preview", "label": "Generated a preview", "events": ["preview_generated"]},
    {"id": "attempted_publish", "label": "Attempted to publish", "events": ["publish_attempted"]},
    {"id": "published", "label": "Published successfully", "events": ["publish_completed"]},
    {"id": "shared", "label": "Shared an invitation", "events": ["share_action"]},
]

SENSITIVE_HINTS = ("email", "phone", "name", "token", "message", "password", "slug", "guest")


def _parse_time(value: Any) -> datetime | None:
    if not isinstance(value, str) or not value.strip():
        return None
    text = value.strip().replace("Z", "+00:00")
    try:
        parsed = datetime.fromisoformat(text)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed


def validate_events(
    raw: Any,
    from_day: str | None = None,
    to_day: str | None = None,
) -> dict[str, Any]:
    """Validate raw exported records and return clean events plus data-quality issues."""
    issues: dict[str, int] = defaultdict(int)
    samples: list[dict[str, Any]] = []

    def flag(kind: str, index: int, detail: str = "") -> None:
        issues[kind] += 1
        if len(samples) < 12:
            samples.append({"index": index, "issue": kind, "detail": detail[:120]})

    if isinstance(raw, dict):
        records = raw.get("events")
    else:
        records = raw
    if not isinstance(records, list):
        return {
            "status": "invalid-input",
            "reason": "Expected a JSON array of events or an object with an 'events' array.",
            "total_records": 0,
            "valid": [],
            "issues": dict(issues),
            "samples": samples,
            "duplicates_removed": 0,
            "invalid_records": 0,
            "excluded_by_range": 0,
        }

    start = datetime.fromisoformat(from_day + "T00:00:00+00:00") if from_day else None
    end = datetime.fromisoformat(to_day + "T23:59:59.999999+00:00") if to_day else None

    valid: list[dict[str, Any]] = []
    seen: set[tuple[str, str, str, str]] = set()
    invalid_records = 0
    duplicates = 0
    excluded = 0

    import json

    for index, item in enumerate(records):
        if not isinstance(item, dict):
            flag("invalid-record", index, "record is not an object")
            invalid_records += 1
            continue
        event = item.get("event")
        if not isinstance(event, str) or event not in EVENT_SET:
            flag("unknown-event", index, str(event)[:60])
            invalid_records += 1
            continue
        at = _parse_time(item.get("at"))
        if at is None:
            flag("invalid-timestamp", index, str(item.get("at"))[:60])
            invalid_records += 1
            continue
        session = item.get("session")
        if not isinstance(session, str) or not session.strip():
            flag("missing-session", index, event)
            invalid_records += 1
            continue

        raw_props = item.get("props")
        clean_props: dict[str, Any] = {}
        if raw_props is not None:
            if not isinstance(raw_props, dict):
                flag("invalid-props", index, event)
            else:
                for key, value in raw_props.items():
                    if key not in ALLOWED_PROP_KEYS:
                        flag("unexpected-prop-key", index, f"{key}")
                        continue
                    if isinstance(value, bool) or isinstance(value, (int, float)):
                        clean_props[key] = value
                    elif isinstance(value, str):
                        text = " ".join(value.split())[:48]
                        if text:
                            clean_props[key] = text
        dedupe_key = (
            event,
            at.astimezone(timezone.utc).isoformat(timespec="seconds"),
            session.strip(),
            json.dumps(clean_props, sort_keys=True),
        )
        if dedupe_key in seen:
            flag("duplicate-event", index, event)
            duplicates += 1
            continue
        seen.add(dedupe_key)

        if start and at < start:
            excluded += 1
            continue
        if end and at > end:
            excluded += 1
            continue

        valid.append(
            {
                "event": event,
                "at": at.astimezone(timezone.utc).isoformat(timespec="seconds"),
                "session": session.strip(),
                "props": clean_props,
            }
        )

    return {
        "status": "ok" if valid or not records else "empty-valid",
        "total_records": len(records),
        "valid": valid,
        "valid_records": len(valid),
        "issues": dict(sorted(issues.items())),
        "samples": samples,
        "duplicates_removed": duplicates,
        "invalid_records": invalid_records,
        "excluded_by_range": excluded,
        "range": {"from": from_day, "to": to_day},
        "privacy": "Only whitelisted, non-personal property keys are kept. Unknown keys are dropped and counted.",
    }


def _sessions(events: list[dict[str, Any]]) -> dict[str, set[str]]:
    map_: dict[str, set[str]] = defaultdict(set)
    for record in events:
        if record["event"] in EVENT_SET:
            map_[record["session"]].add(record["event"])
    return map_


def compute_funnel(events: list[dict[str, Any]]) -> dict[str, Any]:
    """Count sessions that reached each step. Mirrors computeFunnel() in TypeScript."""
    sessions = _sessions(events)
    total = len(sessions)
    previous = total
    steps: list[dict[str, Any]] = []
    for index, step in enumerate(FUNNEL_STEPS):
        count = 0
        for event_set in sessions.values():
            if any(event in event_set for event in step["events"]):
                count += 1
        dropped = 0 if index == 0 else max(0, previous - count)
        previous = count
        steps.append(
            {
                "id": step["id"],
                "label": step["label"],
                "sessions": count,
                "rate": round(count / total, 4) if total else 0.0,
                "dropped": dropped,
            }
        )
    return {"totalSessions": total, "steps": steps}


def segment_session(event_set: set[str]) -> str:
    if "publish_completed" in event_set:
        return "published"
    if "edit_started" in event_set or "editor_opened" in event_set:
        return "edited_not_published"
    if "template_selected" in event_set:
        return "selected_only"
    if event_set & {
        "catalog_visit",
        "category_select",
        "search_used",
        "filter_used",
        "template_view",
        "template_preview",
    }:
        return "browsed_only"
    return "left_immediately"


def summarize_segments(events: list[dict[str, Any]]) -> dict[str, Any]:
    sessions = _sessions(events)
    counts = {
        "left_immediately": 0,
        "browsed_only": 0,
        "selected_only": 0,
        "edited_not_published": 0,
        "published": 0,
    }
    for event_set in sessions.values():
        counts[segment_session(event_set)] += 1
    return {"totalSessions": len(sessions), "counts": counts}


def analyze_events(events: list[dict[str, Any]]) -> dict[str, Any]:
    """Aggregate analysis of validated events. No personal values are included."""
    event_counts = Counter(record["event"] for record in events)
    sessions = _sessions(events)
    funnel = compute_funnel(events)
    segments = summarize_segments(events)

    selections: Counter[str] = Counter()
    previews: Counter[str] = Counter()
    filters: Counter[str] = Counter()
    targets: Counter[str] = Counter()
    shares: Counter[str] = Counter()
    publish_results: Counter[str] = Counter()
    categories: Counter[str] = Counter()

    for record in events:
        props = record.get("props") or {}
        event = record["event"]
        template_id = props.get("templateId")
        if event == "template_selected" and template_id:
            selections[str(template_id)] += 1
        elif event == "template_view" and template_id:
            previews[str(template_id)] += 1
        elif event == "template_preview" and template_id:
            previews[str(template_id)] += 1
        elif event == "filter_used":
            filters[f"{props.get('filter', 'unknown')}={props.get('value', '')}"] += 1
        elif event == "hero_cta_click":
            targets[str(props.get("target", "unknown"))] += 1
        elif event == "share_action":
            shares[str(props.get("source", "unknown"))] += 1
        elif event == "publish_completed":
            publish_results[str(props.get("result", "unknown"))] += 1
        elif event == "category_select" and props.get("category"):
            categories[str(props["category"])] += 1

    days = sorted({record["at"][:10] for record in events})
    return {
        "events_total": len(events),
        "sessions_total": len(sessions),
        "first_day": days[0] if days else None,
        "last_day": days[-1] if days else None,
        "active_days": len(days),
        "event_counts": dict(sorted(event_counts.items(), key=lambda kv: (-kv[1], kv[0]))),
        "funnel": funnel,
        "segments": segments["counts"],
        "top_template_selections": [
            {"templateId": key, "count": value} for key, value in selections.most_common(15)
        ],
        "top_template_views": [
            {"templateId": key, "count": value} for key, value in previews.most_common(15)
        ],
        "filter_usage": [
            {"filter": key, "count": value} for key, value in filters.most_common(20)
        ],
        "category_select": dict(categories.most_common()),
        "hero_cta_targets": dict(targets.most_common()),
        "share_sources": dict(shares.most_common()),
        "publish_completed_results": dict(publish_results.most_common()),
        "search": {
            "search_used_events": event_counts.get("search_used", 0),
            "query_text_available": False,
            "note": "The client records only that a search happened. Typed words are never stored or sent.",
        },
    }
