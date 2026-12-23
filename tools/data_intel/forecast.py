"""Simple, conservative forecasting.

A forecast is produced only when there is enough historical data. The method
is a linear trend (ordinary least squares) on daily counts. Output is labelled
as an estimate, never as a fact.
"""
from __future__ import annotations

from collections import Counter
from datetime import date, timedelta
from typing import Any

MIN_SPAN_DAYS = 14
MIN_ACTIVE_DAYS = 7


def _dates_range(start: date, end: date) -> list[date]:
    days = (end - start).days
    return [start + timedelta(days=i) for i in range(days + 1)]


def forecast_daily_counts(
    daily: dict[str, int],
    horizon: int = 7,
    min_span_days: int = MIN_SPAN_DAYS,
    min_active_days: int = MIN_ACTIVE_DAYS,
) -> dict[str, Any]:
    """Fit a linear trend on zero-filled daily counts and predict the next days."""
    if not daily:
        return {
            "status": "insufficient-data",
            "reason": "No dated records were provided.",
            "predictions": [],
            "method": "linear-trend-ols",
        }
    parsed: dict[date, int] = {}
    for key, value in daily.items():
        try:
            day = date.fromisoformat(str(key)[:10])
        except ValueError:
            continue
        parsed[day] = int(value)
    if not parsed:
        return {
            "status": "insufficient-data",
            "reason": "No valid ISO day values were found.",
            "predictions": [],
            "method": "linear-trend-ols",
        }
    start, end = min(parsed), max(parsed)
    span_days = (end - start).days + 1
    active_days = sum(1 for value in parsed.values() if value > 0)
    if span_days < min_span_days or active_days < min_active_days:
        return {
            "status": "insufficient-data",
            "reason": (
                f"Need at least {min_span_days} days of history with data on at least "
                f"{min_active_days} days; found {span_days} days and {active_days} active days."
            ),
            "predictions": [],
            "method": "linear-trend-ols",
            "span_days": span_days,
            "active_days": active_days,
        }

    days = _dates_range(start, end)
    xs = list(range(len(days)))
    ys = [parsed.get(day, 0) for day in days]
    n = len(xs)
    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    denom = sum((x - mean_x) ** 2 for x in xs)
    slope = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, ys)) / denom if denom else 0.0
    intercept = mean_y - slope * mean_x

    predictions: list[dict[str, Any]] = []
    horizon = max(1, min(int(horizon or 7), 60))
    for step in range(1, horizon + 1):
        day = end + timedelta(days=step)
        raw = intercept + slope * (n - 1 + step)
        estimate = round(max(0.0, raw), 2)
        predictions.append({"day": day.isoformat(), "estimate": estimate})

    return {
        "status": "estimate",
        "method": "linear-trend-ols",
        "history": {
            "from": start.isoformat(),
            "to": end.isoformat(),
            "span_days": span_days,
            "active_days": active_days,
            "total": sum(ys),
        },
        "slope_per_day": round(slope, 4),
        "predictions": predictions,
        "caveats": [
            "This is an estimate from a simple linear trend, not a fact.",
            "Small samples and seasonal events can make the estimate wrong.",
            "Zero-activity days inside the range are counted as zero.",
        ],
    }


def daily_event_counts(
    events: list[dict[str, Any]],
    metric: str,
    template_id: str | None = None,
) -> dict[str, int]:
    """Count events of one type per UTC day, optionally for one templateId prop."""
    counts: Counter[str] = Counter()
    for record in events:
        if record.get("event") != metric:
            continue
        if template_id is not None:
            props = record.get("props") or {}
            if str(props.get("templateId", "")) != template_id:
                continue
        counts[str(record.get("at", ""))[:10]] += 1
    return dict(sorted(counts.items()))


def forecast_events(
    events: list[dict[str, Any]],
    metric: str = "template_selected",
    template_id: str | None = None,
    horizon: int = 7,
) -> dict[str, Any]:
    result = forecast_daily_counts(daily_event_counts(events, metric, template_id), horizon=horizon)
    result["metric"] = metric
    if template_id:
        result["templateId"] = template_id
    return result
