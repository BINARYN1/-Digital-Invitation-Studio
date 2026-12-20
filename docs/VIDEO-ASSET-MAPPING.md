# Video Asset Inventory & Template Mapping

Date: 2026-12-21
Method: ffmpeg/ffprobe are not installed on this machine. Metadata and frames were read in headless
Chrome with a `<video>` + `<canvas>` probe (Playwright), sampling first, 25%, 50%, 75% and last
frames. Contact sheets were generated in the temp folder for inspection (not committed).

## 1. Video assets

| Asset | Visual description | Aspect ratio | Duration | Matching design | Poster | Status |
|---|---|---|---|---|---|---|
| `/media/phones/phone1.mp4` | Cream stone garden arch framing a pond; two white swans glide across; peach roses and drifting petals around the arch. Calm, slow push-in. | 9:16 (720×1280) | 8.08 s | `swanGarden` — Swann Garden family (`video-wedding-1`, `video-wedding-1-garden`, `video-wedding-1-arch`) | `/posters/swann-garden.jpg` (720×1280, matching arch + swans) | Used — approved |
| `/media/phones/phone2.mp4` | Deep navy night sky with luminous blue clouds, drifting stars and a subtle gold sparkle. Slow drift, dark premium mood. | 9:16 (720×1280) | 14.97 s | `starryNight` — Starry Night family (`video-wedding-2`, `video-wedding-2-overlay`, `video-wedding-2-letterpress`) | `/posters/starry-night.jpg` (720×1280, matching night sky) | Used — approved |
| `/media/phones/phone3.mp4` | Ivory watercolor paper with soft gold wash, white watercolor roses, green leaves and yellow sprigs painting in around a blank centre. Airy, botanical. | 9:16 (576×1024) | 17.58 s | `ivoryBotanical` — Ivory Botanical family (`video-wedding-3`, `video-wedding-3-minimal`, `video-wedding-3-timeline`) | `/posters/ivory-botanical.jpg` (720×1280, matching watercolor paper and leaves) | Used — approved |
| `/media/phones/phone4.mp4` | Blush-pink double doors with embossed floral relief and a gold heart wax seal; doors open, petals drift, revealing ivory floral stationery. Soft romantic. | 9:16 (720×1280) | 8.00 s | `blushEnvelope` — Blush Envelope family (`video-wedding-4`, `video-wedding-4-card`, `video-wedding-4-collage`) | `/posters/blush-envelope.jpg` (720×1280, matching doors and heart seal) | Used — approved |
| `/media/phones/phone5.mp4` | Blush and white floral border with embossed paper frame; two small pink birds move and peck around a blank centre. Gentle, whimsical. | 9:16 (728×1404) | 5.21 s | `floralBirds` — Floral Birds family (`video-wedding-5`, `video-wedding-5-grid`, `video-wedding-5-arch`) | `/posters/floral-birds.jpg` (720×1280, matching birds and floral frame) | Used — approved |
| `/media/phones/phone6.mp4` | Peach-pink envelope closed with a wax seal; it opens into a blank oval frame surrounded by soft pink watercolor flowers. Long, slow reveal. | 9:16 (740×1360) | 26.50 s | `pinkOval` — Pink Oval family (`video-wedding-6`, `video-wedding-6-index`, `video-wedding-6-ticket`) | `/posters/pink-oval.jpg` (720×1280, matching closed pink envelope) | Used — approved |
| `/media/phones/phone7.mp4` | Ivory minimalist arch paper frame with gold and beige watercolor leaves and soft blush corners around a blank arch. Refined, near-static. | 9:16 (720×1280) | 8.06 s | `ivoryArch` — Ivory Arch family (`video-wedding-7`, `video-wedding-7-spine`, `video-wedding-7-band`) | `/posters/ivory-arch.jpg` (720×1280, matching ivory arch) | Used — approved |
| `/media/intro-desktop.mp4` | Daytime garden path with white tied-back curtains, stone paving, blue hydrangea, yellow lilies, lanterns and warm sunlight through trees. Slow push along the path. No people. | 16:9 (1280×720) | 7.93 s | `gardenPath` — cinematic-1..3, cinematic-new-1..2 (`Cinematic Wedding` designs); desktop rendition | `/posters/garden-path-desktop.jpg` (1280×720, generated from first frame) | Used — approved |
| `/media/intro-mobile.mp4` | Night garden path with ivory curtains parting, white roses and lilies, glowing lanterns, butterflies and a bright full moon. Slow push along the path. No people. | 9:16 (720×1280) | 7.93 s | `gardenPath` — cinematic-1..3, cinematic-new-1..2 (`Cinematic Wedding` designs); mobile rendition | `/posters/garden-path-mobile.jpg` (720×1280, generated from first frame) | Used — approved |
| `/media/intro-desktop.webm` | Courtyard stone terrace set with long dining tables and candles (0–2.5 s), then a couple walking hand in hand beneath a white floral arch (3.5–7 s). | 16:9 (1280×720) | Metadata missing (plays ~8 s) | None by default — different film from `intro-desktop.mp4`, despite the name. Kept as legacy asset. | No dedicated poster | Not used — do not pair with MP4 |
| `vediolar/vedio-phones/phone1..7.mp4` | Source copies; MD5 identical to `public/media/phones/phone1..7.mp4`. | 9:16 | same | Same as the seven phone films | — | Source archive only |
| `vediolar/vedio-phones/image.png` | Source reference image in the archive folder. | — | — | — | — | Source archive only |

### Why `intro-desktop.webm` is not a fallback

`intro-desktop.webm` shows a different story (terrace dinner → couple at arch) than
`intro-desktop.mp4` (garden path). Serving WebM first or as a fallback would make the opening film
change by browser codec support. `gardenPath` therefore uses only the MP4 pair (desktop MP4,
mobile MP4).

### Why mobile and desktop use different posters

The two `gardenPath` renditions differ in lighting and scene (day vs. night). Each rendition gets
its own first-frame poster (`garden-path-desktop.jpg` / `garden-path-mobile.jpg`), generated from
the real first frames. Existing posters were not replaced; unrelated videos never share a poster.

## 2. Poster assets

| Poster | Size | Matches | Notes |
|---|---|---|---|
| `/posters/swann-garden.jpg` | 720×1280 | `phone1.mp4` | Arched garden portal with swans, roses and petals |
| `/posters/starry-night.jpg` | 720×1280 | `phone2.mp4` | Navy night sky with blue clouds and stars |
| `/posters/ivory-botanical.jpg` | 720×1280 | `phone3.mp4` | Ivory watercolor paper with gold wash and botanical leaves |
| `/posters/blush-envelope.jpg` | 720×1280 | `phone4.mp4` | Blush doors with floral relief and gold heart seal |
| `/posters/floral-birds.jpg` | 720×1280 | `phone5.mp4` | White/blush floral frame with small pink birds |
| `/posters/pink-oval.jpg` | 720×1280 | `phone6.mp4` | Closed pink envelope with wax seal (first frame) |
| `/posters/ivory-arch.jpg` | 720×1280 | `phone7.mp4` | Ivory arch frame with gold leaves |
| `/posters/garden-path-desktop.jpg` | 1280×720 | `intro-desktop.mp4` | First frame: daytime curtained garden path (new) |
| `/posters/garden-path-mobile.jpg` | 720×1280 | `intro-mobile.mp4` | First frame: night curtained garden path (new) |
| `/images/cinematic/scene-couple.jpg` | 1392×752 | Home hero / generic editorial only | Landscape still; no longer used as the poster for the portrait mobile film |
| `/images/cinematic/scene-florals.jpg` | 1392×752 | Editorial still | Not a video poster |
| `/images/cinematic/scene-venue.jpg` | 1392×752 | Editorial still | Not a video poster |

## 3. Template → video mapping

All mappings are explicit in `src/lib/video-mapping.ts` (`VIDEO_TEMPLATE_CONFIGS`, re-exported by
`src/lib/designs.ts`). There is no hash or layout fallback. Templates not listed here are
image-based and never receive a forced video. 26 templates are video-enabled: 21 film-family
templates, 3 `cinematic-*` templates and 2 `cinematic-new-*` templates.

| Template IDs | Video asset | Composition | Overlay | Typography | Playback | Fallback |
|---|---|---|---|---|---|---|
| `video-wedding-1`, `video-wedding-1-garden`, `video-wedding-1-arch` | `swanGarden` | `arch` (centred 9:16 print with botanical frame) | `soft` | `below` | `ambient` | Poster |
| `video-wedding-2`, `video-wedding-2-overlay`, `video-wedding-2-letterpress` | `starryNight` | `full` (full-bleed cinematic) | `veil` | `overlay-center` | `scrub` | Poster |
| `video-wedding-3`, `video-wedding-3-minimal`, `video-wedding-3-timeline` | `ivoryBotanical` | `portrait` (centred 9:16 print on paper) | `soft` | `below` | `ambient` | Poster |
| `video-wedding-4`, `video-wedding-4-card`, `video-wedding-4-collage` | `blushEnvelope` | `envelope` (centred frame with paper mount and seal motif) | `none` | `below` | `ambient` | Poster |
| `video-wedding-5`, `video-wedding-5-arch` | `floralBirds` | `arch` | `soft` | `overlay-bottom` | `ambient` | Poster |
| `video-wedding-5-grid` | `floralBirds` | `arch` | `soft` | `below` | `ambient` | Poster |
| `video-wedding-6`, `video-wedding-6-index`, `video-wedding-6-ticket` | `pinkOval` | `portrait` | `soft` | `below` | `ambient` | Poster |
| `video-wedding-7`, `video-wedding-7-spine`, `video-wedding-7-band` | `ivoryArch` | `arch` | `none` | `below` | `ambient` | Poster |
| `cinematic-1`, `cinematic-3` | `gardenPath` | `full` (full-bleed 16:9 desktop film / 9:16 mobile night film) | `veil` | `overlay-center` | `scrub` | Poster |
| `cinematic-2`, `cinematic-new-2` | `gardenPath` | `editorial` (desktop split: copy left, landscape film right; phone: stacked portrait film) | `veil` | `editorial-left` | `scrub` | Poster |
| `cinematic-new-1` | `starryNight` | `full` (starry-night sky matches the template palette) | `veil` | `overlay-center` | `scrub` | Poster |

### Playback modes

- `scrub` — the film is paused and `ScrollTrigger` moves its playhead across the hero scroll
  (cinematic full-bleed/editorial templates). Reduced motion / data saver uses the poster.
- `ambient` — muted, looping, `playsInline`, autoplay when allowed; pauses when the hero is not
  active, the tab is hidden, or the element leaves the viewport. Reduced motion / data saver uses
  the poster with no film request.
- Host overrides (`design.film.src` or `design.cinematic`) are treated as a custom film: they
  replace the template film in the opening hero (never as a second bottom section) and use the
  template photo as poster unless a custom poster is set. `cinematic.enabled === false` turns the
  template film off and keeps an image-based opening.
