# Recordings in this folder

Every file here is a real recording with a licence that allows commercial use on
a website. The player uses a file when the track in `src/lib/music.ts` has a
`src` field; otherwise it plays the synthesised version.

| File | Title | Artist | Licence | Source |
| --- | --- | --- | --- | --- |
| `wedding-harp.mp3` | Wedding Harp | Francisco Alvear | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| `wedding-orchestra.mp3` | Wedding 01 | Francisco Alvear | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| `uzbek-heritage.mp3` | Uzbek music | Teddyboum123 | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Uzbek_music.ogg) |
| `a-new-life.mp3` | A New Life | Eugenio Mininni | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/cinematic/) |
| `old-letter.mp3` | Old Letter | Michael Ramir C. | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/love/) |
| `wind-leaves.mp3` | Wind Leaves | Eugenio Mininni | Mixkit Stock Music Free License | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |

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
5. Add `src`, `artist`, `sourceUrl`, `licence` and `licenceUrl` to the track in
   `src/lib/music.ts`.
6. Listen to it in `/musiqa` and mark the verdict. Do not mark a track approved
   without hearing it.

## Do not

- Do not download from ordinary YouTube videos.
- Do not re-host a file whose licence only allows streaming on the source site.
- Do not add a file without a credit line when the licence asks for one.
