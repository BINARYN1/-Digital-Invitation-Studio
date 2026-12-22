"""Automatic media findings. Subjective visual judgment is not done here."""
from __future__ import annotations

from typing import Any

from . import config
from .formats import human_size

SEVERITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}


def check_quality(
    inventory: dict[str, Any],
    references: dict[str, Any],
    templates: dict[str, Any],
) -> dict[str, Any]:
    findings: list[dict[str, Any]] = []

    def add(severity: str, category: str, subject: str, message: str, suggestion: str) -> None:
        findings.append(
            {
                "id": f"MF-{len(findings) + 1:03d}",
                "severity": severity,
                "category": category,
                "subject": subject,
                "message": message,
                "suggestion": suggestion,
                "verification": "automatic",
            }
        )

    # Pair each poster with the width of its mapped source video. A 720px
    # poster for a 720px film is correct, not a defect.
    video_widths: dict[str, int] = {}
    for item in inventory["items"]:
        if item["category"] == "video" and item.get("width") and item["path"].startswith("public/"):
            video_widths["/" + item["path"][len("public/"):]] = int(item["width"])
    poster_expected_width: dict[str, int] = {}
    for entry in templates.get("video_assets", {}).values():
        for src_field, poster_field in (
            ("desktopSrc", "desktopPoster"),
            ("mobileSrc", "mobilePoster"),
        ):
            src = entry.get(src_field)
            poster = entry.get(poster_field)
            src_width = video_widths.get(src or "")
            if poster and src_width:
                poster_expected_width[poster] = max(
                    poster_expected_width.get(poster, 0), src_width
                )

    for item in inventory["items"]:
        path = item["path"]
        if item.get("corrupt"):
            add(
                "high",
                "integrity",
                path,
                f"File could not be read as {item['format']}.",
                "Re-export or replace the file, then re-run the quality check.",
            )
            continue

        size = item["bytes"]
        category = item["category"]
        width = item.get("width")
        height = item.get("height")

        if category == "image" and size > config.LARGE_IMAGE_BYTES:
            add(
                "medium",
                "size",
                path,
                f"Image is {human_size(size)} (review threshold {human_size(config.LARGE_IMAGE_BYTES)}).",
                "Create an optimized WebP/AVIF variant and keep the original until the copy is approved.",
            )
        elif category == "video" and size > config.LARGE_VIDEO_BYTES:
            add(
                "medium",
                "size",
                path,
                f"Video is {human_size(size)} (review threshold {human_size(config.LARGE_VIDEO_BYTES)}).",
                "Check whether a smaller rendition is suitable for mobile. Keep the original.",
            )
        elif category == "audio" and size > config.LARGE_AUDIO_BYTES:
            add(
                "low",
                "size",
                path,
                f"Audio is {human_size(size)} (review threshold {human_size(config.LARGE_AUDIO_BYTES)}).",
                "Review bitrate and duration. Keep the original recording.",
            )

        if category == "image" and width and height:
            if min(width, height) < config.MIN_IMAGE_EDGE:
                add(
                    "medium",
                    "resolution",
                    path,
                    f"Image is {width}x{height}, below the {config.MIN_IMAGE_EDGE}px review edge.",
                    "Check the display size. Replace with a larger source if it is used as a cover or hero.",
                )
            if "/posters/" in path:
                public_ref = "/" + path[len("public/"):] if path.startswith("public/") else path
                expected = poster_expected_width.get(public_ref)
                target_width = expected if expected else config.MIN_POSTER_WIDTH
                if expected and width < expected:
                    add(
                        "low",
                        "resolution",
                        path,
                        f"Poster is {width}px wide but its source video is {expected}px wide.",
                        "Generate the poster from the source video at the source width or higher.",
                    )
                elif not expected and width < target_width:
                    add(
                        "medium",
                        "resolution",
                        path,
                        f"Poster is {width}px wide, below the {target_width}px minimum.",
                        "Generate the poster from the source video at a higher width.",
                    )
            if item.get("format") == "png" and item.get("has_alpha") and size > 500_000:
                add(
                    "info",
                    "transparency",
                    path,
                    f"PNG with transparency is {human_size(size)}.",
                    "If transparency is not needed, a JPEG or WebP copy will be smaller.",
                )


    for group in inventory["summary"]["duplicate_groups"]:
        add(
            "low",
            "duplicates",
            group[0],
            "Identical content (same SHA-256) in " + str(len(group)) + " files: " + ", ".join(group),
            "Keep one canonical file and update references only after a reference review.",
        )

    for broken in references["broken"]:
        add(
            "high",
            "references",
            broken["reference"],
            "Asset is referenced in source but missing under public/: "
            + ", ".join(broken["sources"]),
            "Restore the asset or correct the reference path.",
        )

    for asset in references["unused_public_assets"]:
        add(
            "info",
            "unused-asset",
            asset,
            "Public media file is not referenced by scanned source files.",
            "Confirm whether it is used dynamically before removing anything.",
        )

    for miss in templates["missing_assets"]:
        add(
            "high",
            "template-asset",
            miss.get("path") or miss["assetId"],
            f"Video asset '{miss['assetId']}' field {miss['field']}: {miss['reason']}.",
            "Restore the file or update src/lib/video-mapping.ts after review.",
        )
    if templates["duplicate_ids"]:
        add(
            "high",
            "template-metadata",
            "src/lib/templates/sitemap-paths.json",
            "Duplicate template ids: " + ", ".join(templates["duplicate_ids"]),
            "Make every template id unique. Do not auto-rewrite template data.",
        )
    if templates["unknown_categories"]:
        add(
            "medium",
            "template-metadata",
            "src/lib/templates/catalog.ts",
            "Sitemap categories not found in catalog.ts: " + ", ".join(templates["unknown_categories"]),
            "Check the category list against the catalog definition.",
        )
    if templates["unknown_video_templates"]:
        add(
            "high",
            "template-asset",
            "src/lib/video-mapping.ts",
            "Video config rows reference unknown template ids: "
            + ", ".join(templates["unknown_video_templates"]),
            "Align template ids between the mapping and the template registry.",
        )
    if templates["unknown_video_assets"]:
        add(
            "high",
            "template-asset",
            "src/lib/video-mapping.ts",
            "Video config rows reference unknown asset ids: "
            + ", ".join(templates["unknown_video_assets"]),
            "Add the asset definition or correct the video id.",
        )
    for miss in templates["template_image_references_missing"]:
        add(
            "high",
            "template-asset",
            miss["path"],
            f"Template source {miss['source']} references a missing image.",
            "Restore the image or update the template source reference.",
        )

    findings.sort(key=lambda f: (SEVERITY_ORDER.get(f["severity"], 9), f["id"]))
    counts = {sev: 0 for sev in ("critical", "high", "medium", "low", "info")}
    by_category: dict[str, int] = {}
    for finding in findings:
        counts[finding["severity"]] = counts.get(finding["severity"], 0) + 1
        by_category[finding["category"]] = by_category.get(finding["category"], 0) + 1

    blocking = counts["critical"] + counts["high"]
    return {
        "total": len(findings),
        "counts": counts,
        "by_category": dict(sorted(by_category.items())),
        "blocking": blocking,
        "findings": findings,
    }
