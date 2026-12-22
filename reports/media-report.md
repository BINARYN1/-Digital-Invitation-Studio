# Media Factory Report

Generated: 2026-12-22T20:05:41+00:00
Tool: `python tools/media.py report`

This report is produced from real files in the repository. It does not guess media facts.

## Inventory

- Total files: **41**
- Total size: **64.0 MB** (67076299 bytes)
- Corrupt files: **0**
- Duplicate groups: **0**

| Category | Count | Size |
|---|---:|---:|
| audio | 6 | 31.7 MB |
| icon | 4 | 22.8 KB |
| image | 21 | 2.3 MB |
| video | 10 | 30.0 MB |

### Format distribution

| Format | Files |
|---|---:|
| jpeg | 21 |
| mp4 | 9 |
| mp3 | 6 |
| png | 4 |
| webm | 1 |

## Largest files

| File | Size |
|---|---:|
| public/media/intro-desktop.mp4 | 11.4 MB |
| public/audio/uzbek-heritage.mp3 | 8.1 MB |
| public/media/intro-mobile.mp4 | 7.4 MB |
| public/audio/wind-leaves.mp3 | 6.2 MB |
| public/audio/old-letter.mp3 | 5.5 MB |
| public/audio/wedding-orchestra.mp3 | 4.5 MB |
| public/audio/wedding-harp.mp3 | 4.3 MB |
| public/audio/a-new-life.mp3 | 3.0 MB |
| public/media/intro-desktop.webm | 3.0 MB |
| public/media/phones/phone1.mp4 | 1.9 MB |
| public/media/phones/phone2.mp4 | 1.7 MB |
| public/media/phones/phone5.mp4 | 1.5 MB |
| public/media/phones/phone6.mp4 | 1.0 MB |
| public/media/phones/phone3.mp4 | 997.2 KB |
| public/media/phones/phone4.mp4 | 686.8 KB |

## Asset references

- Source files scanned: **243**
- Unique asset references: **38**
- Broken references: **0**
- Unreferenced public media files: **3**

### Unreferenced public media

- `/images/cinematic/scene-florals.jpg`
- `/images/cinematic/scene-venue.jpg`
- `/images/table.jpg`

## Template asset matching

- Status: **pass**
- Templates listed: **211** (unique ids: 211)
- Video templates: **26**; image-based templates: **185**
- Video assets: **8**
- Valid templates: **211**; templates with issues: **0**
- Missing video/poster files: **0**
- Missing template image references: **0**

## Video inventory

- Video files: **10**
- ffmpeg available: **no**

| File | Size | Dimensions | Duration (s) | Container |
|---|---:|---|---:|---|
| public/media/intro-desktop.mp4 | 11.4 MB | 1280x720 | 7.93 | mp4 |
| public/media/intro-desktop.webm | 3.0 MB | not parsed | not parsed | webm |
| public/media/intro-mobile.mp4 | 7.4 MB | 720x1280 | 7.93 | mp4 |
| public/media/phones/phone1.mp4 | 1.9 MB | 720x1280 | 8.08 | mp4 |
| public/media/phones/phone2.mp4 | 1.7 MB | 720x1280 | 14.97 | mp4 |
| public/media/phones/phone3.mp4 | 997.2 KB | 576x1024 | 17.58 | mp4 |
| public/media/phones/phone4.mp4 | 686.8 KB | 720x1280 | 8.0 | mp4 |
| public/media/phones/phone5.mp4 | 1.5 MB | 728x1404 | 5.21 | mp4 |
| public/media/phones/phone6.mp4 | 1.0 MB | 740x1360 | 26.5 | mp4 |
| public/media/phones/phone7.mp4 | 453.9 KB | 720x1280 | 8.06 | mp4 |

## Quality findings

Total findings: **9** (blocking: 0)

| Severity | Count |
|---|---:|
| critical | 0 |
| high | 0 |
| medium | 1 |
| low | 5 |
| info | 3 |

| ID | Severity | Category | Subject | Message | Suggested correction |
|---|---|---|---|---|---|
| MF-004 | medium | size | `public/media/intro-desktop.mp4` | Video is 11.4 MB (review threshold 8.0 MB). | Check whether a smaller rendition is suitable for mobile. Keep the original. |
| MF-001 | low | size | `public/audio/old-letter.mp3` | Audio is 5.5 MB (review threshold 5.0 MB). | Review bitrate and duration. Keep the original recording. |
| MF-002 | low | size | `public/audio/uzbek-heritage.mp3` | Audio is 8.1 MB (review threshold 5.0 MB). | Review bitrate and duration. Keep the original recording. |
| MF-003 | low | size | `public/audio/wind-leaves.mp3` | Audio is 6.2 MB (review threshold 5.0 MB). | Review bitrate and duration. Keep the original recording. |
| MF-005 | low | resolution | `public/posters/floral-birds.jpg` | Poster is 720px wide but its source video is 728px wide. | Generate the poster from the source video at the source width or higher. |
| MF-006 | low | resolution | `public/posters/pink-oval.jpg` | Poster is 720px wide but its source video is 740px wide. | Generate the poster from the source video at the source width or higher. |
| MF-007 | info | unused-asset | `/images/cinematic/scene-florals.jpg` | Public media file is not referenced by scanned source files. | Confirm whether it is used dynamically before removing anything. |
| MF-008 | info | unused-asset | `/images/cinematic/scene-venue.jpg` | Public media file is not referenced by scanned source files. | Confirm whether it is used dynamically before removing anything. |
| MF-009 | info | unused-asset | `/images/table.jpg` | Public media file is not referenced by scanned source files. | Confirm whether it is used dynamically before removing anything. |

## Scope notes

- Automatic findings only. Subjective visual quality needs human review.
- Video frame rate is not parsed by the stdlib MP4 reader.
- WebM (EBML) dimensions and duration are not parsed without ffprobe.
- Image optimization and thumbnails need Pillow in `.venv-media`.
- Video thumbnail extraction needs ffmpeg in PATH.
