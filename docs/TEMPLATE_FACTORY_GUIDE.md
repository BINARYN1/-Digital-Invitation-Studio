# Template Factory Guide

How to add and maintain invitation templates without breaking preview, publishing or mobile layout.

## Current architecture

- Registry and seeds: `src/lib/templates/catalog.ts` (categories, palettes, fonts, layouts, template seeds, `TEMPLATES`).
- Family and style metadata: `families.ts`, `styles.ts`, `identity.ts`.
- Shared preview and media resolution: `src/lib/templates/preview.ts`, `src/lib/designs.ts`, `src/lib/openings.ts`, `src/lib/opening-experiences.ts`.
- Canvas components: `src/components/invitation/InvitationCanvas.tsx`, `layouts.tsx`, `RecipeLayer.tsx` and the per-family files (`heritage`, `royal`, `handPainted`, `unusualShapes`, `pressedFlowers`, `waxSeal`, `luxuryPackaging`, `darkRomance`).
- Catalogue, detail and editor all read the same `Template` record and `previewVisual()`. The public page renders the same `InvitationCanvas` from the published snapshot.
- Inventory: `bun run scripts/template-inventory.ts` writes `docs/TEMPLATE_QUALITY_MATRIX.md`.

## Add a template

1. Choose the real category, layout, palette, font and photo. Do not reuse an existing full signature to create a colour-only copy.
2. Add a seed to `catalog.ts` (or the matching family seed file) with a unique kebab-case id, clear name, description, traits, `threeD` mode and optional explicit `style`.
3. Use an existing palette/font when it fits. Add a new palette only with readable contrast values (`paper`, `ink`, `muted`, `line`, `accent`, `surface`, `dark`).
4. Use only assets that exist in `public/images` or `public/media`. Add the poster for every video. Never invent a path.
5. If the template needs its own composition, add a recipe/component in the matching family module. Shared behaviour (RSVP, countdown, map, music, opening) stays shared.
6. Define the opening interaction and test it with reduced motion enabled.
7. Do not add gradients. Use solid colours, borders, lines and existing textures.
8. Run `bun run scripts/template-inventory.ts` and update the matrix.

## Required checks before a template enters the catalogue

- [ ] Unique id; no duplicate full or structural recipe signature.
- [ ] Valid category, layout, font and palette.
- [ ] Description and traits exist; no placeholder copy.
- [ ] Cover photo, posters, video and audio paths exist or are documented remote URLs.
- [ ] Preview and published snapshot use the same template, opening and media.
- [ ] Long Uzbek/Cyrillic/emoji names and long venue text do not overflow.
- [ ] Missing optional fields and missing user photos show a sensible fallback.
- [ ] Works at 320, 360, 390, 430, 768, 1024 and 1440 px with no horizontal overflow.
- [ ] Keyboard and touch access to open, close, RSVP and music controls.
- [ ] Reduced-motion mode does not block information.
- [ ] Existing host content, uploaded photos and chosen music survive a switch to this template.
- [ ] Visual review done by a person at desktop and mobile widths.
- [ ] `bun test tests`, typecheck, lint, build and Chromium E2E pass.

## Testing commands

```bash
bun test tests/templates.test.ts   # registry, assets, recipes, snapshot and switch invariants
bun run scripts/template-inventory.ts
bun test tests
npm run typecheck && npm run lint && npm run build
npx playwright test --project=chromium
```

## Known limits

- Automated checks do not score visual quality. Keep `Visual QA` as "Not reviewed" until a person inspects the template.
- 103 older templates have no explicit `style`; the catalogue derives one from palette or layout.
- 6 near-duplicate layout/palette/font groups need visual review (listed in the quality matrix).
- Fonts load from Google Fonts in `index.html`; Cyrillic/Uzbek glyph coverage was not visually audited.
