# Music library

## Status at a glance

| Bucket | Count | Meaning |
| --- | --- | --- |
| Discovered | 30 | Real tracks found on the internet, with artist, source and licence |
| Licence verified | 25 | I read the licence and it allows commercial web use |
| Integrated | 6 | Downloaded, served from `public/audio/`, wired into the player |
| Awaiting human listening | 30 | Nobody has judged the sound yet |
| Approved | 0 | — |
| Rejected | 0 | — |

I cannot hear audio. Nothing in this file says a track sounds good. The verdict
belongs to the listener, and it is recorded in `/musiqa`.

## Sources and what their licences allow

### Mixkit (Envato) — 21 tracks

- Licence: [Mixkit Stock Music Free License](https://mixkit.co/license/#musicFree)
- Commercial use: yes, named explicitly ("commercial and non-commercial projects").
- Web playback: yes — "publicly perform the Music Items on any web or social
  media platform".
- Hosting on our server: yes — the licence permits download, copy and distribute
  the item on a web platform. It forbids selling or giving the file away as
  stock, and forbids putting it in a music-only track. Serving it as background
  music inside an invitation is a use, not a resale.
- Attribution: not required (appreciated).
- Not allowed: CDs, DVDs, TV, radio, video games, remixing, Content ID
  registration.

### Wikimedia Commons — 1 track

- File: [Uzbek music.ogg](https://commons.wikimedia.org/wiki/File:Uzbek_music.ogg)
- Licence: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- Commercial use: yes. Hosting: yes, with credit and share-alike on the file.
- Attribution: required — "Teddyboum123, CC BY-SA 3.0, via Wikimedia Commons".

### Ohang.uz — 4 tracks, reference only

- Source: [ohang.uz](https://ohang.uz/en), a free archive of Uzbek traditional
  music made by Uzbektelecom with cultural experts.
- Licence: the project states the recordings are free for personal, creative and
  commercial use, with one restriction: no resale of unaltered recordings
  ([Euronews report](https://www.euronews.com/culture/2026/05/16/ok-computer-rare-folk-instruments-and-lost-melodies-find-a-digital-future),
  [gazeta.uz](https://www.gazeta.uz/oz/2026/07/04/ohang)).
- Hosting: **not possible today.** The file server returns `AccessDenied` for a
  direct request, so the tracks are listed as links only. They are the most
  authentic Uzbek material found and the first choice once the archive offers a
  download link or a written licence.

## Integrated recordings (6)

| Track id | Title | Artist | Category | File | Licence |
| --- | --- | --- | --- | --- | --- |
| `oqshom` | Wedding Harp | Francisco Alvear | Romantic wedding | `wedding-harp.mp3` | Mixkit Free |
| `zarafshon` | Wedding 01 | Francisco Alvear | Luxury celebration | `wedding-orchestra.mp3` | Mixkit Free |
| `navo` | Uzbek music | Teddyboum123 | Uzbek wedding | `uzbek-heritage.mp3` | CC BY-SA 3.0 |
| `nur` | A New Life | Eugenio Mininni | Cinematic love | `a-new-life.mp3` | Mixkit Free |
| `eski-radio` | Old Letter | Michael Ramir C. | Vintage romance | `old-letter.mp3` | Mixkit Free |
| `bog` | Wind Leaves | Eugenio Mininni | Garden romance | `wind-leaves.mp3` | Mixkit Free |

The other six track ids (`bahor`, `marosim`, `dutor`, `tantana`, `kechki-seans`,
`sokin-tong`) still play the synthesised version. The player shows which one is
which in `/musiqa`.

## Discovered candidates (24)

These stream from the source in `/musiqa`. They are not downloaded.

### Romantic wedding

| Title | Artist | Genre | Length | Source |
| --- | --- | --- | --- | --- |
| Romantic | Francisco Alvear | Film Score | 2:39 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Possible Dreams | Eugenio Mininni | Classical | 2:39 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Special Days | Ahjay Stelino | Classical | 2:02 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Forever in My Heart | Michael Ramir C. | Contemporary Folk | 2:29 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |

### Luxury celebration

| Title | Artist | Genre | Length | Source |
| --- | --- | --- | --- | --- |
| Wedding Music | Arulo | Orchestral Pop | 2:09 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Wedding 02 | Francisco Alvear | Film Score | 2:16 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Skyline | Eugenio Mininni | Classical | 3:26 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Discover | Eugenio Mininni | Orchestral Pop | 2:24 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |

### Uzbek wedding

| Title | Artist | Instrument | Length | Source |
| --- | --- | --- | --- | --- |
| Lazgi | Iskandarova Dilnoza va ansambl | Dutar | 3:23 | [Ohang](https://ohang.uz/96) |
| Ud mavrigi | Malikov Umidjon, Malikov Safarali | Oud | 3:53 | [Ohang](https://ohang.uz/17) |
| Tanovar | Abdullayev Shaxrux va ansambl | Doira, gijak, qanun | 2:52 | [Ohang](https://ohang.uz/54) |
| Xiva uforisi | Ohang archive | Surnay, doira | 3:51 | [Ohang](https://ohang.uz/uz/samples) |

### Cinematic love

| Title | Artist | Genre | Length | Source |
| --- | --- | --- | --- | --- |
| Love in the Air | Ahjay Stelino | Film Score | 2:00 | [Mixkit](https://mixkit.co/free-stock-music/tag/love/) |
| Drawing the Sky | Eugenio Mininni | Orchestral Pop | 3:27 | [Mixkit](https://mixkit.co/free-stock-music/tag/cinematic/) |
| Romantic 05 | Lily J | Underscore | 1:52 | [Mixkit](https://mixkit.co/free-stock-music/tag/cinematic/) |
| Classical vibes 1 | Grigoriy Nuzhny | Film Score | 1:50 | [Mixkit](https://mixkit.co/free-stock-music/tag/love/) |

### Vintage romance

| Title | Artist | Genre | Length | Source |
| --- | --- | --- | --- | --- |
| Sicilian Cafe | Eugenio Mininni | Film Score | 2:28 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Romantic Vacation | Ahjay Stelino | Jazz Blues | 1:52 | [Mixkit](https://mixkit.co/free-stock-music/tag/cinematic/) |
| Beautiful Dream | Diego Nava | Jazz | 1:37 | [Mixkit](https://mixkit.co/free-stock-music/tag/love/) |
| Pop One | Francisco Alvear | Lounge | 2:10 | [Mixkit](https://mixkit.co/free-stock-music/tag/love/) |

### Garden romance

| Title | Artist | Genre | Length | Source |
| --- | --- | --- | --- | --- |
| Relaxing Country | Ahjay Stelino | Country | 1:50 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Violin Uplift | Francisco Alvear | Folk | 2:04 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |
| Summer Fun | Ahjay Stelino | Folk Pop | 2:19 | [Mixkit](https://mixkit.co/free-stock-music/tag/cinematic/) |
| Fifth of February | Michael Ramir C. | Country | 3:08 | [Mixkit](https://mixkit.co/free-stock-music/tag/wedding/) |

## Rejected sources

| Source | Why |
| --- | --- |
| Free Music Archive — Alex-Productions, Reeder, Semion Krivenko-Adamov | CC BY-NC or CC BY-ND: no commercial use, or no changes allowed |
| Smithsonian Folkways | Paid recordings, no free licence |
| YouTube videos | Copyrighted; the licence does not allow extraction |
| Pixabay | Licence forbids distributing the file on a standalone basis |
| Envato Elements, Artlist, Musicbed | Need a paid subscription |

## How to approve a track

1. Open `/musiqa`.
2. Play a row. Integrated rows play from our server; candidate rows stream from
   the source.
3. Mark **Tasdiqlandi** or **Rad etildi**. The verdict is saved in this browser.
4. Export `music-review.json` and keep it with the release.

To promote a candidate to the product: download it, put it in `public/audio/`,
and add `src`, `artist`, `sourceUrl`, `licence` and `licenceUrl` to that track in
`src/lib/music.ts`. The player then uses the recording instead of the synth.

## Player

- **Invitation:** one icon opens a panel with the track, artist, play/pause,
  volume and mute. It never autoplays.
- **Editor:** 12 tracks in 6 categories, "Tavsiya" badge, preview, volume, on/off.
- **`/musiqa`:** 36 rows — 12 product tracks and 24 candidates — each with
  play/pause, artist, licence link, source link and a verdict.

## Recommendation map (unchanged)

| Template prefix | Track |
| --- | --- |
| `video-wedding-1` | `bog` — Wind Leaves |
| `video-wedding-2` | `oqshom` — Wedding Harp |
| `video-wedding-3` | `sokin-tong` (synth) |
| `video-wedding-4` | `bahor` (synth) |
| `video-wedding-5` | `nur` — A New Life |
| `video-wedding-6` | `eski-radio` — Old Letter |
| `video-wedding-7` | `marosim` (synth) |
| `vintage-tv` | `eski-radio` |
| `royal-classic`, `arch` | `marosim` |
| `lux-editorial`, `gold`, `contemp` | `zarafshon` — Wedding 01 |
| `botanical`, `minimal` | `sokin-tong` |
| `floral` | `bahor` |
| `uzbek` | `navo` — Uzbek music |
| `med` | `dutor` |
| `european`, `bnw` | `kechki-seans` |
| `cinematic` | `oqshom` |
| `interactive` | `nur` |
