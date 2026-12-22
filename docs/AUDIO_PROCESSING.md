# Audio Processing — Digital Invitation Studio Media Factory

Date: 2026-12-22
Scope: audio metadata extraction and validation that was implemented and run. No audio conversion was run.

## 1. What was built

`tools/media_factory/formats.py` reads audio metadata with the standard library:

- MP3: ID3v2 header and text frames (`title`, `artist`, `album` when present), first MPEG frame header for bitrate, sample rate, channels, and estimated duration from the audio byte length
- WAV: exact duration, sample rate, channels, bitrate via the `wave` module
- M4A: ISO-BMFF container check, duration from `mvhd` when present
- OGG and AAC: container recognition only
- empty files, unknown data and files over 64 MB are reported and not loaded fully into memory

The `audio-check` command lists every audio file with the values above and returns exit code 1 if any file is corrupt.

## 2. Command

```
python tools/media.py audio-check
python tools/media.py audio-check --json
```

## 3. Real result

`public/audio/` contains 6 MP3 files. All 6 were readable (0 corrupt):

| File | Size | Duration | Bitrate | Sample rate | Channels |
|---|---:|---:|---:|---:|---:|
| `public/audio/a-new-life.mp3` | 3.0 MB | 99.45 s | 256 kbps | 44100 Hz | 2 |
| `public/audio/old-letter.mp3` | 5.5 MB | 360.73 s | 128 kbps | 44100 Hz | 2 |
| `public/audio/uzbek-heritage.mp3` | 8.1 MB | 1064.46 s | 64 kbps | 44100 Hz | 2 |
| `public/audio/wedding-harp.mp3` | 4.3 MB | 140.9 s | 256 kbps | 44100 Hz | 2 |
| `public/audio/wedding-orchestra.mp3` | 4.5 MB | 145.84 s | 256 kbps | 44100 Hz | 2 |
| `public/audio/wind-leaves.mp3` | 6.2 MB | 204.75 s | 256 kbps | 44100 Hz | 2 |

Total audio: 31.7 MB, which is about half of all media bytes in `public/`.

### Notes from the real data

- `uzbek-heritage.mp3` is 17.7 minutes long at 64 kbps (8.1 MB). Its duration makes it the largest audio file even at the lowest bitrate.
- Three files are above the 5.0 MB review threshold (low severity): `old-letter.mp3`, `uzbek-heritage.mp3`, `wind-leaves.mp3`.
- `old-letter.mp3` is 360 s at 128 kbps; the other 256 kbps tracks are 99–205 s.

## 4. What was not done

- No conversion, re-encoding or normalization was run (ffmpeg is not in PATH).
- No preview clip was generated.
- Original audio files were not modified, moved or removed.
- No loudness or audio quality measurement was done.
- No license record was checked in this phase. `docs/ASSET-COMPLIANCE-REPORT.md` states that no audio license record exists in the inspected files. Confirm rights before publishing or reusing any track.

## 5. Rights rule

Do not add copyrighted music without permission. Keep source and license information with each track. The media factory does not grant rights and does not verify licensing.

## 6. Next safe step

Decide with the product owner whether the longer tracks need shorter previews or lower bitrates. Any change should produce new files and keep the originals until the new files are approved.
