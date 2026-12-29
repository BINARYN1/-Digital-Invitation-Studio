---
name: template-card-visual-craft
description: Keep every template card, film rail preview and poster composition crisp, luxury-framed and legible across light and dark palettes. Prevents thick wireframe borders, white-on-white text washouts, colliding overlay badges and mismatched poster framing. Use before editing TemplatePreview.tsx, TemplateCard.tsx, Templates.tsx or template-preview.css.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Template Card Visual Craft

A catalogue card is a tiny luxury print object. If a card looks broken in a rail or grid, visitors judge all 211 templates by that one card.

## When to use

- Editing `src/components/invitation/TemplatePreview.tsx`, `src/components/TemplateCard.tsx`, or `src/pages/Templates.tsx`.
- Editing `src/styles/template-preview.css` or `src/styles/template-5.css`.
- Reviewing `Tanlangan` / `Yangi` showcase rails or the full `/shablonlar` catalogue grid.
- Adding a new film poster to `public/posters/` or a new recipe variant (`v-a..f`, `ph-circle/inset/full/none`).

## Non-negotiable card rules

1. **Zero badge/text collisions on compact cards.**
   - `RailCard` (`Templates.tsx`) must pass `showOpening={false}` to `<TemplatePreview>`. Put the opening method cleanly in `.rail-card__meta` (`{styleLabel(template)} · {opening.label}`).
   - Full `.tcard` cards keep opening flags outside the artwork (in `.tcard__flags`) or with guaranteed clearance above any top-aligned cover copy (`padding-top >= 32px`).
2. **Never frame posters with heavy dark boxes or chunky accent bars.**
   - Left editorial rules (`tprev--film-v-c`) stay `<= 3px`, never `12-18px`.
   - Inset mats (`tprev--film-ph-inset`) use `1px solid var(--tprev-line)` on `var(--tprev-paper)` with subtle shadow — never thick dark `padding` borders.
3. **Match ink strictly to its actual background surface.**
   - Pale posters (`ivory-arch.jpg`, `pink-oval.jpg`, `swann-garden.jpg`, `blush-envelope.jpg`, `ivory-botanical.jpg`) must NEVER put white text directly over bright image areas without either (a) a deep bottom scrim (`rgba(10, 8, 6, 0.62 -> 0.90)`) or (b) moving the copy onto solid `var(--tprev-paper)` with `var(--tprev-ink)` (`text-shadow: none`).
   - Variant `v-e` (top-aligned copy) must fall back to bottom paper copy inside `ph-circle` and `ph-inset` so text stays dark-on-light and never sits on bright borders.
4. **Keep dark palettes high-contrast.**
   - `.tprev--film.is-dark` sets `#f8f2e7` names, `#f0d9a0` kicker/ampersand, and `rgba(248, 242, 231, 0.78)` date.
5. **Test every poster visually — not by CSS theory.**
   - Some posters (`ivory-arch.jpg`) are mostly empty white center frames. Never squish a 9:16 empty arch into a floating circle on a grey gradient; frame it cleanly as a top arch on matching paper with typography below.

## Visual verification checklist (Playwright)

Capture and open with an image viewer before finishing:
1. `/shablonlar` at `1440x900` — inspect ALL 7 `Tanlangan` cards + visible `Yangi` cards.
2. `/shablonlar` at `390x844` — verify zero clipped badges, legible names, smooth horizontal rail snap.
3. Check `.tcard` grid cards below the rails (scroll down to inspect both image-based and video cards).
4. Confirm zero broken images (`naturalWidth === 0`), zero console errors, zero horizontal overflow (`scrollWidth <= innerWidth`).
