# Digital Invitation Studio — Architecture Overview

Date: 2026-12-21
Scope: current React 18 + TypeScript + Vite application. This document describes
how a template becomes an editor draft, a preview and a published guest
invitation, and where each responsibility lives.

## 1. System layers

| Layer | Main files | Responsibility |
|---|---|---|
| Template catalogue | `src/lib/templates/catalog.ts`, `families.ts`, `styles.ts`, `identity.ts`, `blueprint.ts`, `background.ts` | 211 templates: identity fields, recipe (`variant`, `typography`, `photoPlacement`, `ornament`, `opening`, section order, background pattern), categories, palettes, fonts, photos. |
| Video mapping | `src/lib/video-mapping.ts`, `src/lib/designs.ts` | 8 video assets, per-rendition posters, explicit 26-template video configs, `resolveInvitationVideo`, `resolveScrollFilm`. |
| Opening system | `src/lib/openings.ts`, `src/lib/opening-experiences.ts` | Physical scene (`book`, `envelope`, `curtain`, `floral`, `garden`, `plain`) and art-directed experience (`floral`, `royal`, `botanical`, `cinematic`, `editorial`, `vintage`, `minimal`, `book`, `envelope`, `glass`). |
| Motion | `src/lib/motion.ts`, `src/lib/useCinematicScroll.ts`, `src/lib/cinematic-sequence.ts` | GSAP presets, `gsap.context`, `ScrollTrigger`, reduced-motion/data-saver helpers; section reveal; one rAF clock for cover → opener → hero → details. |
| Invitation domain | `src/lib/invitation.ts`, `src/lib/types.ts`, `src/lib/media.ts`, `src/lib/music.ts`, `src/lib/event-timeline.ts` | Create/validate/clone invitations, template switching, default content/design, photo and media references, music selection, venues/program helpers. |
| State and persistence | `src/state/StudioContext.tsx`, `src/lib/cloud.ts`, `src/lib/storage.ts`, Supabase | Local storage + optional cloud sync for invitations, templates, guests, RSVPs, media library, account. |
| Print/canvas rendering | `src/components/invitation/InvitationCanvas.tsx` + layout components (`RecipeLayer`, family/style components) | Static invitation page used in editor preview, template detail card tab and legacy previews. |
| Experience rendering | `src/components/experience/CinematicIntro.tsx`, `CinematicOpening.tsx`, `InvitationExperience.tsx`, `src/components/three/InvitationOpener.tsx`, `CurtainReveal.tsx`, `ScrollFilm.tsx`, section components | Guest-facing cover, opener, hero film, content sections, RSVP, photo viewer, music/share controls. |
| Catalogue UI | `src/pages/Templates.tsx`, `TemplateDetail.tsx`, `TemplateCard.tsx`, `TemplatePreview.tsx`, `TemplatePreviewDialog.tsx` | Gallery, previews, detail facts, 3D/experience tabs, use/favourite actions. |
| Editor | `src/pages/Editor.tsx`, `src/components/media/MediaLibrary.tsx` | Content/design/media tabs, template switch, photos/gallery, film upload, music, design controls, save/publish/preview. |
| Public route | `src/pages/InvitationPublic.tsx` | Draft preview (`?preview=1`), published live view, guest tokens, sequence phases, music, RSVP submit, SEO/JSON-LD. |

## 2. Rendering flow

### Catalogue → template detail → editor

```
SEEDS / FAMILY_SEEDS / style collections
  → finalSeeds → TEMPLATES (Template[])
  → previewInvitation(template) → Invitation (preview_<id>)
  → TemplatePreview (film poster OR real InvitationCanvas on demand)
  → /shablon/:id
       card tab      → InvitationCanvas
       3D tab        → lazy BookScene / EnvelopeScene
       experience    → InvitationExperience embedded (hero film/poster visible)
  → "Use" → createInvitation(template) stored in StudioContext
  → /editor/:id
```

`TemplatePreview` uses `previewVisual(invitation).hasVideo`: only templates with
an explicit film mapping show the poster cover branch; every other template
renders its real page canvas. The same resolver feeds the detail facts, the
experience tab and the published page.

### Editor → preview → published page

```
Editor state (StudioContext draft)
  → InvitationCanvas keyed by draft.id:templateId:layout (print preview)
  → Preview link /i/<slug>?preview=1 (onClick saves first)
       → InvitationPublic reads local draft / cloud record
       → CinematicIntro (cover film/poster)
       → InvitationOpener (3D) or CurtainReveal (2D)
       → InvitationExperience (hero + sections + RSVP)
  → Publish (validation + cloud save) → status published
  → /i/<slug> liveView = published snapshot (publicViewOf)
```

`applyTemplateToInvitation` switches `templateId`, `design.layout`, `palette`,
`font`, `ornament` and `threeD` to the new template, and keeps host content:
`content`, uploaded `design.photos` entries, `design.film`, `design.cinematic`,
`design.custom`, explicit `design.sections`, guests, RSVPs, views and a
host-chosen music track. A default recommended track follows the new template.

## 3. Template resolution

- `TEMPLATES` is built from seeds in `src/lib/templates/catalog.ts`; each gets a
  palette object and `createdAt`.
- `recipeForTemplateId(id, layout)` in `identity.ts` deterministically derives
  the structural recipe (component/layout, variant, typography, photo
  placement, ornament, opening kind, section order, background pattern).
- `resolveOpening(invitation)` order: explicit `design.custom.opening` → recipe
  opening → palette fallback → stored `invitation.threeD` book/envelope → plain.
- `resolveOpeningExperience(invitation)` order: explicit template video config
  → explicit `design.custom.opening` → `cinematic-*` → `pack-*` → template
  `style` → recipe opening → palette fallback.
- `sectionPlan(invitation)` / `orderForScript` decide section order and
  visibility; `InvitationExperience` renders only enabled blocks with actual
  content (no empty sections).

## 4. Video resolution

`src/lib/video-mapping.ts` is the only asset/config registry:

- `VIDEO_ASSETS`: 8 assets (`swanGarden`, `starryNight`, `ivoryBotanical`,
  `blushEnvelope`, `floralBirds`, `pinkOval`, `ivoryArch`, `gardenPath`) with
  desktop/mobile source, desktop/mobile poster, ratio and focal position.
- `VIDEO_TEMPLATE_CONFIGS`: 26 explicit template rows (7 legacy
  `video-wedding-1..7`, 14 family variations, `cinematic-1..3`,
  `cinematic-new-1..2`) with `templateId`, `videoId`, `openingExperience`,
  `composition`, `overlay`, `typography`, `playback`, `fallback`.
- `resolveInvitationVideo(invitation)` in `designs.ts`:
  1. `cinematic.enabled === false` → image-based (`source: 'none'`).
  2. Host `design.film.src` or `design.cinematic` desktop/mobile source →
     custom opening film (`source: 'custom'`, ambient).
  3. Explicit template config → template film (`source: 'template'`).
  4. Any other template → image-based; composition derived from layout.
- `resolveScrollFilm(invitation, visual)` returns a bottom `ScrollFilm` source
  only when a template config explicitly sets `scrollFilm: true` and the hero
  has no film. No current template sets it, so host uploads and template films
  appear only in the opening/hero.

Consumers: `previewVisual`/`openingMeta` (`templates/preview.ts`),
`TemplatePreview`, `TemplateDetail` facts, `CinematicIntro`,
`CinematicOpening`, `InvitationExperience`. There is no hash or layout-based
film fallback.

## 5. Opening animation resolution

The arrival runs as one sequence (`useCinematicSequence`, `cinematic-sequence.ts`):

| Phase | Duration (desktop / compact) | Rendered by |
|---|---|---|
| `idle` / `cover` | until guest taps | `CinematicIntro`: matching film/poster behind names + open button; GSAP entrance preset |
| `opening` | 6000 / 4200 ms (controlled 3D) or 2D reveal timeline | `InvitationOpener` (lazy Three.js book/envelope, controlled progress) or `CurtainReveal` (2D GSAP reveal timeline for curtain/floral/garden) |
| `hold` / `handoff` | 450/300 + 1100/800 ms | card-to-hero transition CSS variables; `InvitationExperience` mounts with `reveal` steps |
| `reveal` | 900/700 ms per step | `CinematicOpening` GSAP type groups reveal; film present from phase start |
| `read` | — | page scroll unlocked; film scrubs (cinematic) or plays ambient while in view; `useCinematicScroll` animates sections |

`CinematicOpening` picks a composition by `visual.composition`:
`full`, `editorial`, `arch`, `envelope`, `portrait`. It plays the resolved
template/host film inside the composition (ambient loop or ScrollTrigger scrub),
uses the matching poster underneath, swaps to the poster when reduced motion,
data saver or video error, and pauses ambient video offscreen/hidden.

GSAP usage:
- `motionPreset(experience.motion)` → `MOTION_PRESETS` for cover, 2D reveal and
  hero type groups.
- `CinematicOpening`: one context for type entrance, one for scrub
  ScrollTrigger + subtle mount scale.
- `CurtainReveal`: one timeline per opening; `onComplete` hands over to the
  sequence.
- `useCinematicScroll`: section reveals via one GSAP context with
  ScrollTriggers, lightweight fallback for touch/save-data/low memory.
- Reduced motion: no video fetch/seek, no GSAP entrance (final states set
  immediately), quicker handover.

## 6. Data flow

```
Template (catalogue)
   ↓ createInvitation
Invitation {
  id, slug, templateId, status, content, design, music, threeD,
  guests, rsvps, views, createdAt, updatedAt, publishedAt, remoteId?
}
   ↓ StudioContext commit/save + optional Supabase cloud sync
Local storage / cloud row
   ↓ publish → publicViewOf(invitation)
Public page + editor + preview all read the same invitation record
```

- Content fields: names, date/time, venue/address, venues list, message (+ru/en),
  program, parents, dress code, gallery, gift card, contacts, closing, quiz.
- Design fields: layout, palette, font, uploaded `photos`, ornament, `sections`,
  `film`, `cinematic`, `custom` (type scale, align, spacing, border, image
  position, motion level, countdown, opening choice, focal/zoom, background,
  decorations).
- Media: direct URLs or `media:<id>` references resolved by `useMediaSrc` /
  `media.ts`; uploaded invitation film uses `design.film.src` and now becomes
  the opening hero film.
- RSVP: `RsvpCard` validates and calls `submitRsvp` in `InvitationPublic`;
  local/cloud persistence via StudioContext; guest token route
  `/i/:slug/g/:token`.

## 7. Known architectural limitations

- The app is a client-rendered SPA; SEO/JSON-LD is injected client-side.
- Three.js scenes are lazy-loaded; headless Chrome logs pre-existing
  `BufferGeometry.computeBoundingSphere(): Computed radius is NaN` warnings for
  some 3D book geometry. Real-browser 3D rendering was not re-validated beyond
  the existing 3D tab smoke checks.
- `public/media/intro-desktop.webm` is a different film from
  `intro-desktop.mp4` (terrace/couple vs garden path) and is intentionally not
  used as a fallback. It remains in `public/media`.
- No unit-test framework is installed; automated checks are Bun scripts under
  `scripts/` (`template-identity-audit.mjs`, `template-registry-audit.mjs`,
  `video-opening-audit.mjs`, `editor-state-audit.mjs`). Browser visual checks
  use a temporary Playwright script outside the repo and are not CI-gated.
- The legacy `.xp--film` CSS class is applied to every invitation page for
  historical style reasons; it does not indicate a film block and does not
  render a video.
- `.agents/skills` holds the project-local skills; `.claude/skills` contains
  symlinks to the three original skills only.
- The working tree contains unrelated pre-existing user changes
  (`TemplateCard.tsx`, `Templates.tsx`, `template-5.css`, `i18n-pages.ts`,
  untracked `TemplatePreviewDialog.tsx`, `backup/`, `docs/qa/`). They are
  preserved and not folded into this repair unless explicitly stated.
- Large video assets are committed under `public/media` (about 36 MB total);
  they are loaded on demand (cover hero only), not in gallery cards.
