# Image Optimization — Digital Invitation Studio Media Factory

Date: 2026-12-22
Scope: Pillow-based image conversion and thumbnail generation that was implemented and tested.

## 1. What was built

`tools/media_factory/optimize.py` provides:

- WebP conversion with configurable quality (default 82)
- optional downscale by maximum width (default 2048 px, downscale only)
- aspect ratio preserved on resize
- transparency preserved by converting to RGBA before WebP save
- thumbnails at a fixed width (default 400 px), aspect ratio preserved
- per-file size comparison and visual difference measurement
- source hash check before and after conversion

Originals are never overwritten. Output goes to a separate folder, by default:

```
reports/media-factory/optimized/
reports/media-factory/thumbnails/
```

Both are gitignored.

## 2. Environment

Pillow 13.0.0 is installed in the local virtual environment `.venv-media` (gitignored):

```
python -m venv .venv-media
.venv-media/Scripts/python.exe -m pip install -r tools/requirements-media.txt
```

On Unix-like systems use `.venv-media/bin/python`.

The rest of the factory works without Pillow. Only conversion and thumbnails need it.

## 3. Commands

Dry run (default, writes nothing):

```
python tools/media.py optimize-images
python tools/media.py optimize-images --only public/images/couple.jpg
python tools/media.py thumbnails
```

Apply (writes new WebP files, never overwrites sources):

```
.venv-media/Scripts/python.exe tools/media.py optimize-images --apply
.venv-media/Scripts/python.exe tools/media.py optimize-images --apply --limit 6 --max-width 2048 --quality 82
.venv-media/Scripts/python.exe tools/media.py thumbnails --apply
```

Flags:

- `--apply` — write files to the output folder
- `--only <repo-relative path>` — limit to one file (repeatable)
- `--limit N` — process at most N files
- `--output DIR` — change the output folder (must stay inside the repo for reporting)
- `--quality 1-100` — WebP quality
- `--max-width N` — downscale wider images only
- `--json` — machine-readable result

## 4. Quality comparison

For each converted image the tool records:

- original and output size in bytes and percent
- output dimensions
- `mean_abs_diff_0_255` — mean absolute pixel difference on RGB between the resized source and the saved WebP
- `diff_pct_of_255` — the same value as a percent of 255

This is a measured compression difference, not a visual quality score. A low number means the copy is close to the resized source.

## 5. Real trial result

The following run was done on six real project images and wrote only to the gitignored `reports/media-factory/optimized/` folder:

| Source | Before | After (WebP) | Smaller | Mean diff / 255 |
|---|---:|---:|---:|---:|
| `public/images/cinematic/scene-couple.jpg` | 175.5 KB | 155.1 KB | 11.6% | 2.36 |
| `public/images/cinematic/scene-florals.jpg` | 97.7 KB | 67.0 KB | 31.4% | 1.65 |
| `public/images/cinematic/scene-venue.jpg` | 136.6 KB | 106.3 KB | 22.2% | 2.01 |
| `public/images/couple.jpg` | 162.3 KB | 135.6 KB | 16.5% | 2.35 |
| `public/images/florals.jpg` | 85.0 KB | 60.3 KB | 29.1% | 1.46 |
| `public/images/og-default.jpg` | 76.8 KB | 42.3 KB | 44.9% | 1.44 |
| **Total (6 files)** | **733.9 KB** | **566.6 KB** | **22.8%** | — |

`source_unchanged=True` for all six files.

A thumbnail trial on four images produced 400px-wide WebP thumbnails:

- `scene-couple` → 400x216, 23.4 KB
- `scene-florals` → 400x216, 12.3 KB
- `scene-venue` → 400x216, 19.1 KB
- `couple` → 400x538, 36.2 KB

These outputs were not added to `public/` and no React code was changed to use them.

## 6. Current image inventory

`python tools/media.py inventory` reports 21 images (2.3 MB) and 4 icons (22.8 KB) in `public/`. The largest image is `public/images/vintage-tv-room.jpg` at 233.2 KB. No image is above the 1.0 MB review threshold.

All 21 images are JPEG; no WebP or AVIF exists in `public/` today.

## 7. Not done

- AVIF output — not implemented and not tested
- automatic replacement of `public/` files — not done, by design
- React `srcset` / `<picture>` changes — not done; the factory only prepares copies
- GIF animation handling — animated GIFs are not processed specially
- approximate visual review — the diff value is not a substitute for looking at the result

## 8. Next safe step

Review the WebP copies, then update components to use them with a fallback and correct `width`/`height`. Replace originals only after reference checks and visual review.
