# Media Factory Report — Digital Invitation Studio

Date: 2026-12-22
Scope: what was built, what actually ran, the real results, and what remains unverified.

## 1. What was built

| Area | Files |
|---|---|
| CLI entry | `tools/media.py` |
| Core package | `tools/media_factory/` — config, formats, inventory, references, templates, quality, optimize, video, report, cli |
| Tests | `tools/media_factory/tests/test_media_factory.py` |
| Dependency pin | `tools/requirements-media.txt` (Pillow 13.0.0) |
| Generated reports | `reports/media-inventory.json`, `reports/template-asset-validation.json`, `reports/media-report.json`, `reports/media-report.md`, `reports/template-asset-validation.md` |
| Docs | `docs/MEDIA_FACTORY_ARCHITECTURE.md`, `docs/ASSET_NAMING_GUIDE.md`, `docs/IMAGE_OPTIMIZATION.md`, `docs/VIDEO_PROCESSING.md`, `docs/AUDIO_PROCESSING.md`, `docs/MEDIA_STORAGE_STRATEGY.md`, `docs/MEDIA_FACTORY_REPORT.md` |

No existing media file was renamed, replaced or deleted. No React component was changed.

## 2. Environment facts

| Item | Result |
|---|---|
| Python | 3.12.10 available as `python` (not `python3` in Git Bash) |
| pip | 25.0.1 available via `python -m pip` |
| venv | created at `.venv-media` (gitignored) |
| Pillow | 13.0.0 installed in `.venv-media` |
| ffmpeg / ffprobe | not in PATH |
| ImageMagick | not in PATH |
| OpenCV / MoviePy / Mutagen | not installed and not needed for the current checks |

## 3. Checks that ran

### 3.1 Unit tests

```
.venv-media/Scripts/python.exe -m unittest discover -s tools/media_factory/tests -v
```

- 27 tests run, 27 passed, 0 failed (about 1.5 s)

```
python -m unittest discover -s tools/media_factory/tests -v
```

- 27 tests run, 24 passed, 3 skipped (Pillow-only tests), 0 failed

### 3.2 Media inventory

```
python tools/media.py inventory
```

- 41 media files, 64.0 MB
- audio: 6 files, 31.7 MB
- video: 10 files, 30.0 MB
- image: 21 files, 2.3 MB
- icon: 4 files, 22.8 KB
- duplicate groups: 0
- corrupt files: 0

Format distribution: jpeg 21, mp4 9, mp3 6, png 4, webm 1.

### 3.3 References

- source files scanned: 243
- unique asset references: 38
- broken references: 0
- unreferenced public media files: 3
  - `/images/cinematic/scene-florals.jpg`
  - `/images/cinematic/scene-venue.jpg`
  - `/images/table.jpg`

### 3.4 Template asset matching

```
python tools/media.py validate-templates
```

- status: pass
- templates: 211 (unique ids: 211), categories: 11
- video assets: 8; video templates: 26; image-based templates: 185
- valid templates: 211; invalid templates: 0
- missing video/poster files: 0
- duplicate ids: 0
- unknown categories: 0
- unknown video template ids: 0
- unknown video asset ids: 0
- missing template image references: 0

### 3.5 Audio check

- 6 MP3 files, 0 corrupt
- durations: 99.45 s, 360.73 s, 1064.46 s, 140.9 s, 145.84 s, 204.75 s
- bitrates: 256, 128, 64, 256, 256, 256 kbps

### 3.6 Video metadata

- 9 MP4 files parsed for dimensions and duration
- 1 WebM file recognized but dimensions/duration not parsed
- ffmpeg unavailable: no poster frames, compression or transcoding were run

### 3.7 Image optimization trial (real files, separate output)

- 6 images converted to WebP: 733.9 KB → 566.6 KB (22.8% smaller)
- mean pixel difference 1.44–2.36 out of 255
- all 6 sources unchanged
- output is in gitignored `reports/media-factory/optimized/`
- thumbnails trial on 4 images produced 400px-wide WebP files (12.3–36.2 KB)

### 3.8 Report generation

```
python tools/media.py report
```

- writes the JSON and Markdown reports in `reports/`
- exit code 0 (0 blocking findings)

## 4. Quality findings (automatic)

Total: 9 findings — 0 critical, 0 high, 1 medium, 5 low, 3 info.

| Severity | Finding |
|---|---|
| medium | `public/media/intro-desktop.mp4` is 11.4 MB (threshold 8.0 MB) |
| low | `public/audio/old-letter.mp3` is 5.5 MB (threshold 5.0 MB) |
| low | `public/audio/uzbek-heritage.mp3` is 8.1 MB (threshold 5.0 MB) |
| low | `public/audio/wind-leaves.mp3` is 6.2 MB (threshold 5.0 MB) |
| low | `public/posters/floral-birds.jpg` is 720 px wide, source video is 728 px wide |
| low | `public/posters/pink-oval.jpg` is 720 px wide, source video is 740 px wide |
| info | `/images/cinematic/scene-florals.jpg` is unreferenced by scanned source |
| info | `/images/cinematic/scene-venue.jpg` is unreferenced by scanned source |
| info | `/images/table.jpg` is unreferenced by scanned source |

No critical or high finding exists. Severity is based on real thresholds; subjective visual judgments are not part of this check.

## 5. What was not run or not verified

- AVIF conversion (not implemented or tested)
- video compression, transcoding or poster extraction (ffmpeg absent)
- audio conversion or normalization (ffmpeg absent)
- video frame rate (not parsed)
- WebM dimensions and duration (EBML not parsed)
- real device or mobile-network media loading
- Supabase Storage live behavior or RLS
- browser visual review of the WebP copies
- automatic React/CSS adoption of optimized images
- license verification of any media file

## 6. Practical next steps

1. Review the WebP copies visually, then add them with fallbacks in the frontend where they help.
2. Decide whether the 11.4 MB desktop intro needs a smaller rendition; test with measurements first.
3. Review the three large audio tracks; keep originals until replacements are approved.
4. Confirm whether the three unreferenced images are used dynamically before any removal.
5. If ffmpeg is installed later, run `python tools/media.py video-thumbnails` and review the output before using any poster.
