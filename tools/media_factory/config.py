"""Shared configuration for the media factory."""
from __future__ import annotations

from pathlib import Path


# Repository root: tools/media_factory/config.py -> parents[2]
def repo_root() -> Path:
    return Path(__file__).resolve().parents[2]


REPORTS_DIR = "reports"
DEFAULT_OUTPUT_DIR = "reports/media-factory"

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".bmp", ".tiff"}
VIDEO_EXTS = {".mp4", ".webm", ".mov", ".m4v"}
AUDIO_EXTS = {".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac"}
FONT_EXTS = {".woff", ".woff2", ".ttf", ".otf"}
VECTOR_EXTS = {".svg"}
MEDIA_EXTS = IMAGE_EXTS | VIDEO_EXTS | AUDIO_EXTS | FONT_EXTS | VECTOR_EXTS

ASSET_ROOTS = ("/images/", "/posters/", "/media/", "/audio/", "/icons/")

# Quality thresholds in bytes. These are review triggers, not hard errors.
LARGE_IMAGE_BYTES = 1 * 1024 * 1024
LARGE_VIDEO_BYTES = 8 * 1024 * 1024
LARGE_AUDIO_BYTES = 5 * 1024 * 1024

# Minimum useful sizes for review. Icons are exempt.
MIN_IMAGE_EDGE = 320
# A poster is checked mainly against its paired source video width.
# This fallback applies only when no source video width is known.
MIN_POSTER_WIDTH = 720

# Source files scanned for asset string references.
REFERENCE_SOURCE_EXTS = {".ts", ".tsx", ".js", ".jsx", ".css", ".html", ".json"}
IGNORED_SCAN_DIRS = {"node_modules", "dist", ".git", ".venv-media", "backup", "docs", "reports"}

# Limits for image optimization output.
OPTIMIZE_QUALITY = 82
OPTIMIZE_MAX_WIDTH = 2048
THUMBNAIL_WIDTH = 400
