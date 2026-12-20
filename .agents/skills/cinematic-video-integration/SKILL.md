---
name: cinematic-video-integration
description: Inspect video assets, map posters and desktop/mobile sources honestly, and integrate films into the opening hero of Digital Invitation Studio without duplicates, mismatched posters, bottom-video accidents or autoplay failures. Use when adding, replacing or debugging invitation video.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Cinematic Video Integration

The invitation film belongs to the **opening composition**. It is never an
extra section appended near the footer. One film, one poster pair, one explicit
mapping row, one hero location.

## When to use

- Adding or replacing a file in `public/media`, `public/posters` or
  `public/images/cinematic`.
- Changing which template uses which film (editor upload, cinematic overrides,
  template mapping).
- Debugging a film at the bottom, a black frame, a broken poster, a cropped
  subject, a video on a template that should be image-based, or a difference
  between gallery, detail, editor preview and public page.
- Touching `src/lib/video-mapping.ts`, `src/lib/designs.ts`,
  `CinematicIntro.tsx`, `CinematicOpening.tsx` or `InvitationExperience.tsx`.

## Asset inspection workflow

Do not trust filenames. Inspect every video before mapping it.

1. **Metadata:** resolution, aspect ratio, duration, codec support. On a machine
   with ffmpeg use `ffprobe -v error -show_entries format=duration:stream=width,height,codec_name -of json <file>`.
   Without ffmpeg, probe with Chromium + `<video>` + `<canvas>` in a same-origin
   page (as used for this project's inventory).
2. **Frames:** sample first, 25%, 50%, 75% and last frames. Build a contact
   sheet and view it. Check the first frame especially — that is the poster.
3. **Visual facts to record:** actual subject, dominant colours, camera motion,
   whether people appear, whether it suits a wedding invitation, and which
   template art direction it matches.
4. **Check pairs:** a desktop file and mobile file are not automatically the
   same film. In this project `intro-desktop.mp4` (day garden path) and
   `intro-mobile.mp4` (night garden path) are two renditions of one concept;
   `intro-desktop.webm` is a *different* film (terrace + couple) and is not a
   fallback for the MP4.
5. Update `docs/VIDEO-ASSET-MAPPING.md` with the table row and poster mapping.

## Explicit mapping architecture

- `src/lib/video-mapping.ts` — `VIDEO_ASSETS` (sources, posters, ratios, focal
  points) and `VIDEO_TEMPLATE_CONFIGS` (explicit `Record<templateId, config>`:
  `videoId`, `openingExperience`, `composition`, `overlay`, `typography`,
  `playback`, `fallback`). No hash and no layout fallback.
- `src/lib/designs.ts` — `resolveInvitationVideo(invitation)` and
  `resolveScrollFilm(invitation, visual)`. Used by gallery, detail, editor
  preview, cover, opening hero and published page.
- Resolver order:
  1. `design.cinematic.enabled === false` → image-based (`hasVideo: false`).
  2. Host override (`design.film.src` or `design.cinematic.desktopSrc/mobileSrc`)
     → custom opening film.
  3. Explicit template config → template film.
  4. Everything else → image-based (`source: 'none'`).
- If a template has no matching film, keep it image-based. Never force the
  universal garden-path film onto unrelated templates.

```ts
const visual = resolveInvitationVideo(invitation);
// visual.hasVideo, visual.videoId, visual.desktopSrc, visual.mobileSrc,
// visual.desktopPoster, visual.mobilePoster, visual.cardPoster,
// visual.fallbackPoster, visual.composition, visual.overlay,
// visual.typography, visual.playback, visual.openingExperience
```

## Poster rules

- Generate/extract the poster from the **real first frame** of the matching
  rendition. `public/posters/garden-path-desktop.jpg` and
  `garden-path-mobile.jpg` were generated this way.
- Do not share one poster between unrelated videos. The old landscape
  `scene-couple.jpg` must never be the poster for the portrait mobile film.
- `fallbackPoster` is the template's own cover photo; it is used if a poster
  fails and as the still fallback for a custom host film without a poster.
- Card previews use `cardPoster` (portrait first frame).

## Opening placements

The film lives inside the hero composition, selected by `visual.composition`:

| Composition | Layout | Use for |
|---|---|---|
| `full` | Full-bleed film with scrim and centered/bottom copy | Starry Night, photo-overlay, `cinematic-1/3` |
| `editorial` | Wide split: type left, film right; stacked portrait on phone | Garden path (`cinematic-2`, `cinematic-new-2`) |
| `arch` | Centered 9:16 print cut into a garden arch | Swann Garden, Floral Birds, Ivory Arch |
| `envelope` | Centered print in a paper envelope card with wax seal motif | Blush Envelope |
| `portrait` | Centered 9:16 print on a quiet paper stage | Ivory Botanical, Pink Oval |

The cover (`CinematicIntro`) plays the same resolved film/poster before the
opener; the hero (`CinematicOpening`) continues it with the opener transition.

## Playback requirements

- Always `muted`, `playsInline`, `preload="metadata"`; no sound dependency.
- `ambient`: loop, play only while in viewport and tab visible; pause on exit.
  Never use `repeat: -1` GSAP loops for ambient motion.
- `scrub`: `ScrollTrigger` moves `video.currentTime` across the hero scroll;
  video stays paused. Embedded previews switch scrub films to ambient.
- `poster` stays visible under the video; reveal the video only after
  `loadeddata` (`is-ready`). On `error` set failed → poster fallback.
- `prefers-reduced-motion` and `navigator.connection.saveData` → poster only,
  no video request/seek.
- For phone choose `mobileSrc`/`mobilePoster` (9:16); desktop chooses
  `desktopSrc`/`desktopPoster` (16:9 for `gardenPath`). Never claim a portrait
  film has a separate desktop source — for the phone films both fields point to
  the same MP4.

## Duplicate-video prevention

- The opening hero owns `design.film.src` (host upload). `resolveScrollFilm`
  returns `null` for any invitation whose hero already has a film or whose
  template has no explicit `scrollFilm: true`. None of the current templates
  set `scrollFilm`, so no video is ever rendered twice.
- `ScrollFilm` remains mounted only through the `film` section blueprint rule
  in `InvitationExperience` and only when `resolveScrollFilm` allows it.
- Do not fix a bottom-video bug with absolute positioning. Find why a second
  section was rendered and remove that rendering path.

## Common mistakes

| Mistake | Fix |
|---|---|
| `previewVisual`/resolver falls back to `/media/intro-desktop.mp4` for every non-family template | Only explicit `VIDEO_TEMPLATE_CONFIGS` entries get a film; test all other templates resolve `source: 'none'`. |
| Host upload stored in `design.film` but only shown by `ScrollFilm` near RSVP | `resolveInvitationVideo` gives host overrides the hero slot and `resolveScrollFilm` suppresses the bottom block. |
| One `aspect-ratio: 9/16` mount for landscape and portrait films | Choose composition from config: `editorial`/`full` handle landscape desktop; `portrait/arch/envelope` use 9:16. |
| Posting `intro-desktop.webm` as `<source>` fallback | Different content; serve MP4 only. |
| `embedded` disables the video so detail preview differs from public | Keep the film in embedded previews (ambient mode); only reduced motion/save-data/error disable it. |
| Replacing an existing asset because a new one "looks better" | Do not replace without a documented visual reason; record in `VIDEO-ASSET-MAPPING.md`. |

## Verification checklist

- [ ] Every new/changed video was inspected frame-by-frame and documented.
- [ ] Sources and posters exist under `public/` and pass the audit.
- [ ] No unrelated videos share a poster.
- [ ] The selected template shows the same film/poster in gallery, detail,
      editor preview, public opening and published page.
- [ ] The film appears in the opening hero and not near the footer.
- [ ] Poster fallback works on video error and with reduced motion/data saver.
- [ ] Mobile uses the portrait source/poster when the asset provides one.
- [ ] `bun scripts/video-opening-audit.mjs` passes.
- [ ] Browser check: no broken frames, no horizontal overflow, video pauses
      offscreen.

## References

- `docs/VIDEO-ASSET-MAPPING.md`
- `docs/VIDEO-OPENING-ROOT-CAUSE.md`
- `src/lib/video-mapping.ts`, `src/lib/designs.ts`
- `src/components/experience/CinematicIntro.tsx`
- `src/components/experience/CinematicOpening.tsx`
- `src/components/experience/InvitationExperience.tsx`
