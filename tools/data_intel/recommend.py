"""Explainable rule-based template recommendations.

The weights and complexity rule mirror src/lib/template-recommendation.ts so
the Python and TypeScript engines agree. No machine learning and no hidden
signals: every result shows why it was chosen.
"""
from __future__ import annotations

from typing import Any

WEIGHTS = {
    "category": 30,
    "style": 20,
    "video": 15,
    "threeD": 15,
    "photo": 10,
    "featured": 10,
    "color": 10,
    "complexity": 10,
}


def _record(template: dict[str, Any], score: int, reasons: list[dict[str, Any]]) -> dict[str, Any]:
    return {
        "id": template["id"],
        "name": template.get("name") or template["id"],
        "category": template.get("category"),
        "style": template.get("style"),
        "layout": template.get("layout"),
        "palette_name": template.get("palette_name") or template.get("palette"),
        "threeD": template.get("threeD"),
        "photo": template.get("photo"),
        "video": bool(template.get("video")),
        "featured": bool(template.get("featured")),
        "complexity": template.get("complexity"),
        "score": score,
        "reasons": reasons,
    }


def recommend_templates(
    templates: dict[str, dict[str, Any]],
    filters: dict[str, Any] | None = None,
    limit: int = 10,
) -> dict[str, Any]:
    filters = dict(filters or {})
    limit = max(1, min(int(limit or 10), 50))
    eligible = [t for t in templates.values() if not t.get("archived")]

    filter_types = {
        "category": "category",
        "style": "style",
        "video": "video",
        "threeD": "animation",
        "photo": "photo",
        "color": "color",
        "complexity": "complexity",
    }
    active_types = {filter_types[key] for key, value in filters.items() if key in filter_types and value is not None and value != ""}

    def score_one(template: dict[str, Any]) -> tuple[int, list[dict[str, Any]], int]:
        score = 0
        reasons: list[dict[str, Any]] = []
        filter_hits = 0
        category = filters.get("category")
        if category and template.get("category") == category:
            score += WEIGHTS["category"]
            filter_hits += 1
            reasons.append(
                {
                    "type": "category",
                    "message": f"Matches the selected event category ({category}).",
                    "weight": WEIGHTS["category"],
                }
            )
        style = filters.get("style")
        if style and template.get("style") == style:
            score += WEIGHTS["style"]
            filter_hits += 1
            reasons.append(
                {
                    "type": "style",
                    "message": f"Matches the selected visual style ({style}).",
                    "weight": WEIGHTS["style"],
                }
            )
        video = filters.get("video")
        if video is not None and bool(template.get("video")) == bool(video):
            score += WEIGHTS["video"]
            filter_hits += 1
            reasons.append(
                {
                    "type": "video",
                    "message": "Uses video opening." if video else "Uses image-based opening.",
                    "weight": WEIGHTS["video"],
                }
            )
        three_d = filters.get("threeD")
        if three_d and template.get("threeD") == three_d:
            score += WEIGHTS["threeD"]
            filter_hits += 1
            reasons.append(
                {
                    "type": "animation",
                    "message": f"Matches the selected 3D opening mode ({three_d}).",
                    "weight": WEIGHTS["threeD"],
                }
            )
        photo = filters.get("photo")
        if photo and template.get("photo") == photo:
            score += WEIGHTS["photo"]
            filter_hits += 1
            reasons.append(
                {
                    "type": "photo",
                    "message": f"Uses the selected photo style ({photo}).",
                    "weight": WEIGHTS["photo"],
                }
            )
        if template.get("featured"):
            score += WEIGHTS["featured"]
            reasons.append(
                {
                    "type": "featured",
                    "message": "Curated featured template.",
                    "weight": WEIGHTS["featured"],
                }
            )
        color = filters.get("color")
        if color:
            needle = str(color).strip().lower()
            if needle and needle in (template.get("palette_name") or "").lower():
                score += WEIGHTS["color"]
                filter_hits += 1
                reasons.append(
                    {
                        "type": "color",
                        "message": f"Palette name matches the requested color ({template.get('palette_name')}).",
                        "weight": WEIGHTS["color"],
                    }
                )
        complexity = filters.get("complexity")
        if complexity and template.get("complexity") == complexity:
            score += WEIGHTS["complexity"]
            filter_hits += 1
            reasons.append(
                {
                    "type": "complexity",
                    "message": f"Matches the selected design complexity ({complexity}).",
                    "weight": WEIGHTS["complexity"],
                }
            )
        return score, reasons, filter_hits

    scored = []
    for template in eligible:
        score, reasons, filter_hits = score_one(template)
        scored.append((template, score, reasons, filter_hits))

    def order(item: tuple[dict[str, Any], int, list[dict[str, Any]], int]):
        template, score, _, _ = item
        return (-score, 0 if template.get("featured") else 1, str(template.get("name") or "").lower())

    scored.sort(key=order)

    active_filters = [key for key in filter_types if key in filters and filters[key] is not None and filters[key] != ""]

    def display_value(value: Any) -> str:
        if isinstance(value, bool):
            return "yes" if value else "no"
        return str(value)

    filters_applied = [f"{key}={display_value(filters[key])}" for key in active_filters]
    fallback = False
    fallback_reason: str | None = None

    if active_types:
        matched = [item for item in scored if item[1] > 0 and item[3] > 0]
        if matched:
            chosen = matched[:limit]
            alternatives = [item[0]["id"] for item in matched[limit : limit + 5]]
        else:
            fallback = True
            fallback_reason = "No template matches all selected preferences. Showing featured templates instead."
            chosen = [item for item in scored if item[0].get("featured")][:limit]
            if not chosen:
                chosen = scored[:limit]
            alternatives = []
    else:
        fallback = True
        fallback_reason = "No preferences supplied. Showing featured templates in catalog order."
        chosen = [item for item in scored if item[0].get("featured")][:limit]
        if not chosen:
            chosen = scored[:limit]
        alternatives = []

    recommendations = []
    for template, score, reasons, _hits in chosen:
        if fallback:
            reasons = list(reasons) + [
                {
                    "type": "fallback",
                    "message": fallback_reason or "Fallback result.",
                    "weight": 0,
                }
            ]
        recommendations.append(_record(template, score, reasons))

    return {
        "totalCandidates": len(eligible),
        "filtersApplied": filters_applied,
        "fallback": fallback,
        "fallbackReason": fallback_reason,
        "recommendations": recommendations,
        "alternatives": alternatives,
        "weights": dict(WEIGHTS),
    }
