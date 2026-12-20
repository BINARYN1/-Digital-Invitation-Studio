# Template Regression Report

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Template Count

- Total templates: 211
- Unique template IDs: 211 (all unique)
- Pre-existing template families preserved without modification.

## 2. Identity Audit

- Run: `bun scripts/template-identity-audit.mjs`
- Result: 211/211 unique structural signatures.
- No two templates share the same palette, font, layout, ornament and opening.
- Each template owns its design defaults.

## 3. Registry Audit

- Run: `bun scripts/template-registry-audit.mjs`
- Result: 211 valid templates, 11 categories, 16 layouts, 84 palettes, 3 fonts, 21 styles.
- recipes: 211, component names: 16.
- No missing category, layout, palette, font or style.

## 4. Video / Opening Audit

- Run: `bun scripts/video-opening-audit.mjs`
- Result: 211 templates, 26 video templates, 185 image-based.
- Video assets: 8 (swanGarden, starryNight, ivoryBotanical, blushEnvelope,
  floralBirds, pinkOval, ivoryArch, gardenPath).
- Opening experiences used: floral=45, royal=31, vintage=28, envelope=25,
  minimal=19, botanical=19, editorial=19, book=11, cinematic=11, glass=3.
- No duplicate bottom film.
- Posters exist and are not shared across templates.

## 5. Editor State Audit

- Run: `bun scripts/editor-state-audit.mjs`
- Result: 211 x 211 switch pairs checked.
- Preserved: content, gallery, uploaded photos, film, cinematic, custom controls,
  sections, guests, RSVPs, views, host music.
- Template switching changes only template-owned design defaults.

## 6. Product Tests

- Run: `bun test tests/product-audits.test.ts`
- Result: 6/6 tests pass, 666 expect() calls.
- Tests cover: template registry, video mapping, editor template switching.

## 7. Per-Template Media Status

| Status | Count |
|--------|-------|
| Video templates with explicit mapping | 26 |
| Image templates with no video | 185 |
| Total video assets | 8 |
| Posters with naturalWidth > 0 | checked for all video templates |
| Unique structural signatures | 211/211 |

## 8. Notes

- Image-based templates intentionally keep their own cover photo. No video is
  requested.
- Film templates use explicit mappings from `src/lib/video-mapping.ts`.
- Composition distribution: portrait=77, editorial=54, full=29, arch=28, envelope=23.
- Opening experience distribution: floral=45, royal=31, vintage=28, envelope=25,
  minimal=19, botanical=19, editorial=19, book=11, cinematic=11, glass=3.
