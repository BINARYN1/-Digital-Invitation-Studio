"""Searchable media inventory built from real files in the repository."""
from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from . import config
from .formats import human_size, probe_audio, probe_image, probe_video, sha256_file


def category_for(rel: Path, ext: str) -> str | None:
    parts = [p.lower() for p in rel.parts]
    if "icons" in parts and ext in config.IMAGE_EXTS:
        return "icon"
    if ext in config.IMAGE_EXTS:
        return "image"
    if ext in config.VIDEO_EXTS:
        return "video"
    if ext in config.AUDIO_EXTS:
        return "audio"
    if ext in config.FONT_EXTS:
        return "font"
    if ext in config.VECTOR_EXTS:
        return "svg"
    return None


def build_inventory(root: Path, dirs: tuple[str, ...] = ("public",)) -> dict[str, Any]:
    items: list[dict[str, Any]] = []
    for directory in dirs:
        base = root / directory
        if not base.exists():
            continue
        for path in sorted(base.rglob("*")):
            if not path.is_file():
                continue
            ext = path.suffix.lower()
            rel = path.relative_to(root)
            category = category_for(rel, ext)
            if category is None:
                continue
            size = path.stat().st_size
            item: dict[str, Any] = {
                "path": rel.as_posix(),
                "name": path.name,
                "category": category,
                "format": ext.lstrip(".") or "unknown",
                "bytes": size,
                "size_human": human_size(size),
                "sha256": sha256_file(path),
                "width": None,
                "height": None,
                "aspect_ratio": None,
                "has_alpha": None,
                "duration_s": None,
                "frame_rate": None,
                "corrupt": False,
                "probe": None,
            }
            if category in ("image", "icon"):
                meta = probe_image(path)
                item.update(
                    width=meta["width"],
                    height=meta["height"],
                    has_alpha=meta["has_alpha"],
                    corrupt=meta["corrupt"],
                    probe=meta["probe"],
                )
                if meta.get("format"):
                    item["format"] = meta["format"].lower()
            elif category == "video":
                meta = probe_video(path)
                item.update(
                    width=meta["width"],
                    height=meta["height"],
                    duration_s=meta["duration_s"],
                    frame_rate=meta["frame_rate"],
                    corrupt=meta["corrupt"],
                    probe=meta["probe"],
                )
                item["container"] = meta.get("container")
                if meta.get("note"):
                    item["note"] = meta["note"]
            elif category == "audio":
                meta = probe_audio(path)
                item.update(
                    duration_s=meta["duration_s"],
                    corrupt=meta["corrupt"],
                    probe=meta["probe"],
                )
                item["container"] = meta.get("container")
                item["bitrate_kbps"] = meta.get("bitrate_kbps")
                item["sample_rate"] = meta.get("sample_rate")
                item["channels"] = meta.get("channels")
                if meta.get("tags"):
                    item["tags"] = meta["tags"]
                if meta.get("note"):
                    item["note"] = meta["note"]
            if item["width"] and item["height"]:
                item["aspect_ratio"] = round(item["width"] / item["height"], 3)
            items.append(item)

    groups: dict[str, list[str]] = defaultdict(list)
    for item in items:
        groups[item["sha256"]].append(item["path"])
    duplicate_groups = sorted([sorted(paths) for paths in groups.values() if len(paths) > 1])
    for item in items:
        item["sha256_group_size"] = len(groups[item["sha256"]])

    by_category: dict[str, dict[str, Any]] = {}
    for item in items:
        bucket = by_category.setdefault(item["category"], {"count": 0, "bytes": 0})
        bucket["count"] += 1
        bucket["bytes"] += item["bytes"]
    for bucket in by_category.values():
        bucket["size_human"] = human_size(bucket["bytes"])

    by_format: dict[str, int] = {}
    for item in items:
        by_format[item["format"]] = by_format.get(item["format"], 0) + 1

    total_bytes = sum(item["bytes"] for item in items)
    summary = {
        "total_files": len(items),
        "total_bytes": total_bytes,
        "total_human": human_size(total_bytes),
        "by_category": dict(sorted(by_category.items())),
        "by_format": dict(sorted(by_format.items(), key=lambda kv: (-kv[1], kv[0]))),
        "duplicate_groups": duplicate_groups,
        "corrupt_files": [item["path"] for item in items if item.get("corrupt")],
    }
    return {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "roots": list(dirs),
        "summary": summary,
        "items": items,
    }


def search_inventory(inventory: dict[str, Any], query: str) -> list[dict[str, Any]]:
    q = query.strip().lower()
    if not q:
        return list(inventory["items"])
    return [
        item
        for item in inventory["items"]
        if q in item["path"].lower()
        or q in item["category"]
        or q == item["format"]
        or q in item.get("container", "").lower()
    ]


def inspect_file(root: Path, rel_path: str) -> dict[str, Any]:
    """Probe one file (path relative to the repository root)."""
    path = (root / rel_path).resolve()
    try:
        path.relative_to(root.resolve())
    except ValueError as exc:
        raise ValueError("Path must stay inside the repository.") from exc
    if not path.is_file():
        raise FileNotFoundError(rel_path)
    rel = path.relative_to(root.resolve())
    ext = path.suffix.lower()
    category = category_for(rel, ext)
    info: dict[str, Any] = {
        "path": rel.as_posix(),
        "category": category,
        "format": ext.lstrip("."),
        "bytes": path.stat().st_size,
        "size_human": human_size(path.stat().st_size),
        "sha256": sha256_file(path),
    }
    if category in ("image", "icon"):
        info.update(probe_image(path))
    elif category == "video":
        info.update(probe_video(path))
    elif category == "audio":
        info.update(probe_audio(path))
    return info
