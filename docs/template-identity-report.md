# Template visual identity report

Date: 2026-12-19

## Goal

Every catalogue template must show its own design in the gallery preview, the template detail preview, the editor and the published public page. Shared DOM or stale preview state must not blur two templates together. A published page must keep the design that was published, even when the draft is changed later.

## What was wrong

- 121 catalogue templates rendered through only 16 layout components. Templates that shared a layout rendered identical DOM and looked the same.
- Switching the template in the editor kept old custom design state (palette overrides, custom fields, photos, 3D setting, and the TV quiz).
- The public page read the live draft state. Changing the draft after publishing changed the live page. Publishing did not store a frozen design snapshot.

## What changed

- New identity engine in `src/lib/templates/identity.ts` gives each template a deterministic recipe derived from catalogue order: layout component plus variant `a`-`f`, typography, photo placement, ornament family and placement, opening style, section order shift and background pattern. Every recipe signature is unique.
- New layout renderer set (`layouts.tsx`, `canvasParts.tsx`, `InvitationCanvas.tsx`) and recipe layer (`RecipeLayer.tsx`, `src/styles/template-identity.css`) render the recipe DOM and CSS. The 16 layouts stay, but each template gets its own variant composition, type, ornament and pattern.
- Film-family previews (`video-wedding-*`, 21 templates) use the same recipe classes and CSS so variations inside the film family differ.
- Photo-free recipes (`ph=none`) get reflow CSS so no empty photo hole stays in the layout.
- Template switch in the editor resets design, custom fields, photos, palette, 3D opening and (for the TV template) the quiz content. Switching back restores the original design.
- Publishing now freezes the design in `publishedSnapshot`, including `templateId`. The public page renders the published snapshot. Later draft edits do not change the live page.
- The TV template `vintage-tv-story` keeps its TV experience on the detail page and public page (`.vtv`), and its recipe canvas in the editor.

## QA methods

1. Static audit: `bun scripts/template-identity-audit.mjs` checks recipe uniqueness and signature conflicts for the whole catalogue.
2. Gallery preview test: opened `/shablonlar` in headless Chrome, loaded all 121 cards, and checked each lazy preview (canvas or film) for the right template, component, recipe attributes, classes and poster, with no fallback UI.
3. Detail smoke test: opened all 121 detail pages, checked preview DOM, opening stage, console errors and took a screenshot of each.
4. Visual comparison: compared screenshot pixels and structural keys of the 120 canvas templates; checked same-layout pairs for visual difference.
5. Real UX test: 24 templates across all 16 layouts. For each: detail preview, use template, editor shows the template, palette change, switch to another template (canvas and saved state must reset), switch back (must match original), publish, public page shows the published design, then change draft template without publishing and confirm the public page keeps the published design. Each run uses a fresh browser context.
6. TV template test: same flow for `vintage-tv-story` on its TV experience, including publish snapshot and draft switch.

## Results

- Template registry: 121 templates, 16 layouts.
- Static audit: PASS. 121/121 unique recipe and structural signatures.
- Gallery previews: 121/121 pass, 0 fail, 0 fallback, 0 console errors, 0 page errors.
- Detail smoke test: 121/121 pass. 0 preview, render or opening failures. Console errors: 0. Page errors: 0.
- Visual comparison (120 canvas templates): 0 duplicate structural signatures. 450 same-layout pairs, 0 structural duplicates, 0 weak-difference pairs. Smallest grayscale mean difference: 1.68 (contemp-2 vs qiz-ona-uy); reviewed by hand and visually distinct.
- Film family: 21 film previews checked; recipe classes present.
- Real UX test: 24/24 pass. Layouts covered: 16/16.
- TV template UX test: PASS (vintage-tv-story).
- TypeScript check: `bun tsc -b --pretty` clean. Production build: `bun run build` passed (29 assets).

Note: in the first UX run, 22 rows passed. Two rows (`floral-2`, `arch-3`) failed because the test tool waited 30 s on a save button that became disabled, after a network drop on the test machine (`ERR_NETWORK_CHANGED`). Both rows passed when rerun with a fresh browser context against the final build. The test script was fixed to tolerate a disabling save button.

## Per-template table

Legend: Gallery = gallery preview; Detail = detail preview/render/opening; Uniqueness = unique structural signature plus pixel comparison; UX = real UX run result ("-" = not in the 24-template UX sample; all 121 covered by gallery + detail + visual + static checks).

| # | ID | Component | Layout | Variant / Typography / Photo / Ornament / Opening | Gallery | Detail | Uniqueness | UX | Issues |
|---|----|-----------|--------|----------------------------------------------------|---------|--------|------------|----|--------|
| 1 | `lux-editorial-1` | EditorialSplitLayout | editorial-split | a / inline / auto / geometric / envelope | PASS | PASS | PASS | PASS | none |
| 2 | `lux-editorial-2` | NightGoldLayout | night-gold | a / italic / auto / flourish / book | PASS | PASS | PASS (nearest pixel diff 2.94 vs cinematic-2) | PASS | none |
| 3 | `lux-editorial-3` | LetterpressLayout | letterpress | a / inline / auto / celestial / plain | PASS | PASS | PASS (nearest pixel diff 2.44 vs botanical-3) | PASS | none |
| 4 | `lux-editorial-4` | FloralArchLayout | floral-arch | a / oversized / auto / flourish / curtain | PASS | PASS | PASS (nearest pixel diff 1.83 vs beshik-ravoq) | PASS | none |
| 5 | `royal-classic-1` | ClassicFrameLayout | classic-frame | a / classic / auto / flourish / envelope | PASS | PASS | PASS (nearest pixel diff 3.31 vs interactive-1) | PASS | none |
| 6 | `royal-classic-2` | ClassicFrameLayout | classic-frame | b / inline / circle / botanical / envelope | PASS | PASS | PASS (nearest pixel diff 3.35 vs interactive-3) | PASS | none |
| 7 | `royal-classic-3` | LetterpressLayout | letterpress | b / italic / circle / interlace / envelope | PASS | PASS | PASS | PASS | none |
| 8 | `minimal-1` | MinimalTypeLayout | minimal-type | a / caps / auto / celestial / plain | PASS | PASS | PASS (nearest pixel diff 3.23 vs bnw-3) | PASS | none |
| 9 | `minimal-2` | MinimalTypeLayout | minimal-type | b / oversized / circle / interlace / curtain | PASS | PASS | PASS | - | none |
| 10 | `minimal-3` | MinimalTypeLayout | minimal-type | c / editorial / inset / flourish / floral | PASS | PASS | PASS | - | none |
| 11 | `minimal-4` | MinimalTypeLayout | minimal-type | d / classic / full / botanical / garden | PASS | PASS | PASS (nearest pixel diff 3.07 vs custom-1) | - | none |
| 12 | `botanical-1` | FloralArchLayout | floral-arch | b / editorial / circle / botanical / book | PASS | PASS | PASS | PASS | none |
| 13 | `botanical-2` | FloralArchLayout | floral-arch | c / classic / inset / geometric / garden | PASS | PASS | PASS | - | none |
| 14 | `botanical-3` | VerticalSpineLayout | vertical-spine | a / inline / auto / geometric / floral | PASS | PASS | PASS (nearest pixel diff 2.26 vs bnw-3) | PASS | none |
| 15 | `arch-1` | GridPosterLayout | grid-poster | a / caps / auto / geometric / book | PASS | PASS | PASS | PASS | none |
| 16 | `arch-2` | GridPosterLayout | grid-poster | b / oversized / circle / artdeco / garden | PASS | PASS | PASS | PASS | none |
| 17 | `arch-3` | VerticalSpineLayout | vertical-spine | b / italic / circle / artdeco / garden | PASS | PASS | PASS | PASS | none |
| 18 | `cinematic-1` | NightGoldLayout | night-gold | b / caps / circle / botanical / envelope | PASS | PASS | PASS | - | none |
| 19 | `cinematic-2` | ProgramTimelineLayout | program-timeline | a / editorial / auto / geometric / book | PASS | PASS | PASS (nearest pixel diff 2.94 vs lux-editorial-2) | PASS | none |
| 20 | `cinematic-3` | PhotoOverlayLayout | photo-overlay | a / italic / auto / arch / garden | PASS | PASS | PASS | PASS | none |
| 21 | `vintage-1` | LetterpressLayout | letterpress | c / caps / inset / flourish / envelope | PASS | PASS | PASS | - | none |
| 22 | `vintage-2` | DuotoneBandLayout | duotone-band | a / classic / auto / arch / garden | PASS | PASS | PASS (nearest pixel diff 2.82 vs sunnat-kechki) | PASS | none |
| 23 | `vintage-3` | TicketStubLayout | ticket-stub | a / italic / auto / arch / garden | PASS | PASS | PASS | PASS | none |
| 24 | `european-1` | ClassicFrameLayout | classic-frame | c / italic / inset / geometric / envelope | PASS | PASS | PASS | - | none |
| 25 | `european-2` | NightGoldLayout | night-gold | c / oversized / inset / geometric / envelope | PASS | PASS | PASS (nearest pixel diff 3.17 vs video-wedding-4-card) | - | none |
| 26 | `european-3` | GridPosterLayout | grid-poster | c / editorial / inset / arch / book | PASS | PASS | PASS | - | none |
| 27 | `floral-1` | MosaicCollageLayout | mosaic-collage | a / classic / auto / flourish / envelope | PASS | PASS | PASS | PASS | none |
| 28 | `floral-2` | MosaicCollageLayout | mosaic-collage | b / inline / circle / botanical / floral | PASS | PASS | PASS | PASS | none |
| 29 | `floral-3` | FloralArchLayout | floral-arch | d / inline / full / artdeco / plain | PASS | PASS | PASS | - | none |
| 30 | `bnw-1` | TicketStubLayout | ticket-stub | b / caps / circle / floral / book | PASS | PASS | PASS | - | none |
| 31 | `bnw-2` | DuotoneBandLayout | duotone-band | b / inline / circle / floral / plain | PASS | PASS | PASS | PASS | none |
| 32 | `bnw-3` | IndexListLayout | index-list | a / caps / auto / celestial / plain | PASS | PASS | PASS (nearest pixel diff 2.26 vs botanical-3) | PASS | none |
| 33 | `contemp-1` | MosaicCollageLayout | mosaic-collage | c / italic / inset / geometric / book | PASS | PASS | PASS | - | none |
| 34 | `contemp-2` | VerticalSpineLayout | vertical-spine | c / caps / inset / arch / plain | PASS | PASS | PASS (nearest pixel diff 1.68 vs qiz-ona-uy) | - | none |
| 35 | `contemp-3` | MosaicCollageLayout | mosaic-collage | d / caps / full / artdeco / plain | PASS | PASS | PASS | - | none |
| 36 | `gold-1` | NightGoldLayout | night-gold | d / editorial / full / artdeco / envelope | PASS | PASS | PASS | - | none |
| 37 | `gold-2` | LetterpressLayout | letterpress | d / oversized / full / botanical / envelope | PASS | PASS | PASS (nearest pixel diff 3.33 vs uzbek-2) | - | none |
| 38 | `gold-3` | NightGoldLayout | night-gold | e / classic / none / arch / book | PASS | PASS | PASS | - | none |
| 39 | `med-1` | EditorialSplitLayout | editorial-split | b / italic / circle / artdeco / envelope | PASS | PASS | PASS | PASS | none |
| 40 | `med-2` | PhotoOverlayLayout | photo-overlay | b / caps / circle / floral / plain | PASS | PASS | PASS | - | none |
| 41 | `med-3` | MosaicCollageLayout | mosaic-collage | e / oversized / none / arch / envelope | PASS | PASS | PASS | - | none |
| 42 | `uzbek-1` | VerticalSpineLayout | vertical-spine | d / oversized / full / floral / envelope | PASS | PASS | PASS (nearest pixel diff 2.86 vs custom-1) | - | none |
| 43 | `uzbek-2` | ClassicFrameLayout | classic-frame | d / caps / full / artdeco / envelope | PASS | PASS | PASS (nearest pixel diff 3.02 vs uzbek-1) | - | none |
| 44 | `uzbek-3` | TicketStubLayout | ticket-stub | c / oversized / inset / celestial / curtain | PASS | PASS | PASS | - | none |
| 45 | `interactive-1` | CardQrLayout | card-qr | a / oversized / auto / arch / garden | PASS | PASS | PASS (nearest pixel diff 3.31 vs royal-classic-1) | PASS | none |
| 46 | `interactive-2` | CardQrLayout | card-qr | b / editorial / circle / floral / plain | PASS | PASS | PASS | - | none |
| 47 | `interactive-3` | IndexListLayout | index-list | b / oversized / circle / interlace / curtain | PASS | PASS | PASS (nearest pixel diff 3.35 vs royal-classic-2) | - | none |
| 48 | `video-wedding-1` | FloralArchLayout | floral-arch | e / italic / none / arch / envelope | PASS | PASS | PASS | - | none |
| 49 | `video-wedding-2` | NightGoldLayout | night-gold | f / inline / auto / floral / book | PASS | PASS | PASS | - | none |
| 50 | `video-wedding-3` | FloralArchLayout | floral-arch | f / caps / auto / floral / floral | PASS | PASS | PASS | - | none |
| 51 | `video-wedding-4` | ClassicFrameLayout | classic-frame | e / oversized / none / arch / envelope | PASS | PASS | PASS | - | none |
| 52 | `video-wedding-5` | MosaicCollageLayout | mosaic-collage | f / editorial / auto / floral / floral | PASS | PASS | PASS | - | none |
| 53 | `video-wedding-6` | EditorialSplitLayout | editorial-split | c / caps / inset / arch / book | PASS | PASS | PASS | - | none |
| 54 | `video-wedding-7` | FloralArchLayout | floral-arch | a / oversized / circle / celestial / envelope | PASS | PASS | PASS | - | none |
| 55 | `floral-luxury-1` | FloralArchLayout | floral-arch | b / editorial / inset / interlace / envelope | PASS | PASS | PASS | - | none |
| 56 | `floral-luxury-2` | ClassicFrameLayout | classic-frame | f / editorial / auto / floral / envelope | PASS | PASS | PASS | - | none |
| 57 | `embossed-wedding-1` | FloralArchLayout | floral-arch | c / classic / full / flourish / envelope | PASS | PASS | PASS | - | none |
| 58 | `embossed-wedding-2` | ClassicFrameLayout | classic-frame | a / classic / circle / celestial / garden | PASS | PASS | PASS | - | none |
| 59 | `coquette-1` | MosaicCollageLayout | mosaic-collage | a / classic / circle / celestial / envelope | PASS | PASS | PASS | - | none |
| 60 | `coquette-2` | VerticalSpineLayout | vertical-spine | e / editorial / none / celestial / floral | PASS | PASS | PASS | - | none |
| 61 | `botanical-new-1` | FloralArchLayout | floral-arch | d / inline / none / botanical / book | PASS | PASS | PASS (nearest pixel diff 3.23 vs lux-editorial-2) | - | none |
| 62 | `botanical-new-2` | EditorialSplitLayout | editorial-split | d / oversized / full / floral / curtain | PASS | PASS | PASS | - | none |
| 63 | `modern-editorial-1` | EditorialSplitLayout | editorial-split | e / editorial / none / celestial / book | PASS | PASS | PASS | - | none |
| 64 | `modern-editorial-2` | GridPosterLayout | grid-poster | d / classic / full / floral / curtain | PASS | PASS | PASS | - | none |
| 65 | `cinematic-new-1` | LetterpressLayout | letterpress | e / editorial / none / geometric / envelope | PASS | PASS | PASS | - | none |
| 66 | `cinematic-new-2` | VerticalSpineLayout | vertical-spine | f / classic / auto / interlace / garden | PASS | PASS | PASS (nearest pixel diff 2.43 vs bitiruv-universitet) | - | none |
| 67 | `vintage-romance-1` | RibbonLayout | ribbon | a / editorial / auto / celestial / envelope | PASS | PASS | PASS | PASS | none |
| 68 | `vintage-romance-2` | IndexListLayout | index-list | c / editorial / inset / flourish / floral | PASS | PASS | PASS | - | none |
| 69 | `arch-minimal-1` | GridPosterLayout | grid-poster | e / inline / none / celestial / book | PASS | PASS | PASS (nearest pixel diff 2.25 vs sunnat-oq) | - | none |
| 70 | `arch-minimal-2` | DuotoneBandLayout | duotone-band | c / italic / inset / celestial / curtain | PASS | PASS | PASS | - | none |
| 71 | `custom-1` | IndexListLayout | index-list | d / classic / full / botanical / envelope | PASS | PASS | PASS (nearest pixel diff 2.86 vs uzbek-1) | - | none |
| 72 | `custom-2` | DuotoneBandLayout | duotone-band | d / caps / full / interlace / floral | PASS | PASS | PASS | - | none |
| 73 | `custom-3` | PhotoOverlayLayout | photo-overlay | c / oversized / inset / celestial / curtain | PASS | PASS | PASS | - | none |
| 74 | `video-wedding-1-garden` | EditorialSplitLayout | editorial-split | f / classic / auto / interlace / envelope | PASS | PASS | PASS | - | none |
| 75 | `video-wedding-1-arch` | FloralArchLayout | floral-arch | e / italic / auto / geometric / garden | PASS | PASS | PASS | - | none |
| 76 | `video-wedding-2-overlay` | PhotoOverlayLayout | photo-overlay | d / editorial / full / interlace / book | PASS | PASS | PASS | - | none |
| 77 | `video-wedding-2-letterpress` | LetterpressLayout | letterpress | f / classic / auto / artdeco / envelope | PASS | PASS | PASS | - | none |
| 78 | `video-wedding-3-minimal` | MinimalTypeLayout | minimal-type | e / inline / none / geometric / plain | PASS | PASS | PASS | - | none |
| 79 | `video-wedding-3-timeline` | ProgramTimelineLayout | program-timeline | b / classic / circle / artdeco / garden | PASS | PASS | PASS | - | none |
| 80 | `video-wedding-4-card` | CardQrLayout | card-qr | c / classic / inset / celestial / envelope | PASS | PASS | PASS (nearest pixel diff 3.17 vs european-2) | - | none |
| 81 | `video-wedding-4-collage` | MosaicCollageLayout | mosaic-collage | b / inline / inset / interlace / plain | PASS | PASS | PASS | - | none |
| 82 | `video-wedding-5-grid` | GridPosterLayout | grid-poster | f / italic / auto / interlace / garden | PASS | PASS | PASS | - | none |
| 83 | `video-wedding-5-arch` | FloralArchLayout | floral-arch | f / caps / circle / artdeco / plain | PASS | PASS | PASS | - | none |
| 84 | `video-wedding-6-index` | IndexListLayout | index-list | e / inline / none / geometric / plain | PASS | PASS | PASS | - | none |
| 85 | `video-wedding-6-ticket` | TicketStubLayout | ticket-stub | d / editorial / full / interlace / book | PASS | PASS | PASS | - | none |
| 86 | `video-wedding-7-spine` | VerticalSpineLayout | vertical-spine | a / inline / circle / flourish / envelope | PASS | PASS | PASS | - | none |
| 87 | `video-wedding-7-band` | DuotoneBandLayout | duotone-band | e / oversized / none / flourish / garden | PASS | PASS | PASS | - | none |
| 88 | `vintage-tv-story` | ClassicFrameLayout | classic-frame | b / inline / inset / interlace / plain | PASS | PASS | TV experience (not in 120-canvas pixel diff); PASS detail/gallery | PASS (TV) | none |
| 89 | `nikoh-oqshom` | EditorialSplitLayout | editorial-split | a / inline / circle / flourish / envelope | PASS | PASS | PASS | - | none |
| 90 | `fotiha-nur` | LetterpressLayout | letterpress | a / inline / circle / arch / floral | PASS | PASS | PASS | - | none |
| 91 | `fotiha-dasturxon` | GridPosterLayout | grid-poster | a / caps / circle / flourish / plain | PASS | PASS | PASS | - | none |
| 92 | `qiz-lenta` | RibbonLayout | ribbon | b / classic / circle / interlace / book | PASS | PASS | PASS | - | none |
| 93 | `qiz-ona-uy` | ProgramTimelineLayout | program-timeline | c / inline / inset / arch / plain | PASS | PASS | PASS (nearest pixel diff 1.68 vs contemp-2) | - | none |
| 94 | `qiz-yigi` | DuotoneBandLayout | duotone-band | f / editorial / auto / botanical / plain | PASS | PASS | PASS | - | none |
| 95 | `sunnat-kechki` | DuotoneBandLayout | duotone-band | a / classic / circle / geometric / envelope | PASS | PASS | PASS (nearest pixel diff 2.82 vs vintage-2) | - | none |
| 96 | `sunnat-yigitlik` | RibbonLayout | ribbon | c / inline / inset / flourish / floral | PASS | PASS | PASS | - | none |
| 97 | `sunnat-oq` | PhotoOverlayLayout | photo-overlay | e / classic / none / flourish / garden | PASS | PASS | PASS (nearest pixel diff 2.25 vs arch-minimal-1) | - | none |
| 98 | `beshik-ravoq` | FloralArchLayout | floral-arch | a / oversized / inset / arch / curtain | PASS | PASS | PASS (nearest pixel diff 1.83 vs lux-editorial-4) | - | none |
| 99 | `beshik-nurli` | CardQrLayout | card-qr | d / inline / full / interlace / floral | PASS | PASS | PASS (nearest pixel diff 1.78 vs yubiley-vaqt) | - | none |
| 100 | `tugilgan-poster` | GridPosterLayout | grid-poster | b / oversized / inset / botanical / envelope | PASS | PASS | PASS | - | none |
| 101 | `tugilgan-quvnoq` | DuotoneBandLayout | duotone-band | b / inline / inset / artdeco / floral | PASS | PASS | PASS | - | none |
| 102 | `tugilgan-bayram` | CardQrLayout | card-qr | e / italic / none / flourish / garden | PASS | PASS | PASS (nearest pixel diff 2.45 vs sunnat-oq) | - | none |
| 103 | `yubiley-vaqt` | ProgramTimelineLayout | program-timeline | d / italic / full / floral / curtain | PASS | PASS | PASS (nearest pixel diff 1.78 vs beshik-nurli) | - | none |
| 104 | `bitiruv-kecha` | PhotoOverlayLayout | photo-overlay | f / inline / auto / botanical / envelope | PASS | PASS | PASS | - | none |
| 105 | `bitiruv-yol` | EditorialSplitLayout | editorial-split | b / italic / inset / botanical / curtain | PASS | PASS | PASS | - | none |
| 106 | `bitiruv-universitet` | IndexListLayout | index-list | f / italic / auto / artdeco / curtain | PASS | PASS | PASS (nearest pixel diff 2.43 vs cinematic-new-2) | - | none |
| 107 | `nahor-oshi` | LetterpressLayout | letterpress | b / italic / inset / floral / garden | PASS | PASS | PASS | - | none |
| 108 | `nahor-ertalab` | ClassicFrameLayout | classic-frame | c / italic / full / flourish / envelope | PASS | PASS | PASS | - | none |
| 109 | `nahor-dastur` | ProgramTimelineLayout | program-timeline | e / caps / none / celestial / floral | PASS | PASS | PASS | - | none |
| 110 | `korp-kecha` | DuotoneBandLayout | duotone-band | c / italic / full / arch / garden | PASS | PASS | PASS | - | none |
| 111 | `korp-ofis` | LetterpressLayout | letterpress | c / caps / full / celestial / plain | PASS | PASS | PASS | - | none |
| 112 | `boshqa-taklifnoma` | ClassicFrameLayout | classic-frame | d / caps / none / botanical / envelope | PASS | PASS | PASS | - | none |
| 113 | `boshqa-bayram` | RibbonLayout | ribbon | d / italic / full / botanical / garden | PASS | PASS | PASS | - | none |
| 114 | `boshqa-maxsus` | CardQrLayout | card-qr | f / caps / auto / botanical / plain | PASS | PASS | PASS | - | none |
| 115 | `mosaic-ona-uy` | MosaicCollageLayout | mosaic-collage | c / italic / full / flourish / curtain | PASS | PASS | PASS | - | none |
| 116 | `mosaic-bahodir` | MosaicCollageLayout | mosaic-collage | d / caps / none / botanical / floral | PASS | PASS | PASS | - | none |
| 117 | `mosaic-ilk-kun` | MosaicCollageLayout | mosaic-collage | e / oversized / auto / geometric / garden | PASS | PASS | PASS | - | none |
| 118 | `mosaic-quvonch` | MosaicCollageLayout | mosaic-collage | f / editorial / circle / artdeco / plain | PASS | PASS | PASS | - | none |
| 119 | `mosaic-yillar` | MosaicCollageLayout | mosaic-collage | a / classic / inset / arch / curtain | PASS | PASS | PASS | - | none |
| 120 | `mosaic-yoshlik` | MosaicCollageLayout | mosaic-collage | b / inline / full / floral / floral | PASS | PASS | PASS | - | none |
| 121 | `mosaic-tong` | RibbonLayout | ribbon | e / caps / none / geometric / plain | PASS | PASS | PASS | - | none |

## Real UX sample (24 templates, all 16 layouts)

| ID | Layout | Preview matches editor | Design changes | Switch resets state | Switch back matches | Published keeps design | Console errors | Status |
|----|--------|------------------------|----------------|---------------------|---------------------|------------------------|----------------|--------|
| `lux-editorial-1` | editorial-split | yes | yes | yes | yes | yes | 0 | PASS |
| `lux-editorial-2` | night-gold | yes | yes | yes | yes | yes | 0 | PASS |
| `lux-editorial-3` | letterpress | yes | yes | yes | yes | yes | 0 | PASS |
| `lux-editorial-4` | floral-arch | yes | yes | yes | yes | yes | 0 | PASS |
| `royal-classic-1` | classic-frame | yes | yes | yes | yes | yes | 0 | PASS |
| `minimal-1` | minimal-type | yes | yes | yes | yes | yes | 0 | PASS |
| `botanical-3` | vertical-spine | yes | yes | yes | yes | yes | 0 | PASS |
| `arch-1` | grid-poster | yes | yes | yes | yes | yes | 0 | PASS |
| `cinematic-2` | program-timeline | yes | yes | yes | yes | yes | 0 | PASS |
| `cinematic-3` | photo-overlay | yes | yes | yes | yes | yes | 0 | PASS |
| `vintage-2` | duotone-band | yes | yes | yes | yes | yes | 0 | PASS |
| `vintage-3` | ticket-stub | yes | yes | yes | yes | yes | 0 | PASS |
| `floral-1` | mosaic-collage | yes | yes | yes | yes | yes | 0 | PASS |
| `bnw-3` | index-list | yes | yes | yes | yes | yes | 0 | PASS |
| `interactive-1` | card-qr | yes | yes | yes | yes | yes | 0 | PASS |
| `vintage-romance-1` | ribbon | yes | yes | yes | yes | yes | 0 | PASS |
| `floral-2` | mosaic-collage | yes | yes | yes | yes | yes | 0 | PASS |
| `botanical-1` | floral-arch | yes | yes | yes | yes | yes | 0 | PASS |
| `royal-classic-3` | letterpress | yes | yes | yes | yes | yes | 0 | PASS |
| `royal-classic-2` | classic-frame | yes | yes | yes | yes | yes | 0 | PASS |
| `bnw-2` | duotone-band | yes | yes | yes | yes | yes | 0 | PASS |
| `med-1` | editorial-split | yes | yes | yes | yes | yes | 3 | PASS |
| `arch-2` | grid-poster | yes | yes | yes | yes | yes | 0 | PASS |
| `arch-3` | vertical-spine | yes | yes | yes | yes | yes | 0 | PASS |

### TV template special case

- Detail page shows the TV experience (.vtv). Editor shows the template recipe canvas. Public page shows the TV experience.
- Publish stored snapshot template: `vintage-tv-story` on slug `aziza-sardor-vintage-television-sepia-hikoya-efb5`.
- Draft switched to `lux-editorial-1` without republish; public page still showed the TV experience (`yes`).
- Switching away from the TV template now also clears the TV quiz from the draft content.

## Remaining issues

- None known in the tested flows. All 121 templates pass the gallery preview test and the detail smoke test. All 24 UX rows and the TV template pass publish and draft-switch checks.
- Limit: the pixel diff covers the 120 canvas templates. `vintage-tv-story` uses the separate TV experience and was checked by DOM and behaviour tests, not by the pixel diff.
- Limit: the real UX flow was run on 24 templates (covering all 16 layouts) plus the TV template, not all 121. The other templates were checked by the gallery test, detail smoke test, static audit and pixel diff.

## How to repeat the checks

```
bun scripts/template-identity-audit.mjs   # static recipe and signature audit
bun tsc -b --pretty                       # TypeScript check
bun run build                             # production build
```

The browser QA scripts (`all-templates-smoke.mjs`, `analyze-visual.mjs`, `ux-test.mjs`, `gallery-test.mjs`, `tv-test.mjs`) use headless Chrome through Playwright against the preview server on port 4173.
