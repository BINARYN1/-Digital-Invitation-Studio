# Template Art Direction Audit

Date: 2026-12-21
Scope: all 211 templates in `src/lib/templates/catalog.ts` after the video,
opening-experience and editor-switch repairs.

## Findings before the repair

- Template identity (palette, font, layout, recipe) already existed, and the
  identity audit showed 211/211 unique structural signatures. It was not the
  main source of the "identical templates" complaint.
- The generic feel came from the rendering layer:
  - every non-film-family template was forced onto one universal film;
  - every film used one 9:16 mount regardless of the film's aspect ratio;
  - the bottom `ScrollFilm` block repeated host-uploaded videos;
  - only six physical openings existed and several rendered the same CSS
    reveal; there was no art-directed opening experience layer;
  - the editor reset photos, film, custom controls and sections on template
    switch, so templates were often tested with default content only.
- Template cards showed a poster only for the seven family prefixes; cinematic
  video templates fell back to a canvas card.

## What changed

1. **Explicit art-directed film mapping** for 26 templates
   (`src/lib/video-mapping.ts`, `docs/VIDEO-DESIGN-MATRIX.md`). The other 185
   templates are intentionally image-based and keep their own cover photo.
2. **Five hero compositions** chosen by the footage, not by one universal
   layout: `full` (29 templates), `editorial` (54), `arch` (28), `envelope`
   (23), `portrait` (77).
3. **Ten opening experiences** with separate GSAP motion presets
   (`src/lib/opening-experiences.ts`, `src/lib/motion.ts`). Motion is no longer
   one fade for every template.
4. **Opening film is part of the scene**: cover, opener and hero share the same
   resolved film/poster; ambient films pause offscreen, scrub films follow
   scroll, and reduced-motion/save-data/error states use the matching poster.
5. **Flat-colour visual discipline**: new composition CSS uses paper, hairlines,
   flat translucent scrims and one gold/light accent; no new gradient fills or
   heavy blur filters were added. Existing legacy gradients were left untouched.
6. **Readable controls on dark palettes**: fixed `.xp--film .xp-btn--solid`
   to pair text with `--xp-paper` instead of hard-coded light text (which
   produced low contrast on dark forest/night templates).
7. **Editor template switching preserves host art**: uploaded photos, film,
   cinematic overrides, custom controls, decorations, explicit sections and a
   chosen music track survive switching; only template-owned design defaults
   change.
8. **Gallery/detail/public consistency**: all three use
   `resolveInvitationVideo`; film cards use the real first-frame poster and
   detail facts list the opening experience and film name.

## Style coverage (21 styles, 211 templates)

| Family (brief) | Project styles (template count) | Opening experience bias |
|---|---|---|
| A. Classic luxury | Classical (25) | royal / envelope / book |
| B. Editorial modern | Editorial (17), Minimal luxury (17), Shapes & editorial (8), Typography First (8), Architectural (3) | editorial / minimal / glass |
| C. Botanical | Botanical (7), Four Seasons (12), Pressed Flowers (8) | botanical / floral |
| D. Vintage | Vintage (11), Wax & Stationery (8), Immersive Story (6) | vintage / envelope |
| E. Minimal | Minimal luxury (17), parts of Classical/Minimal | minimal / line |
| F. Architectural | Architectural (3), Shapes & editorial (8) | editorial / glass |
| G. Romantic | Romantic (12), Floral (4), Hand-painted (8) | floral / botanical |
| H. Cinematic | Cinematic (22), Dark Romance (8) | cinematic / royal |
| I. Traditional Uzbek | Uzbek heritage (8), Modern cultural (3) | vintage / royal |
| J. Artistic handmade | Hand-painted (8), Pressed Flowers (8), Wax & Stationery (8) | floral / vintage / paper |
| K. Royal | Royal Palace (8), Classical (25) | royal / book / envelope |
| L. Contemporary fashion | Luxury Packaging (8), Typography First (8), Editorial (17), Shapes (8) | glass / editorial / vintage |

## Opening experience distribution (211 templates)

| Experience | Templates | Motion preset |
|---|---|---|
| floral | 45 | bloom |
| royal | 31 | crown |
| vintage | 28 | paper |
| envelope | 25 | flap |
| minimal | 19 | line |
| botanical | 19 | drift |
| editorial | 19 | type |
| book | 11 | page |
| cinematic | 11 | cinematic |
| glass | 3 | glass |

Physical opening scenes (`resolveOpening`): envelope 59, garden 35, book 34,
plain 32, curtain 26, floral 25. These remain compatible with the 3D scenes
and the existing identity audit; nothing was deleted or simplified away.

## Composition distribution (211 templates)

| Composition | Templates |
|---|---|
| portrait | 77 |
| editorial | 54 |
| full | 29 |
| arch | 28 |
| envelope | 23 |

## Video vs image decision

- **26 film templates**: 7 legacy `video-wedding-1..7`, 14 named family
  variations, `cinematic-1..3`, `cinematic-new-1..2`.
- **185 image-based templates**: no video request; own cover photo in a
  composition matched to their layout. This preserves image-based art
  direction instead of forcing an unrelated film into it.

## Remaining art-direction limits

- Per-template bespoke illustrations or new photography were not generated;
  existing photos, palettes, fonts and video assets were used without
  replacement.
- The static `InvitationCanvas` is the print invitation; the guest opening is a
  separate film/opening experience. Editor uses the public preview link for an
  exact film check.
- Existing legacy CSS files still contain older gradient tokens for untouched
  templates; new rules in `src/styles/opening-film.css` avoid new gradients.
- Full visual inspection covered representative templates of every composition
  and opening type at 360–1440 px, not all 211 templates pixel-by-pixel.

## Verification

- `bun scripts/template-identity-audit.mjs` — 211/211 unique structural
  signatures.
- `bun scripts/template-registry-audit.mjs` — 211 valid templates, 21 styles,
  16 layouts, 84 palettes, media paths, openings and preview mappings valid.
- `bun scripts/video-opening-audit.mjs` — 26 video templates, 8 assets, 185
  image-based, no duplicate bottom film, posters exist and are not shared.
- Visual screenshots inspected: starry night full, swan arch, blush envelope,
  floral birds overlay strip, garden-path editorial (desktop + phone),
  botanical image hero, page bottoms and RSVP confirmation.
