"""Video helpers.

Metadata is read with the stdlib MP4 parser in formats.py. Poster-frame
extraction needs ffmpeg; when ffmpeg is not in PATH the tool reports that
clearly instead of pretending a thumbnail was made.
"""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path
from typing import Any

from . import config
from .formats import human_size, probe_video


def ffmpeg_path() -> str | None:
    return shutil.which("ffmpeg")


def video_candidates(root: Path, limit: int | None = None) -> list[Path]:
    public = root / "public"
    if not public.exists():
        return []
    videos = [
        path
        for path in sorted(public.rglob("*"))
        if path.is_file() and path.suffix.lower() in config.VIDEO_EXTS
    ]
    return videos[:limit] if limit else videos


def video_report(root: Path) -> dict[str, Any]:
    videos = video_candidates(root)
    items: list[dict[str, Any]] = []
    for path in videos:
        meta = probe_video(path)
        size = path.stat().st_size
        items.append(
            {
                "path": path.relative_to(root).as_posix(),
                "bytes": size,
                "size_human": human_size(size),
                "container": meta.get("container"),
                "width": meta.get("width"),
                "height": meta.get("height"),
                "duration_s": meta.get("duration_s"),
                "frame_rate": meta.get("frame_rate"),
                "corrupt": meta.get("corrupt"),
                "note": meta.get("note"),
            }
        )
    return {
        "ffmpeg_available": ffmpeg_path() is not None,
        "count": len(items),
        "items": items,
    }


def video_thumbnails(
    root: Path,
    apply: bool = False,
    limit: int | None = None,
    output_dir: str | None = None,
    at_seconds: float = 0.5,
    width: int = 640,
) -> dict[str, Any]:
    """Extract one poster frame per video with ffmpeg. Originals are untouched."""
    videos = video_candidates(root, limit)
    out_base = Path(output_dir) if output_dir else root / config.DEFAULT_OUTPUT_DIR / "video-thumbnails"
    if not out_base.is_absolute():
        out_base = root / out_base

    result: dict[str, Any] = {
        "mode": "apply" if apply else "dry-run",
        "ffmpeg_available": ffmpeg_path() is not None,
        "candidates": len(videos),
        "videos": [v.relative_to(root).as_posix() for v in videos],
        "output_dir": out_base.as_posix(),
        "results": [],
    }
    if not ffmpeg_path():
        result["status"] = "unavailable"
        result["reason"] = "ffmpeg is not in PATH. Thumbnail extraction was not run."
        return result
    if not apply:
        result["status"] = "planned"
        return result

    ffmpeg = ffmpeg_path()
    for video in videos:
        rel = video.relative_to(root).as_posix()
        target = out_base / video.parent.relative_to(root) / f"{video.stem}-poster.jpg"
        target.parent.mkdir(parents=True, exist_ok=True)
        command = [
            ffmpeg,
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-ss",
            str(at_seconds),
            "-i",
            str(video),
            "-frames:v",
            "1",
            "-vf",
            f"scale={width}:-2",
            str(target),
        ]
        try:
            completed = subprocess.run(command, capture_output=True, text=True, timeout=120)
        except Exception as exc:
            result["results"].append({"source": rel, "error": str(exc)})
            continue
        if completed.returncode != 0:
            result["results"].append(
                {"source": rel, "error": completed.stderr.strip()[:500] or "ffmpeg failed"}
            )
        else:
            result["results"].append(
                {
                    "source": rel,
                    "thumbnail": target.relative_to(root).as_posix(),
                    "bytes": target.stat().st_size,
                }
            )
    result["status"] = "done"
    return result
