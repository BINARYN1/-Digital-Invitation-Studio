# Development Skills — Which Skill to Use

Date: 2026-12-21
Location of skills: `.agents/skills/<name>/SKILL.md`

The project keeps three existing skills and adds ten project-local skills for
invitation rendering, motion, visual QA, editor engineering, performance,
visual regression and release readiness. Read the relevant skill **before**
editing the associated system, and follow its checklist before the commit.

## Skill map

| Task | Read first | Also useful |
|---|---|---|
| Add or change GSAP timelines, opening motion, ScrollTrigger scrub, reduced-motion behaviour | `.agents/skills/gsap-motion-design/SKILL.md` | `invitation-art-direction`, `performance-optimization` |
| Add/replace a video, poster, desktop/mobile source, host film upload, or fix bottom/duplicate/cropped video | `.agents/skills/cinematic-video-integration/SKILL.md` | `gsap-motion-design`, `invitation-art-direction` |
| Design a template, choose its palette/type/composition/opening experience, or stop templates looking repetitive | `.agents/skills/invitation-art-direction/SKILL.md` | `cinematic-video-integration`, `accessibility` |
| Verify gallery/detail/editor/public consistency, switching templates, responsive QA and automated audits | `.agents/skills/template-rendering-qa/SKILL.md` | `accessibility`, `performance-optimization` |
| Accessibility audit (contrast, reduced motion, keyboard, ARIA) | `.agents/skills/accessibility/SKILL.md` | `template-rendering-qa` |
| Performance/bundle/video loading audit | `.agents/skills/performance-optimization/SKILL.md` | `gsap-motion-design`, `cinematic-video-integration` |
| React/TypeScript architecture and state review | `.agents/skills/vercel-react-best-practices/SKILL.md` | `senior-react-architecture`, `template-rendering-qa` |
| Component boundaries, resolver ownership, keys, state reset, error boundaries | `.agents/skills/senior-react-architecture/SKILL.md` | `template-rendering-qa` |
| Premium visual craft, typography hierarchy, responsive UI composition | `.agents/skills/premium-ui-art-direction/SKILL.md` | `invitation-art-direction`, `accessibility` |
| Editor state, template switching, preview link, media/film upload, publish | `.agents/skills/invitation-editor-engineering/SKILL.md` | `senior-react-architecture`, `cinematic-video-integration` |
| Media loading, lazy posters, video preload/autoplay limits, measurement | `.agents/skills/media-performance/SKILL.md` | `performance-optimization`, `cinematic-video-integration` |
| Browser screenshots, viewports, console/overflow checks, before/after | `.agents/skills/visual-regression-testing/SKILL.md` | `template-rendering-qa`, `accessibility` |
| Release gate, secrets, Supabase safety, git staging, push reporting | `.agents/skills/production-readiness/SKILL.md` | `template-rendering-qa`, `visual-regression-testing` |

## Existing skills (preserved, do not delete or overwrite)

- `.agents/skills/accessibility/SKILL.md`
- `.agents/skills/performance-optimization/SKILL.md`
- `.agents/skills/vercel-react-best-practices/SKILL.md`

`.claude/skills/` contains symlinks to the three original skills. The four new
project skills live in `.agents/skills/` and are referenced from the root
`AGENTS.md`.

## New project skills (10 total)

### 1. `gsap-motion-design`

Use when touching `CinematicOpening.tsx`, `CinematicIntro.tsx`,
`CurtainReveal.tsx`, `useCinematicScroll.ts`, `src/lib/motion.ts` or
`src/lib/opening-experiences.ts`.

Covers:
- project motion architecture and `MOTION_PRESETS`;
- `gsap.context()` + `useLayoutEffect` pattern;
- `ScrollTrigger` scrub pattern;
- `gsap.matchMedia()` responsive timelines;
- reduced motion, data saver, cleanup, timeline debugging;
- common mistakes (CSS animation conflicts, infinite loops, leaked triggers).

### 2. `cinematic-video-integration`

Use when touching video assets, posters, `video-mapping.ts`, `designs.ts`,
`CinematicIntro/CinematicOpening` or the bottom `ScrollFilm` rule.

Covers:
- frame-by-frame asset inspection and `docs/VIDEO-ASSET-MAPPING.md`;
- explicit template mapping with no hash/layout fallback;
- matching first-frame posters per rendition;
- composition selection (`full`, `editorial`, `arch`, `envelope`, `portrait`);
- autoplay, `playsInline`, preload, poster fallback, error, reduced motion,
  save-data;
- duplicate-video prevention with `resolveScrollFilm`;
- preview/public consistency.

### 3. `invitation-art-direction`

Use when designing or reviewing template identity, hero composition, typography
hierarchy, overlays, photography/film placement, decorations or opening
experience choice.

Covers:
- the four art-direction layers (identity, film mapping, opening experience,
  page rendering);
- composition cheat-sheet;
- film vs image-based decision;
- flat-colour overlay guidance (no new gradients);
- avoiding repetitive layouts and random animation.

### 4. `template-rendering-qa`

Use before declaring any template-rendering change complete.

Covers:
- the surfaces that must agree (gallery, detail, editor, public, published);
- exact automated commands and what `scripts/video-opening-audit.mjs` proves;
- template ID validation;
- state reset checks when switching templates;
- browser/visual QA at 360, 390, 430, 768, 1024, 1440 px;
- honest reporting and dirty-worktree hygiene.

### 5. `senior-react-architecture`

Use before refactoring shared components, resolvers, `StudioContext`,
`InvitationPublic` or `Editor`. Covers component boundaries, one-resolver rule,
state ownership, stable keys for template switches, scoped effects/cleanup,
error boundaries and testing via Bun audit scripts.

### 6. `premium-ui-art-direction`

Use when changing visible UI: gallery cards, detail page, editor panels,
public cover/hero/sections, typography, spacing, overlays or responsive
compositions. Covers one-subject hierarchy, flat-colour surfaces (no new
gradients/blur), photography/film framing, phone recomposition and accessible
contrast.

### 7. `invitation-editor-engineering`

Use before editing `Editor.tsx`, `StudioContext`, `invitation.ts`, media
controls or publish flow. Covers edit → save → preview → publish flow,
preserving host content/photos/film/custom sections/music on template switch,
saving before preview, upload busy/error states, mobile editor checks and
`scripts/editor-state-audit.mjs`.

### 8. `media-performance`

Use when adding media or investigating slow loads. Covers lazy gallery posters,
no video autoplay in cards, `preload="metadata"`, poster-first cover/hero,
pausing offscreen/hidden video, save-data/reduced-motion fallbacks, media
references, bundle splitting and real measurements.

### 9. `visual-regression-testing`

Use after any UI/video/template change. Covers Playwright flow in a temp folder,
creation of drafts via the real UI, public preview flow (cover → opener → hero →
bottom), required viewports (360/375/390/430/768/1024/1280/1440/1920),
console/network/overflow/poster/video checks, viewing screenshots and honest
limitation reporting.

### 10. `production-readiness`

Use before every commit/push and final delivery. Covers worktree inspection and
preserving unrelated changes, checkpointing, secret/env checks, non-destructive
Supabase practice, all audit scripts, browser smoke, explicit staging, diff
checks, no force push and honest push/commit reporting.

## Standard workflow for an invitation rendering change

1. Read `AGENTS.md` and the skill(s) for the task.
2. Inspect the existing resolver/opening/render path before editing.
3. Make focused changes; preserve existing IDs, auth, RSVP, maps, music, 3D,
   uploads and other unrelated worktree files.
4. Run:
   ```bash
   npm run typecheck
   npm run build
   bun scripts/template-identity-audit.mjs
   bun scripts/template-registry-audit.mjs
   bun scripts/video-opening-audit.mjs
   bun scripts/editor-state-audit.mjs
   ```
5. Run browser checks per `template-rendering-qa` at the required widths.
6. Review `git diff`, stage only intended files, commit and push (no force push).

## Related project docs

- `AGENTS.md` — project agent instructions
- `docs/VIDEO-ASSET-MAPPING.md` — inspected assets, posters, explicit template
  mapping and playback rules
- `docs/VIDEO-OPENING-ROOT-CAUSE.md` — root-cause analysis of the old bottom
  video / forced-film / fixed-mount / disconnected-opening defects
- `docs/ARCHITECTURE-OVERVIEW.md` — component relationships, rendering/data
  flows, resolution order and known limitations
- `docs/VIDEO-DESIGN-MATRIX.md` — per-template video, poster, aspect,
  composition, opening animation, desktop/mobile and transition matrix
