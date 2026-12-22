"""Pillow-powered image optimization.

Rules:
  - originals are never overwritten
  - output goes to a separate directory (default reports/media-factory/)
  - dry run is the default for every CLI command
  - converted files are compared with the resized source for visible loss
"""
from __future__ import annotations

from pathlib import Path
from typing import Any, Callable

from . import config
from .formats import human_size, pillow_available, probe_image, sha256_file


def _pillow():
    try:
        from PIL import Image, ImageChops, ImageStat  # type: ignore

        return Image, ImageChops, ImageStat
    except Exception:
        return None


def _mean_abs_diff(a, b, ImageChops, ImageStat) -> float:
    diff = ImageChops.difference(a.convert("RGB"), b.convert("RGB"))
    stat = ImageStat.Stat(diff)
    return round(sum(stat.mean) / 3.0, 2)


def _display_path(root: Path, path: Path) -> str:
    try:
        return path.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        return path.as_posix()


def optimize_image(src: Path, dest_dir: Path, quality: int = 82, max_width: int | None = 2048) -> dict[str, Any]:
    """Convert one raster image to WebP in dest_dir. Returns a result record."""
    mods = _pillow()
    if mods is None:
        raise RuntimeError("Pillow is not installed in this Python environment.")
    Image, ImageChops, ImageStat = mods

    out = dest_dir / (src.stem + ".webp")
    out.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im.load()
        original_size = im.size
        has_alpha = im.mode in ("RGBA", "LA", "PA") or (
            im.mode == "P" and "transparency" in im.info
        )
        work = im.convert("RGBA") if has_alpha else im.convert("RGB")
        if max_width and work.width > max_width:
            new_height = max(1, round(work.height * max_width / work.width))
            work = work.resize((max_width, new_height), Image.Resampling.LANCZOS)
        work.save(out, "WEBP", quality=quality, method=4)
        with Image.open(out) as opt:
            opt.load()
            diff = _mean_abs_diff(work, opt, ImageChops, ImageStat)

    before = src.stat().st_size
    after = out.stat().st_size
    saving = round((1 - after / before) * 100, 1) if before else 0.0
    return {
        "source": src.as_posix(),
        "output": out.as_posix(),
        "original_size": original_size,
        "output_size": (work.width, work.height),
        "original_bytes": before,
        "output_bytes": after,
        "original_human": human_size(before),
        "output_human": human_size(after),
        "saving_pct": saving,
        "mean_abs_diff_0_255": diff,
        "diff_pct_of_255": round(diff / 255 * 100, 2),
        "quality": quality,
    }


def _image_candidates(root: Path, only: list[str] | None = None) -> list[Path]:
    public = root / "public"
    if not public.exists():
        return []
    candidates: list[Path] = []
    allowed = {".jpg", ".jpeg", ".png", ".webp"}
    if only:
        for rel in only:
            path = (root / rel).resolve()
            try:
                path.relative_to(root.resolve())
            except ValueError as exc:
                raise ValueError("--only paths must stay inside the repository.") from exc
            if path.is_file() and path.suffix.lower() in allowed:
                candidates.append(path)
        return sorted(dict.fromkeys(candidates))
    for path in sorted(public.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in allowed:
            continue
        rel = path.relative_to(root)
        if "icons" in [p.lower() for p in rel.parts]:
            continue
        candidates.append(path)
    return candidates


def optimize_images(
    root: Path,
    apply: bool = False,
    only: list[str] | None = None,
    limit: int | None = None,
    output_dir: str | None = None,
    quality: int = config.OPTIMIZE_QUALITY,
    max_width: int | None = config.OPTIMIZE_MAX_WIDTH,
    progress: Callable[[str], None] | None = None,
) -> dict[str, Any]:
    """Plan or apply WebP conversion. Sources are never modified."""
    candidates = _image_candidates(root, only)
    if limit:
        candidates = candidates[:limit]
    out_base = Path(output_dir) if output_dir else root / config.DEFAULT_OUTPUT_DIR / "optimized"
    if not out_base.is_absolute():
        out_base = root / out_base

    result: dict[str, Any] = {
        "mode": "apply" if apply else "dry-run",
        "pillow_available": pillow_available(),
        "candidates": len(candidates),
        "output_dir": out_base.as_posix(),
        "results": [],
        "totals": {"original_bytes": 0, "output_bytes": 0},
        "note": "Source files are never overwritten. Output is written to a separate directory.",
    }
    if apply and not pillow_available():
        result["status"] = "unavailable"
        result["reason"] = "Pillow is not installed in this Python environment."
        return result

    for src in candidates:
        rel = src.relative_to(root).as_posix()
        if not apply:
            meta = probe_image(src)
            result["results"].append(
                {
                    "source": rel,
                    "bytes": src.stat().st_size,
                    "size_human": human_size(src.stat().st_size),
                    "width": meta.get("width"),
                    "height": meta.get("height"),
                    "format": meta.get("format"),
                    "planned_output": rel.replace("public/", "", 1).rsplit(".", 1)[0] + ".webp",
                }
            )
            continue
        try:
            hash_before = sha256_file(src)
            target_dir = out_base / src.parent.relative_to(root)
            record = optimize_image(src, target_dir, quality=quality, max_width=max_width)
            record["source"] = rel
            record["source_sha256_before"] = hash_before
            record["source_unchanged"] = sha256_file(src) == hash_before
            record["output"] = _display_path(root, Path(record["output"]))
            result["results"].append(record)
            result["totals"]["original_bytes"] += record["original_bytes"]
            result["totals"]["output_bytes"] += record["output_bytes"]
            if progress:
                progress(
                    f"{rel} -> {record['output']} ({record['saving_pct']}% smaller, diff {record['mean_abs_diff_0_255']}/255)"
                )
        except Exception as exc:  # report, never abort the whole batch
            result["results"].append({"source": rel, "error": str(exc)})

    if apply:
        before = result["totals"]["original_bytes"]
        after = result["totals"]["output_bytes"]
        result["totals"]["saving_pct"] = round((1 - after / before) * 100, 1) if before else 0.0
        result["totals"]["original_human"] = human_size(before)
        result["totals"]["output_human"] = human_size(after)
        result["status"] = "done"
    return result


def generate_thumbnails(
    root: Path,
    apply: bool = False,
    size: int = config.THUMBNAIL_WIDTH,
    limit: int | None = None,
    output_dir: str | None = None,
) -> dict[str, Any]:
    """Create width-sized WebP thumbnails for raster images. Never overwrites sources."""
    candidates = _image_candidates(root)
    if limit:
        candidates = candidates[:limit]
    out_base = Path(output_dir) if output_dir else root / config.DEFAULT_OUTPUT_DIR / "thumbnails"
    if not out_base.is_absolute():
        out_base = root / out_base

    result: dict[str, Any] = {
        "mode": "apply" if apply else "dry-run",
        "pillow_available": pillow_available(),
        "target_width": size,
        "candidates": len(candidates),
        "output_dir": out_base.as_posix(),
        "results": [],
    }
    if apply and not pillow_available():
        result["status"] = "unavailable"
        result["reason"] = "Pillow is not installed in this Python environment."
        return result

    mods = _pillow()
    for src in candidates:
        rel = src.relative_to(root).as_posix()
        if not apply:
            result["results"].append({"source": rel})
            continue
        try:
            Image, _, _ = mods
            with Image.open(src) as im:
                im.load()
                has_alpha = im.mode in ("RGBA", "LA", "PA") or (
                    im.mode == "P" and "transparency" in im.info
                )
                work = im.convert("RGBA") if has_alpha else im.convert("RGB")
                width = min(size, work.width)
                height = max(1, round(work.height * width / work.width))
                work = work.resize((width, height), Image.Resampling.LANCZOS)
                target = out_base / src.parent.relative_to(root) / f"thumb-{src.stem}.webp"
                target.parent.mkdir(parents=True, exist_ok=True)
                work.save(target, "WEBP", quality=80, method=4)
                result["results"].append(
                    {
                        "source": rel,
                        "thumbnail": _display_path(root, target),
                        "width": width,
                        "height": height,
                        "bytes": target.stat().st_size,
                    }
                )
        except Exception as exc:
            result["results"].append({"source": rel, "error": str(exc)})
    if apply:
        result["status"] = "done"
    return result
