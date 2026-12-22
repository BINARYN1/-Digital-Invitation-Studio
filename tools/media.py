#!/usr/bin/env python3
"""Python media factory CLI for Digital Invitation Studio.

Run from the repository root:
  python tools/media.py inventory
  python tools/media.py report
  python tools/media.py optimize-images --apply

Use the local virtual environment for Pillow features:
  .venv-media/Scripts/python.exe tools/media.py optimize-images --apply
  .venv-media/bin/python tools/media.py optimize-images --apply
"""
from __future__ import annotations

import sys
from pathlib import Path

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from media_factory.cli import main  # noqa: E402

if __name__ == "__main__":
    raise SystemExit(main())
