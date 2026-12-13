# Digital Invitation Studio — Premium Quality Report

Date: 2026-12-11 (phase 4). Working tree, no git.

## 1. Catalogue cards (phase 2, unchanged since)

The catalogue used `TemplateThumb`, a CSS miniature that drifted from the real
design. It is replaced by `TemplatePreview`, which renders the real
`InvitationCanvas` at card width for printed templates and the family poster
with cover type for film families. Card, detail page and invitation now share
one component. The desktop/phone switch was removed because both modes showed
the same miniature.

## 2. GSAP system

`src/lib/useCinematicScroll.ts` owns every tween of a published invitation:

- **One context.** All tweens and ScrollTriggers are created inside
  `gsap.context(..., root)`, so unmount reverts everything. No trigger survives
  a route change.
- **Lazy library.** GSAP and ScrollTrigger are imported after the first paint,
  so they are not in the first bundle.
- **One trigger per section.** Each `.xp section` gets exactly one ScrollTrigger
  (`start: 'top 80%'`), so scrolling does not create duplicates.
- **Re-entry.** `toggleActions: 'play none none reset'`: the section plays on
  entry, resets when the visitor scrolls back above it, and plays again on the
  next entry. Text never stays invisible after a replay.
- **Reduced motion.** The whole hook returns early when
  `prefers-reduced-motion: reduce` is set. The page is fully readable.
- **Hero.** The film hero copy lifts and fades (`yPercent -14`, opacity 0.1) and
  the frame drifts (`scale 1.05`), scrubbed to the scroll position.
- **Decoration.** The decorative layer drifts slowly (`yPercent 8`, scrub 1).
- **Closing line.** Words rise and unblur in sequence.

Seven entrance patterns, one per family: `rise`, `letters` (blur + rise),
`mask` (clip-path from the bottom), `curtain` (clip-path from the left),
`drift` (from the left), `stack` (rise + scale), `arch` (rise + scale).

## 3. Seven different narratives

`src/lib/cinematic-script.ts` gives each film family its own scene order, intro
line, entrance pattern, decoration and closing line. The page reads the script,
so one engine produces seven rhythms.

| Family | Scene order | Decor | Closing |
| --- | --- | --- | --- |
| 1 Swann Garden | letter, date, place, program | petals | Bog‘imiz sizni kutadi. |
| 2 Starry Night | place, date, letter, program | stars | Yulduzlar guvoh bo‘lsin. |
| 3 Ivory Botanical | date, letter, program, place | leaves | Sukunat ham bir til. |
| 4 Blush Envelope | date, place, letter, program | ribbon | Xat ochildi — endi siznikidir. |
| 5 Floral Birds | place, letter, date, program | birds | Xabar qanotida yetib keldi. |
| 6 Pink Oval | letter, program, date, place | oval | Har satr siz uchun yozildi. |
| 7 Ivory Arch | date, letter, place, program | arch | Ravoq ostida uchrashamiz. |

Each family also shows its own intro line under the cover, for example
"Bog‘ yo‘lida boshlangan kun" or "Yulduzlar ostida berilgan va’da".

All content comes from the invitation: names, date, time, venue, address,
programme, message, RSVP. No sample data is hardcoded in the page.

## 4. Decoration

`SceneDecor` draws one motif per family with CSS and inline SVG: falling petals,
twinkling stars, swaying leaves, a diagonal ribbon, gliding birds, an oval frame
and an arch. The layer is fixed, takes no pointer events, sits behind the page
(`z-index: 0`, content at 1), and stops moving for reduced motion.

## 5. Testing results

Opened in the browser at 390 px, one published invitation per family:

- All seven render the film hero, the family intro line, the family scene order,
  the family decoration and the family closing line. Orders and decorations
  differ as listed above.
- No horizontal overflow at 390 px on any of the seven.
- GSAP wrote its inline styles on section children, so the tweens and triggers
  exist.
- A non-film template (`contemp-1`) keeps its layout order and gets no family
  decoration or closing scene.
- Console: only the expected Supabase 404s and React Router v7 warnings.

Responsive: `/shablonlar` measured at 360, 390, 430, 768, 1024, 1440 and 1920 —
no horizontal overflow; 1 column at 360–430, 2 at 768, 3 at 1024+.

## 6. What was not verified

- **The animation itself.** The preview browser runs hidden, so it pauses
  animation frames. I confirmed the tweens are created (inline styles) but I did
  not watch a section animate, replay on re-entry, or the closing words rise. A
  visible browser is needed for that sign-off.
- **Mobile video playback.** Not tested at 360/390/430. The scroll-scrub
  component is unchanged: poster fallback, `playsinline`, one active video,
  reduced-motion handling. That is code inspection, not a test.
- **Scroll performance on a real 8 GB laptop.** Not measured.
- **Screenshots of the film cards.** The hidden browser does not repaint images
  that decode after the first frame, so film cards appear black in captures. The
  same markup rendered correctly in an isolated page
  (`docs/qa/img-test2.png`).

## 7. Build and typecheck

- `npm run typecheck` → **PASS**, 0 errors.
- `npm run build` → **PASS** in 6.1 s.

## 8. Remaining problems

- Animation playback and re-entry need a visible-browser pass.
- Mobile video is untested.
- The three.js opener chunk is still 815 kB (gzip 219 kB), lazy.
- `TemplateThumb` remains only for the dashboard invitation row.
- The preview browser profile holds QA invitations created during testing; they
  are local to that profile, not in the project.

## Screenshots

- `docs/qa/cards-after-5.png` — real invitation card.
- `docs/qa/img-test2.png` — film card markup rendered in isolation.
- `docs/qa/family1-cover-final.png` — family 1 cover at 360 px.


## 9. Music (phase 4)

The old library was six tracks from one oscillator recipe: a sine pad, a
triangle lead, a bass pulse and a bell, all with the same envelope and a
2.4 s noise reverb. Every track sounded like the same synth with a new chord
list, the pad swelled slowly and muddied, and nothing stopped overlapping voices
from clipping.

**What replaced it** (`src/lib/music.ts`):

- An eight-voice instrument rack — felt piano, piano, strings, guitar, flute,
  celesta, oud, doira — each with its own waveform, filter, attack and release.
- A real arrangement: 16-step bars, chord every 8 beats, bass on the pulse,
  melody on a per-track rhythm with rests, frame drum where it fits.
- Humanised timing (±18 ms) and velocity (±10 %).
- Master chain `gain → compressor → output` with a reverb send, 1.1 s fade-in,
  fade-out on pause, and a singleton engine that cannot play two tracks at once.
- 12 tracks in 6 categories: Romantic, Luxury, O‘zbekcha, Garden, Vintage,
  Celebration.
- `recommendedTrackFor(templateId)` maps every template family to a fitting
  track; the host can still choose another one.

**Player:** one icon in the invitation bar opens a small panel with the track,
its category and mood, play/pause, volume and mute. It never autoplays. The
editor lists all 12 tracks in 6 groups with a "Tavsiya" badge, preview, volume
and an on/off switch.

**Checked:** typecheck and build pass; the panel opens at 360 px with no
overflow; the engine reports `playing` and switches tracks without stacking;
the recommendation map returns the intended track for all seven families and the
main style templates; the editor shows 6 groups, 12 tracks and the badge.

**Not checked:** the sound. I cannot listen to audio. The tracks are reviewed in
code (envelopes, gain budget, compressor, fades), not by ear. They must be
auditioned with headphones before anyone calls them premium. Details and the
full library table: `docs/MUSIC-LIBRARY.md`.

## 10. Music replacement (phase 5)

**Decision: no third-party recordings were added.** Three reasons, all honest:

1. I cannot listen. A recording cannot be approved by its description, and the
   brief forbids claiming professional quality without hearing it.
2. Licence risk. The free libraries that allow commercial use (Pixabay, FMA
   CC BY) also restrict re-hosting the audio file as a standalone download,
   which is exactly what `public/audio/x.mp3` is. A paid library (Envato
   Elements, Artlist) needs a subscription the project does not have.
3. Size. A recorded track is 2–5 MB. Twelve of them would slow the invitation
   on a phone, against a 0.5–2 MB film budget.

**What was built instead — the path is ready for recordings:**

- `MusicTrack.src` and `credit`. When a track has `src`, the engine plays the
  file with a 1.2 s fade-in; if the file is missing, blocked or unsupported it
  falls back to the synthesised version. No silence, no broken player.
- Volume, fade and stop logic works for both paths. `playbackMode` reports
  `recording` or `synth`.
- `public/audio/README.md`: format, loudness (−16 LUFS, −1 dBTP), length, size,
  naming and licence rules for a file that may be shipped.
- `/musiqa` listening room: all 12 tracks, play/pause, source and category, and
  three verdicts (approved / rejected / awaiting) saved in the browser, with a
  JSON export. Linked from the editor's music tab.
- `docs/MUSIC-LIBRARY.md` rewritten with the licence table, the four status
  buckets and a human review checklist.

**Tested:** typecheck and build pass. `/musiqa` renders 12 rows in 6 groups with
no overflow, play toggles the playing state, a verdict updates the counts and is
saved to `localStorage` (the test verdict was cleared afterwards).

**Not tested:** the sound of any track. All 12 are technically working and
awaiting a human listening pass.

**Next step for a premium result:** buy one subscription library, drop 6–12
tracks into `public/audio/`, add `src` + `credit` per track, then approve or
reject each one in `/musiqa`. No other code change is needed.

## 11. Music direction corrected (phase 6)

The complaint was accurate. The first library was written in minor and phrygian
modes at 47–76 BPM, with a long sine pad and a low drone under every chord. That
is the sound of a funeral, not a wedding.

**Rewritten** (`src/lib/music.ts`):

- Major and lydian modes only. No minor, dorian or phrygian track remains.
- Tempo raised to 72–96 BPM.
- The low drone is gone; a gentle bass sits on the downbeat at low level.
- Nine of twelve tracks now play the chord as an arpeggio on every eighth note
  instead of a holding pad, so the music moves.
- Strings filter raised from 1.1 kHz to 1.7 kHz and reverb reduced, which
  removes the dark haze.
- Twelve tracks in the six requested categories: Romantik to‘y, Hashamatli
  tantana, O‘zbek to‘yi, Kinematik sevgi, Vintage romantika, Bog‘ romantikasi.
- Each track has its own progression, melody, rhythm, lead voices and tempo.

**Tested:** typecheck and build pass. `/musiqa` shows the six new categories,
twelve rows with tempo and loop duration, play toggles, no overflow.

**Still true:** these are synthesis, not recordings, and I have not heard them.
A licensed recording drops into `public/audio/` and takes over a track with no
other code change. The human review in `/musiqa` is the only honest approval.

## 12. Real music discovery (phase 6)

The library is no longer only synthesis. Six real recordings are integrated and
twenty-four more are listed as candidates in `/musiqa`.

**Sources researched:** Mixkit (Envato), Free Music Archive, Wikimedia Commons,
Ohang.uz (Uzbek state archive), Pixabay, Smithsonian Folkways, Envato Elements,
Artlist.

**Licence findings:**

- Mixkit Stock Music Free License allows commercial use and public performance
  on any web platform, with no attribution. It forbids resale of the file as
  stock, TV, radio, games and remixing into a music-only track.
- Wikimedia Commons CC BY-SA 3.0 allows commercial use and hosting with credit.
- Ohang.uz states a free licence for commercial creative use, but its file
  server returns `AccessDenied`, so its four tracks stay as links.
- Free Music Archive tracks found were CC BY-NC or CC BY-ND: not usable for a
  paid product. Smithsonian Folkways is paid. Pixabay forbids standalone
  distribution of the file.

**Integrated (6):** Wedding Harp and Wedding 01 (Francisco Alvear), A New Life
(Eugenio Mininni), Old Letter (Michael Ramir C.), Wind Leaves (Eugenio Mininni),
all Mixkit; Uzbek music (Teddyboum123), CC BY-SA 3.0.

**Candidates (24):** 20 Mixkit tracks across the six categories and 4 Ohang.uz
Uzbek recordings. They stream from the source in `/musiqa`; nothing is
downloaded without a licence that allows it.

**Engine fix:** a large MP3 could leave `audio.play()` pending, so the play
button never changed state. The recording path now accepts the start after 2.5
seconds and falls back to the synth only on a real error.

**Tested:** typecheck and build pass. `/musiqa` shows 6 groups, 36 rows (12
product tracks, 24 candidates), 6 rows marked as recordings, licence and source
links on every row, no horizontal overflow, and the play button switches to
pause on a recording.

**Not done:** nobody has listened. Approved: 0. Rejected: 0. All 30 tracks are
awaiting a human verdict.
