# Media Factory Architecture — Digital Invitation Studio

Date: 2026-12-22
Scope: the Python media factory in `tools/media.py` and `tools/media_factory/`.

This document describes the real implementation. It also states which parts were run and which were not.

## 1. Goal

The media factory keeps media work repeatable and safe:

- find every media file and read real metadata
- find broken references and unused public files
- match templates with their video and poster assets
- report quality risks with clear severity
- prepare WebP copies and thumbnails in a separate folder
- never overwrite source assets
- report only what actually ran

## 2. Package layout

```
tools/
  media.py                         CLI entry point
  requirements-media.txt           optional Pillow pin
  media_factory/
    __init__.py
    config.py                      thresholds, extensions, paths
    formats.py                     image / video / audio probing
    inventory.py                   searchable inventory, duplicates, inspect
    references.py                  asset references, broken, unused
    templates.py                   template <-> video asset matching
    quality.py                     automatic findings with severity
    optimize.py                    Pillow WebP conversion, thumbnails
    video.py                       ffmpeg availability, poster frames
    report.py                      JSON + Markdown reports
    cli.py                         commands, output, exit codes
    tests/
      test_media_factory.py        unittest suite
```

## 3. Dependencies

Core modules use the Python standard library only:

- `hashlib` for SHA-256 duplicate detection
- `struct`, `wave`, `json`, `re`, `argparse`, `unittest`
- a small ISO-BMFF (MP4) box reader for duration and dimensions
- an ID3v2 + MPEG frame-header reader for MP3 duration and bitrate

Optional dependency:

- Pillow 13.0.0 in `.venv-media` for WebP conversion and thumbnails

Not used in this phase:

- FFmpeg / ffprobe (not in PATH)
- OpenCV, MoviePy, Mutagen (not installed and not needed for the current checks)
- ImageMagick (not in PATH)

## 4. Data flow

```
public/  +  src/  +  src/lib/templates/  +  src/lib/video-mapping.ts
   |
   +--> inventory.build_inventory()     -> reports/media-inventory.json
   +--> references.scan_references()    -> broken + unused lists
   +--> templates.validate_templates()  -> reports/template-asset-validation.json
   +--> video.video_report()            -> video facts
   |
   +--> quality.check_quality()         -> findings with severity
   +--> report.build_report()           -> reports/media-report.json + .md
```

The optimizer and thumbnail commands read `public/` images and write only to a separate output folder.

## 5. Commands

```
python tools/media.py inventory
python tools/media.py inventory --search poster
python tools/media.py inspect public/posters/garden-path-desktop.jpg
python tools/media.py references
python tools/media.py quality
python tools/media.py validate-templates
python tools/media.py audio-check
python tools/media.py video-report
python tools/media.py optimize-images            # dry run
python tools/media.py optimize-images --apply    # needs Pillow
python tools/media.py thumbnails --apply         # needs Pillow
python tools/media.py video-thumbnails           # needs ffmpeg
python tools/media.py report
```

For Pillow features on Windows:

```
.venv-media/Scripts/python.exe tools/media.py optimize-images --apply
```

On Unix-like systems:

```
.venv-media/bin/python tools/media.py optimize-images --apply
```

## 6. Exit codes

| Code | Meaning |
|---|---|
| 0 | command completed, or check passed |
| 1 | check ran and found blocking issues (broken references, corrupt files, invalid templates) |
| 2 | usage error (argparse) |
| 3 | a required optional dependency is missing for the requested action |

`video-thumbnails` returns 3 when ffmpeg is not in PATH. `optimize-images --apply` and `thumbnails --apply` return 3 when Pillow is not installed.

## 7. Safety rules

- dry run is the default for every command that could write files
- WebP copies and thumbnails go to `reports/media-factory/` (gitignored)
- source images are never overwritten
- source hashes are checked before and after conversion (`source_unchanged`)
- no template data is changed by validation
- no file is deleted
- path arguments must stay inside the repository
- report output contains no secrets

## 8. Resource control

- media files larger than 64 MB are not loaded into memory; metadata is skipped with a note
- hashing uses 1 MB chunks
- image processing runs one file at a time (sequential)
- no browser, database or network process is started
- test suite runs in about 1.5 seconds

## 9. Reports

Written by `python tools/media.py report`:

- `reports/media-inventory.json` — every scanned media file with format, size, dimensions, hash, probe source
- `reports/template-asset-validation.json` — template and video asset checks
- `reports/media-report.json` — combined machine-readable report
- `reports/media-report.md` — human-readable summary
- `reports/template-asset-validation.md` — human-readable template check

## 10. Tests

```
python -m unittest discover -s tools/media_factory/tests -v
.venv-media/Scripts/python.exe -m unittest discover -s tools/media_factory/tests -v
```

Tests use temporary directories and never modify project assets. Pillow-only tests skip when Pillow is absent.

## 11. What is not implemented

- AVIF output is not implemented or tested
- no ffmpeg video compression, transcoding or poster extraction was run (ffmpeg is absent)
- no audio conversion or normalization
- no automatic renaming of existing files
- no automatic change to React components or CSS to use the WebP copies
- no Supabase Storage migration or upload changes
