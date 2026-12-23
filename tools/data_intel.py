#!/usr/bin/env python3
"""Python data intelligence CLI for Digital Invitation Studio.

Run from the repository root:
  python tools/data_intel.py availability
  python tools/data_intel.py catalog
  python tools/data_intel.py recommend --category nikoh --limit 5
  python tools/data_intel.py report

Refresh the template catalog export after catalog changes:
  bun tools/export_template_catalog.mjs
"""
from __future__ import annotations

import sys
from pathlib import Path

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from data_intel.cli import main  # noqa: E402

if __name__ == "__main__":
    raise SystemExit(main())
