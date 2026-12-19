# Digital Invitation Studio — Template Catalog Audit

Date: December 2026

## Catalog size

- 121 templates across 11 event categories.
- 7 film families (`video-wedding-1..7`) with 14 family variations.
- 7 original phone-film templates (`video-wedding-1..7`).
- 1 interactive experience (`vintage-tv-story`).
- All template ids that existed before the cleanup are kept.

## Checks performed

`bun scripts/audit-templates.mjs` checks the built catalog for:

1. Duplicate template ids.
2. Duplicate `layout | palette | font | photo` combinations.
3. Duplicate display names.
4. Near-twins that share `layout | palette | photo` and differ only by typeface.

## Result

| Check | Before | After |
| --- | --- | --- |
| Templates | 121 | 121 |
| Duplicate ids | 0 | 0 |
| Duplicate layout/palette/font/photo | 0 | 0 |
| Duplicate display names | 6 | 0 |
| Near-twins (same layout/palette/photo) | 10 groups | 0 |

## Fixes made

- Gave the 6 duplicate-named templates unique names that match their design.
- Redesigned the later twin in each near-duplicate group with a different
  layout, palette, typeface or photo, so no template is a font-only copy:
  `arch-minimal-02`, `bitiruv-yol`, `bitiruv-universitet`, `cinematic-new-01`,
  `cinematic-new-02`, `embossed-wedding-01`, `embossed-wedding-02`,
  `interactive-03`, `mosaic-tong`, `sunnat-yigitlik`, `vintage-romance-01`,
  `vintage-romance-02`.
- Updated the catalog size shown in the page metadata from 106 to 121.

## Media and assets

- All 7 film posters exist in `public/posters/` and `dist/posters/`.
- All 7 phone films exist in `public/media/phones/` and `dist/media/phones/`.
- Intro films, cinematic stills, venue photos and the vintage TV room images
  exist under `public/images` and `public/media`.
- Fonts load from Google Fonts in `index.html` with local fallbacks.

## Notes

- The identity guard in `catalog.ts` remains as a safety net. After the fixes it
  no longer changes any template.
- Existing template ids were not changed or removed, so published invitations
  keep working.
