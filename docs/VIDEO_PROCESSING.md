# Video Processing — Digital Invitation Studio Media Factory

Date: 2026-12-22
Scope: video metadata that was read with the stdlib parser, and video work that could not run because ffmpeg is absent.

## 1. What was built

- `tools/media_factory/formats.py` — a small ISO-BMFF (MP4) box reader that reads:
  - `mvhd` for duration and timescale
  - `tkhd` in each track for width and height (largest video track wins)
- `tools/media_factory/video.py` — video inventory, ffmpeg detection, poster extraction command
- `tools/media.py video-report` — prints video facts as JSON

No video file was changed, compressed, re-encoded or trimmed in this phase.

## 2. ffmpeg status

ffmpeg and ffprobe are **not in PATH** on this machine. Therefore:

- no video compression was run
- no mobile rendition was created
- no poster frame was extracted
- no frame rate was measured

`python tools/media.py video-thumbnails` returns exit code 3 and prints:

```
Video thumbnails (dry-run)
  Candidates: 10
  NOT RUN: ffmpeg is not in PATH. Thumbnail extraction was not run.
```

When ffmpeg is installed, `video-thumbnails --apply` would extract one frame per video with `ffmpeg -ss <at> -i <video> -frames:v 1 -vf scale=<width>:-2 <out>` into `reports/media-factory/video-thumbnails/`. This code path is not verified without ffmpeg.

## 3. Video metadata that was read

Done with the stdlib MP4 parser (no ffmpeg):

| File | Size | Dimensions | Duration |
|---|---:|---|---:|
| `public/media/intro-desktop.mp4` | 11.4 MB | 1280x720 | 7.93 s |
| `public/media/intro-desktop.webm` | 3.0 MB | not parsed | not parsed |
| `public/media/intro-mobile.mp4` | 7.4 MB | 720x1280 | 7.93 s |
| `public/media/phones/phone1.mp4` | 1.9 MB | 720x1280 | 8.08 s |
| `public/media/phones/phone2.mp4` | 1.7 MB | 720x1280 | 14.97 s |
| `public/media/phones/phone3.mp4` | 997.2 KB | 576x1024 | 17.58 s |
| `public/media/phones/phone4.mp4` | 686.8 KB | 720x1280 | 8.0 s |
| `public/media/phones/phone5.mp4` | 1.5 MB | 728x1404 | 5.21 s |
| `public/media/phones/phone6.mp4` | 1.0 MB | 740x1360 | 26.5 s |
| `public/media/phones/phone7.mp4` | 453.9 KB | 720x1280 | 8.06 s |

Total video: 10 files, 30.0 MB.

### Limits of the stdlib parser

- WebM (EBML) is recognized by magic bytes but its dimensions and duration are not parsed
- frame rate is not parsed for any format
- rotation metadata is not applied to `tkhd` dimensions
- fragmented MP4 files may show no duration if `mvhd` duration is 0

## 4. Findings from video data

- `public/media/intro-desktop.mp4` is 11.4 MB, above the 8.0 MB review threshold (medium). The desktop film loads as the homepage/cover media; it is the largest single asset in `public/`.
- Phone films use several widths: 720, 728, 740 and 576 px. This is real source variation, not an error.
- The poster width check compares each poster with its paired video width. Two posters are narrower than their source video:
  - `public/posters/floral-birds.jpg` is 720 px wide, source `phone5.mp4` is 728 px wide
  - `public/posters/pink-oval.jpg` is 720 px wide, source `phone6.mp4` is 740 px wide
  These are low-severity width gaps of 8 px and 20 px.

## 5. Template mapping (read from `src/lib/video-mapping.ts`)

- 8 video assets: `swanGarden`, `starryNight`, `ivoryBotanical`, `blushEnvelope`, `floralBirds`, `pinkOval`, `ivoryArch`, `gardenPath`
- 26 template rows mapped to video assets
- 185 templates are image-based
- All 8 video asset source and poster files exist under `public/` (0 missing)

## 6. What is not done

- no compression or transcoding
- no audio removal (audio is never removed by this tool)
- no automatic overwrite of original videos
- no real mobile-network playback measurement
- no real device video test

## 7. If ffmpeg is added later

1. Install ffmpeg and confirm `ffmpeg -version` works.
2. Run `python tools/media.py video-thumbnails` (dry run).
3. Run `--apply` to write posters into `reports/media-factory/video-thumbnails/`.
4. Review posters before they replace anything in `public/posters/`.
5. For compression, write a separate command with explicit input, output and settings. Keep the original.
6. Never remove audio unless the owner explicitly asks.
