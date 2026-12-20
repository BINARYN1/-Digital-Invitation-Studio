# Project Architecture Audit

Date: 2026-12-21
Project: Digital Invitation Studio
Scope: full repository inspection after the video/opening/editor repair and
premium product transformation work.

## 1. Existing architecture

The project is a Vite + React 18 + TypeScript single-page application. It has
no test framework dependency; validation uses TypeScript, Vite build, and Bun
audit scripts.

Main areas:

- `src/pages`: route-level pages such as Home, Templates, TemplateDetail,
  Editor, InvitationPublic, Dashboard, Admin, Login, Guests, Settings.
- `src/components`: platform UI, editor panels, media, 3D scenes, invitation
  rendering, experience/opening components, analytics.
- `src/lib`: domain logic. This is where most important invariants live:
  templates, styles, preview, designs, video mapping, opening experiences,
  motion, invitation state, RSVP, Supabase mapping, publishing, media.
- `src/lib/templates`: catalog, styles, preview, component names.
- `src/state`: studio/editor state.
- `src/styles`: platform CSS and template/experience CSS.
- `scripts`: Bun audit scripts and service worker stamping.
- `docs`: architecture, audits, reports and QA notes.
- `supabase/migrations`: database schema and RLS.

## 2. Core data flow

```text
Template catalog
  -> style resolver
  -> preview resolver
  -> design resolver
  -> opening experience resolver
  -> video mapping resolver
  -> InvitationCanvas / CinematicOpening / InvitationExperience
  -> Editor preview
  -> Public invitation
```

```text
Editor state
  -> applyTemplateToInvitation
  -> draft in browser storage / Supabase
  -> publish
  -> public invitation id
  -> RSVP
```

```text
User account
  -> Supabase auth
  -> profiles
  -> invitations
  -> guests / rsvps / invitation_views
```

## 3. Important invariants

- Template IDs are stable and must not change.
- `src/lib/video-mapping.ts` is the only source of explicit film mappings.
- `src/lib/designs.ts` is the single resolver for invitation visual, film and
  scroll film.
- `applyTemplateToInvitation` preserves host content, gallery, uploaded photos,
  film, cinematic overrides, custom controls, sections, guests, RSVPs, views and
  a host-chosen music track.
- Template-owned design defaults are layout, palette, font, ornament and threeD.
- Film templates: 26. Image-based templates: 185.
- All 211 templates have unique structural signatures.

## 4. Architectural strengths

- Template identity is data-driven rather than hard-coded in components.
- Media resolution is centralized.
- Opening experiences are typed and resolved from invitation data.
- GSAP motion presets are centralized in `src/lib/motion.ts`.
- Editor template switching preserves host data.
- Audit scripts catch registry, media, opening and editor-state regressions.
- `.env.example` documents public and server-only variables.

## 5. Weaknesses found

1. No unit test framework is installed. Validation relies on Bun scripts and
   manual browser checks.
2. The main bundle is large (`index` ~733 kB raw / 199 kB gzip). Three.js is
   lazy-loaded but still a large chunk.
3. Some template CSS is large and legacy-heavy (`template-5.css` and family
   CSS files).
4. Supabase live behaviour was not tested in this pass because credentials and
   a live project were not available.
5. Admin screens depend on migrations that may not be applied to a live project.
6. The 3D book scene logs a pre-existing `THREE.BufferGeometry` warning in
   headless Chrome; it does not block rendering.
7. Template art direction is improved but not every template was inspected
   pixel-by-pixel.
8. Some pre-existing user changes were intentionally left unstaged.

## 6. Files most important to protect

- `src/lib/templates/catalog.ts`
- `src/lib/templates/styles.ts`
- `src/lib/templates/preview.ts`
- `src/lib/designs.ts`
- `src/lib/video-mapping.ts`
- `src/lib/opening-experiences.ts`
- `src/lib/motion.ts`
- `src/lib/invitation.ts`
- `src/components/experience/CinematicOpening.tsx`
- `src/components/experience/InvitationExperience.tsx`
- `src/pages/Editor.tsx`
- `src/pages/InvitationPublic.tsx`
- `src/styles/opening-film.css`

## 7. Risk level

Overall risk after this work: medium. The core template, media and editor flows
are validated by audits and browser checks. Remaining risk is mainly live
Supabase, mobile device performance, and visual coverage of all 211 templates.

## 8. Testing requirements

- `npm run typecheck`
- `npm run build`
- `bun scripts/template-identity-audit.mjs`
- `bun scripts/template-registry-audit.mjs`
- `bun scripts/video-opening-audit.mjs`
- `bun scripts/editor-state-audit.mjs`
- Browser checks at 390px and 1440px for representative templates.
- Live Supabase checks when credentials are available.
