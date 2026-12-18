# Recordings in this folder

Every file here is a real recording with a licence that allows commercial use on
a website. The player uses a file when the track in `src/lib/music.ts` has a
`src` field; otherwise it plays the synthesised version.

| File | Title | Artist | Duration | Size | Bitrate | Licence | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `wedding-harp.mp3` | Wedding Harp | Francisco Alvear | 2:21 (140.8 s) | 4.51 MB | ~256 kbps | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| `wedding-orchestra.mp3` | Wedding 01 | Francisco Alvear | 2:26 (145.8 s) | 4.67 MB | ~256 kbps | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| `uzbek-heritage.mp3` | Uzbek music | Teddyboum123 | 6:23 (383.0 s) | 8.52 MB | ~178–192 kbps | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Uzbek_music.ogg) |
| `a-new-life.mp3` | A New Life | Eugenio Mininni | 1:39 (99.4 s) | 3.18 MB | ~256 kbps | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/cinematic/) |
| `old-letter.mp3` | Old Letter | Michael Ramir C. | 2:45 (165.0 s) | 5.77 MB | ~256 kbps | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/love/) |
| `wind-leaves.mp3` | Wind Leaves | Eugenio Mininni | 3:25 (204.7 s) | 6.55 MB | ~256 kbps | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |

Measured in Chrome (duration from the decoded file, size and bitrate from the
file itself). The durations in `src/lib/music.ts` are rounded to whole seconds
and come from these measurements.

**Known exceptions to the rules below:** `uzbek-heritage.mp3` (8.52 MB) and
`wind-leaves.mp3` (6.55 MB) are over the 6 MB limit, and four Mixkit files are
about 256 kbps instead of 128–192 kbps. They were not re-encoded in this pass;
re-encode them before release if the size or bandwidth matters.

## What the licences allow

**Mixkit Stock Music Free License** — commercial and non-commercial use, public
performance on any web platform, no attribution required. Not allowed: CDs,
DVDs, TV, radio, video games, remixing into a music-only track, Content ID
registration, or giving the file away as stock.
Full text: <https://mixkit.co/license/#musicFree>

**CC BY-SA 3.0** — commercial use and redistribution allowed with credit and
share-alike on the file. Credit line for `uzbek-heritage.mp3`:

> "Uzbek music" by Teddyboum123, CC BY-SA 3.0, via Wikimedia Commons.

## Rules for a new file

1. Check the licence yourself. It must allow commercial use on a public website
   and hosting the file on our server.
2. Keep the file under 6 MB and use MP3 at 128–192 kbps.
3. Normalise the loudness to about −16 LUFS so tracks do not jump in volume.
4. Add the file to the table above with artist, licence and source.
5. Add `src`, `artist`, `sourceUrl`, `licence`, `licenceUrl`, `durationSeconds`,
   `credit` and `rights` (kind, holder, commercial use, attribution, share-alike)
   to the track in `src/lib/music.ts`.
6. Listen to it in `/musiqa` and mark the verdict. Do not mark a track approved
   without hearing it.

## Do not

- Do not download from ordinary YouTube videos.
- Do not re-host a file whose licence only allows streaming on the source site.
- Do not add a file without a credit line when the licence asks for one.
