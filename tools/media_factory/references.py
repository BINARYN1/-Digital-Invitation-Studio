"""Find asset references in source files, broken paths, and unused public files."""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from . import config

# Matches '/images/x.jpg', '/posters/x.jpg', '/media/x.mp4', '/audio/x.mp3',
# '/icons/x.png' inside quotes or url(...) in source files.
ASSET_REF_RE = re.compile(
    r"""['"(](/(?:images|posters|media|audio|icons)/[A-Za-z0-9_\-./]+\.[A-Za-z0-9]{2,5})['")]"""
)


def source_files(root: Path) -> list[Path]:
    files: list[Path] = []
    src = root / "src"
    if src.exists():
        for path in sorted(src.rglob("*")):
            if not path.is_file():
                continue
            if path.suffix.lower() not in config.REFERENCE_SOURCE_EXTS:
                continue
            if any(part in config.IGNORED_SCAN_DIRS for part in path.parts):
                continue
            files.append(path)
    for extra in ("index.html", "public/manifest.webmanifest", "public/offline.html"):
        extra_path = root / extra
        if extra_path.exists():
            files.append(extra_path)
    return files


def scan_references(root: Path) -> dict[str, Any]:
    refs: dict[str, list[str]] = {}
    files = source_files(root)
    for path in files:
        try:
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        rel = path.relative_to(root).as_posix()
        for ref in ASSET_REF_RE.findall(text):
            bucket = refs.setdefault(ref, [])
            if rel not in bucket:
                bucket.append(rel)

    public = root / "public"
    broken: list[dict[str, Any]] = []
    for ref, sources in sorted(refs.items()):
        if not (public / ref.lstrip("/")).exists():
            broken.append({"reference": ref, "sources": sorted(sources)})

    public_assets: list[str] = []
    if public.exists():
        for path in sorted(public.rglob("*")):
            if path.is_file() and path.suffix.lower() in config.MEDIA_EXTS:
                public_assets.append("/" + path.relative_to(public).as_posix())

    unused = sorted(asset for asset in public_assets if asset not in refs)
    return {
        "references": {ref: sorted(srcs) for ref, srcs in sorted(refs.items())},
        "total_unique_references": len(refs),
        "broken": broken,
        "public_assets": public_assets,
        "unused_public_assets": unused,
        "sources_scanned": len(files),
    }
