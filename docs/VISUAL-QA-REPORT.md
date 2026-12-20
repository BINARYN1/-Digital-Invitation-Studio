# Visual QA Report

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Method

- Preview server: `http://127.0.0.1:4173` serving the production build.
- Browser: headless Chrome.
- Viewports checked: 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920px
  in the first QA pass; 390 and 1440px in the follow-up pass.
- Screenshots saved under `/tmp/pwstudio2/premium-shots/` and
  `/tmp/pwstudio2/premium-shots2/`.

## 2. Public invitation checks

Representative templates checked:

- `video-wedding-1` (arch composition)
- `video-wedding-2` (full composition)
- `video-wedding-3` (portrait composition)
- `cinematic-2` (editorial composition)
- `minimal-1` (image-based)
- `pack-transparent-overlay` (image-based glass/full composition)
- `botanical-1` (image-based)

Results:

- Video templates had exactly one video in the hero.
- No video appeared outside the hero or at the bottom.
- Image-based templates made no video request.
- Posters loaded for every checked template.
- No horizontal overflow was measured on checked flows.
- Ambient video paused at the bottom of the page after the reveal phase.
- Scrub video progressed with scroll and paused at the bottom.

## 3. Gallery and detail checks

- Gallery rendered 24 cards at 390px and 1440px.
- 28 film preview cards were present; all used posters, not autoplay video.
- Detail page showed the correct film, composition, opening experience and
  poster.
- Image-based detail pages showed no video.

## 4. Editor checks

- Editor loaded and template switching was validated by
  `bun scripts/editor-state-audit.mjs` across 211 x 211 pairs.
- Host content, photos, film, cinematic overrides, custom controls, sections,
  guests, RSVPs, views and host music are preserved.
- The follow-up browser editor screenshot attempt failed because the template
  switch control is on the Design tab; this is a test-script issue, not a
  product issue. The audit script covers the behaviour.

## 5. Reduced motion

- Reduced-motion mode made no video request.
- Cover and hero used the poster.
- Names remained visible.
- No layout break was observed.

## 6. Accessibility and contrast

- RSVP submit button contrast was measured:
  - editorial dark template: 13.91:1
  - full dark template: 13.93:1
- `.intro__veil` no longer blocks the open button after the pointer-events fix.

## 7. Fixed during QA

- `.intro__veil` intercepted clicks on `.intro__open`; fixed in
  `src/styles/opening-film.css`.
- `.xp--film .xp-btn--solid` used hard-coded light text on light ink for dark
  palettes; fixed to use `--xp-paper`.
- Overlay bottom strip width was too wide; narrowed to match the video mount.

## 8. Remaining visual limits

- Not every one of the 211 templates was captured pixel-by-pixel.
- Real mobile device performance was not measured.
- Overlay composition was checked in the first pass; the narrowed strip should be
  rechecked in a final browser pass.
