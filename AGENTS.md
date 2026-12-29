# AGENTS.md — Digital Invitation Studio

Project instructions for future coding agents (Freebuff, Claude, Codex, etc.).
Read this file before editing the invitation rendering system.

## Project

Premium digital invitation platform: React 18 + TypeScript + Vite, Supabase,
Three.js (`@react-three/fiber`), GSAP 3, Lenis, React Router. Catalogue of 211
templates, print-style `InvitationCanvas` previews, 3D/2D openings, guest
experience (`InvitationExperience`), public invitation route (`/i/:slug`),
editor (`/editor`), template detail (`/shablon/:id`).

## Mandatory skill lookup before editing invitation rendering

Before changing template rendering, openings, video mapping, posters, GSAP
motion, hero compositions, gallery previews or public invitations, **read the
relevant skill files** in `.agents/skills/`:

| If you touch… | Read |
|---|---|
| GSAP timelines, opening motion, ScrollTrigger, reduced motion | `.agents/skills/gsap-motion-design/SKILL.md` |
| Video assets, posters, sources, hero film placement, duplicates, uploads | `.agents/skills/cinematic-video-integration/SKILL.md` |
| Template design, palette/type/composition, film choice, opening style | `.agents/skills/invitation-art-direction/SKILL.md` |
| Wedding-specific design directions, opening, content | `.agents/skills/wedding-experience-design/SKILL.md` |
| Uzbek cultural invitation collection, art direction, typography | `.agents/skills/uzbek-cultural-invitation/SKILL.md` |
| Advanced invitation editor UX, layout, tools, state, autosave | `.agents/skills/advanced-invitation-editor/SKILL.md` |
| Invitation music and audio experience, player, rights | `.agents/skills/music-audio-experience/SKILL.md` |
| Photography and gallery experience, image presentation | `.agents/skills/photography-gallery/SKILL.md` |
| Invitation animation and interaction library, reusable patterns | `.agents/skills/animation-interaction-library/SKILL.md` |
| Security, authentication and data protection | `.agents/skills/security-authentication/SKILL.md` |
| Payments, subscriptions and premium access | `.agents/skills/payments-subscriptions/SKILL.md` |
| Analytics and product intelligence | `.agents/skills/analytics-product-intelligence/SKILL.md` |
| Notifications and communication | `.agents/skills/notifications-communication/SKILL.md` |
| Creative content studio | `.agents/skills/creative-content-studio/SKILL.md` |
| Template preview system | `.agents/skills/template-preview-system/SKILL.md` |
| Template recommendation | `.agents/skills/template-recommendation/SKILL.md` |
| Design token theme | `.agents/skills/design-token-theme/SKILL.md` |
| Form validation engine | `.agents/skills/form-validation-engine/SKILL.md` |
| File upload & storage | `.agents/skills/file-upload-storage/SKILL.md` |
| Event timeline & schedule | `.agents/skills/event-timeline-schedule/SKILL.md` |
| Location map & experience | `.agents/skills/location-map-experience/SKILL.md` |
| Countdown experience | `.agents/skills/countdown-experience/SKILL.md` |
| PWA & installable | `.agents/skills/pwa-installable/SKILL.md` |
| Email communication | `.agents/skills/email-communication/SKILL.md` |
| Template versioning | `.agents/skills/template-versioning/SKILL.md` |
| Editor sync | `.agents/skills/editor-sync/SKILL.md` |
| Visual regression testing | `.agents/skills/visual-regression-testing/SKILL.md` |
| DB architecture | `.agents/skills/db-architecture/SKILL.md` |
| User onboarding | `.agents/skills/user-onboarding/SKILL.md` |
| Photography and gallery experience, image presentation | `.agents/skills/photography-gallery/SKILL.md` |
| Template creation engine, config, validation, developer documentation | `.agents/skills/template-creation-engine/SKILL.md` |
| Template regression validation | `.agents/skills/template-regression-qa/SKILL.md` |
| Video rendering debugging | `.agents/skills/video-rendering-debugging/SKILL.md` |
| React state synchronization | `.agents/skills/react-state-debugging/SKILL.md` |
| Responsive visual QA | `.agents/skills/responsive-visual-qa/SKILL.md` |
| GSAP lifecycle and cleanup | `.agents/skills/gsap-lifecycle-qa/SKILL.md` |
| Media asset validation | `.agents/skills/media-asset-validation/SKILL.md` |
| Public invitation testing end-to-end | `.agents/skills/public-invitation-testing/SKILL.md` |
| Editor consistency across switches | `.agents/skills/editor-consistency-testing/SKILL.md` |
| Accessibility / contrast / reduced motion / keyboard | `.agents/skills/accessibility/SKILL.md` |
| Performance / bundle / media loading | `.agents/skills/frontend-performance-qa/SKILL.md` |
| Frontend performance measurement | `.agents/skills/frontend-performance-qa/SKILL.md` |
| React/TypeScript architecture and state | `.agents/skills/vercel-react-best-practices/SKILL.md` |
| React architecture, resolver ownership, keys, state reset, error boundaries | `.agents/skills/senior-react-architecture/SKILL.md` |
| Premium visual craft across gallery/detail/editor/public UI | `.agents/skills/premium-ui-art-direction/SKILL.md` |
| Editor state, template switching, preview link, media/film upload, publish | `.agents/skills/invitation-editor-engineering/SKILL.md` |
| Media loading, lazy posters, video preload/autoplay limits, measurement | `.agents/skills/media-performance/SKILL.md` |
| Browser screenshot regression, viewports, console/overflow checks | `.agents/skills/visual-regression-testing/SKILL.md` |
| Release gate, secrets, Supabase safety, git staging, push reporting | `.agents/skills/production-readiness/SKILL.md` |
| Final release gate and checklist | `.agents/skills/production-release-checklist/SKILL.md` |
| Template cards, rail previews, poster framing, light/dark card contrast | `.agents/skills/template-card-visual-craft/SKILL.md` |
| Hero scrims, nav/header controls, fact-sheet coherence, uz/ru/en microcopy | `.agents/skills/editorial-ux-polish/SKILL.md` |
| Mobile layouts (360–430 px), preview toolbars, rail clipping, visual QA | `.agents/skills/mobile-invitation-polish/SKILL.md` |

`docs/DEVELOPMENT-SKILLS.md` maps tasks to skills and describes the standard
workflow. There are 131 project skills in `.agents/skills/`:
`accessibility`, `performance-optimization`, `vercel-react-best-practices`
(existing, preserved) plus `gsap-motion-design`,
`cinematic-video-integration`, `invitation-art-direction`,
`template-regression-qa`, `video-rendering-debugging`,
`react-state-debugging`, `responsive-visual-qa`,
`gsap-lifecycle-qa`, `media-asset-validation`,
`public-invitation-testing`, `editor-consistency-testing`,
`frontend-performance-qa`, `production-readiness`, `production-release-checklist`,
`wedding-experience-design`,
`product-architecture`, `user-journey-design`, `template-discovery`,
`advanced-invitation-editor`, `autosave-and-persistence`, `user-dashboard`,
`admin-dashboard`,
`template-management`, `media-library-management`,
`internationalization`, `seo-and-social-sharing`, `rsvp-management`,
`supabase-data-security`, `production-product-qa`,
`creative-art-direction`, `realistic-material-design`, `advanced-typography`,
`cinematic-scene-design`, `threejs-experience-engineering`,
`gsap-scene-orchestration`, `video-scene-integration`,
`interactive-paper-design`, `mobile-visual-engineering`,
`webgl-performance`, `visual-composition-qa`,
`luxury-3d-opening`,
`video-cinematography`,
`uzbek-cultural-invitation`,
`advanced-invitation-editor`,
`product-ux-engineering`, `invitation-content-design`, `media-asset-engineering`,
`react-editor-engineering`, `responsive-quality-assurance`,
`advanced-invitation-editor`,
`music-audio-experience`,
`photography-gallery`,
`animation-interaction-library`,
`security-authentication`,
`payments-subscriptions`,
`analytics-product-intelligence`,
`notifications-communication`,
`creative-content-studio`,
`template-preview-system`,
`template-recommendation`,
`design-token-theme`,
`form-validation-engine`,
`file-upload-storage`,
`event-timeline-schedule`,
`location-map-experience`,
`countdown-experience`,
`pwa-installable`,
`email-communication`,
`template-versioning`,
`editor-sync`,
`visual-regression-testing`,
`db-architecture`,
`user-onboarding`,
`project-architecture`, `premium-art-direction`, `template-engineering`,
`cinematic-video`, `gsap-animation`, `invitation-editor`,
`media-management`, `react-performance`, `seo-social-sharing`,
`supabase-security`, `responsive-design`, `accessibility-qa`,
`visual-regression`, `production-release`,
`creative-composition-engine`, `interactive-invitations`, `template-personalization`,
`invitation-quality-checks`, `media-experience`, `invitation-versioning`,
`collaborative-workflows`, `creative-platform-qa`,
`creator-marketplace`,
`event-day-management`,
`invitation-lifecycle`,
`ai-creative-director`,
`multi-tenant`,
`design-system`,
`cinematic-video`,
`asset-ownership`,
`backup-recovery`,
`observability`,
`support-ecosystem`,
`rights-management`,
`personalization`,
`guestbook`,
`url-infrastructure`,
`workflow-automation`,
`production-release-engineering`.
Do not delete or overwrite existing skills.

## Rendering architecture — do not bypass

- **One video resolver:** `resolveInvitationVideo(invitation)` in
  `src/lib/designs.ts` (data in `src/lib/video-mapping.ts`). It is the single
  source of truth for gallery, template detail, editor preview, public cover,
  opening hero and published invitation. Never add a per-view video fallback.
- **Explicit mapping only:** `VIDEO_TEMPLATE_CONFIGS` lists the 26 video-enabled
  templates (`video-wedding-1..7`, 14 named film-family variations,
  `cinematic-1..3`, `cinematic-new-1..2`). No hash or layout-based video
  assignment. Templates not listed are image-based.
- **Film lives in the opening:** `CinematicIntro` (cover) and
  `CinematicOpening` (hero) play the resolved film inside a composition
  (`full`, `editorial`, `arch`, `envelope`, `portrait`). Do not append a video
  as a generic section at the bottom.
- **One rendering rule for bottom film:** `resolveScrollFilm(invitation, visual)`
  returns `null` for host uploads and every current template. `ScrollFilm`
  remains only for a template that explicitly requests `scrollFilm: true` while
  the hero has no film. Do not use absolute CSS hacks to hide duplicates.
- **Opening experiences:** `src/lib/opening-experiences.ts` maps identity to one
  of 10 typed experiences (`floral`, `royal`, `botanical`, `cinematic`,
  `editorial`, `vintage`, `minimal`, `book`, `envelope`, `glass`) with a GSAP
  motion preset. Keep the physical scene (`resolveOpening` → `OpeningKind`) and
  the experience layer separate.
- **GSAP only, scoped, finite:** all new motion uses `gsap.context()` and
  cleanup; no uncontrolled infinite tweens; no leaked `ScrollTrigger`s or
  listeners; respect `prefers-reduced-motion` and `navigator.connection.saveData`.
- **Flat colour for new CSS:** do not add gradient fills or heavy blur for new
  invitation visuals; use flat scrims, paper, hairlines, type and one accent.
- **Stable keys:** scene components are keyed by template/film so switching
  templates resets video/opening state; keep this when editing.

## Key files

- `src/lib/video-mapping.ts` — explicit assets + template video configs.
- `src/lib/designs.ts` — `resolveInvitationVideo`, `resolveScrollFilm`.
- `src/lib/opening-experiences.ts` — experience registry + resolver.
- `src/lib/motion.ts` — GSAP setup, presets, media hooks.
- `src/lib/templates/preview.ts` — `openingMeta`, `previewOpening`,
  `previewVisual` (wraps the one resolver).
- `src/components/experience/CinematicIntro.tsx`, `CinematicOpening.tsx`,
  `InvitationExperience.tsx`.
- `src/components/three/CurtainReveal.tsx`, `InvitationOpener.tsx`.
- `src/components/invitation/TemplatePreview.tsx`.
- `src/styles/opening-film.css` — film compositions, cover film and GSAP/CSS
  handoff overrides.
- `docs/ARCHITECTURE-OVERVIEW.md`, `docs/VIDEO-DESIGN-MATRIX.md`,
  `docs/VIDEO-ASSET-MAPPING.md`, `docs/VIDEO-OPENING-ROOT-CAUSE.md`,
  `docs/TEMPLATE-ART-DIRECTION-AUDIT.md`, `docs/DEVELOPMENT-SKILLS.md`.
- `scripts/template-identity-audit.mjs`, `scripts/template-registry-audit.mjs`,
  `scripts/video-opening-audit.mjs`, `scripts/editor-state-audit.mjs`.

## Checks before finishing

```bash
npm run typecheck
npm run build
bun scripts/template-identity-audit.mjs
bun scripts/template-registry-audit.mjs
bun scripts/video-opening-audit.mjs
bun scripts/editor-state-audit.mjs
```

Then run the browser checks in `visual-regression-testing` / `template-rendering-qa`: at least one template
per film family + cinematic + image-based templates, public preview links
(`/i/<slug>?preview=1`), and viewports 360, 390, 430, 768, 1024, 1440 px. Report
only tests actually executed and visual checks actually viewed.

## Preserving existing work

- Do not break auth, Supabase, editor, RSVP, maps, music, categories, uploads,
  publishing, sharing, 3D experiences or existing invitation content.
- Do not delete complex templates to simplify rendering.
- Do not rename or remove existing template IDs; they are persisted.
- Keep `.env` secrets out of commits. Never force push.
- The working tree may contain unrelated user changes (for example
  `TemplateCard.tsx`, `Templates.tsx`, `template-5.css`, `i18n-pages.ts`,
  `TemplatePreviewDialog.tsx`, `backup/`, `docs/qa/`). Do not overwrite or stage
  them unless they are explicitly part of the task; stage intended files only.
- Use the existing commit footer convention when committing.
