---
name: visual-composition-qa
description: Quality control for visual composition across all templates and viewports.
---

# Visual Composition QA

## Purpose

Use this skill as a final quality gate to verify visual composition across all
211 templates, 22 creative directions, 45 skills, and all viewport widths.

## When to Use

- Final QA before production release.
- After any visual changes to templates.
- When verifying all acceptance criteria are met.
- As a checklist before Git commit and push.

## Final Acceptance Criteria

- [ ] Distinctive visual identities (each template has unique visual direction).
- [ ] High-quality typography (Cormorant/Jost, proper hierarchy, contrast).
- [ ] Realistic material treatments (CSS-based, supports concept, not decorative).
- [ ] Sophisticated opening experiences (experience assigned, skip works, reduced motion).
- [ ] Meaningful scene transitions (scene order correct, skip works).
- [ ] Correct video integration (26 video configs, poster, cropping, no bottom duplicate).
- [ ] Appropriate 3D experiences (3D where suitable, 2D fallback on mobile).
- [ ] Excellent mobile compositions (portrait, text readable, tap targets).
- [ ] Smooth animation behavior (GSAP context, cleanup, skip, reduced motion).
- [ ] Good performance (no layout shift, FPS targets, asset optimization).
- [ ] No broken existing functionality (all 211 templates still work).
- [ ] Updated documentation (all 19 docs files present and current).
- [ ] Useful agent skills (45 skills in .agents/skills/).
- [ ] Verified tests (6 product audit tests pass, all audit scripts pass).
- [ ] Confirmed GitHub synchronization or documented blocker.

## Template Verification

### For Each of 211 Templates

#### Visual Identity

- [ ] Template has creative direction assigned (no `unknown` without rationale).
- [ ] Direction palette matches implementation (CSS colors match spec).
- [ ] Primary + secondary materials implemented as specified.
- [ ] Fonts used match direction spec (Cormorant/Jost or per direction).
- [ ] Opening experience matches direction spec.
- [ ] 3D scene matches direction spec (or correct fallback).
- [ ] Video integration matches direction spec (26 video configs).
- [ ] Mobile composition follows direction mobile rules.
- [ ] Interactions match direction spec.
- [ ] Scroll behavior matches direction spec.

#### Text & Contrast

- [ ] Names use Cormorant (or approved alternative).
- [ ] Body text uses Jost (or approved alternative).
- [ ] Uzbek characters (O‘, G‘) render correctly.
- [ ] Max line length ≤ 60 characters.
- [ ] Letter spacing appropriate for size.
- [ ] Line height ≥ 1.3.
- [ ] Font size ≥ 12px for body text.
- [ ] Contrast ≥ 4.5:1 for normal text.
- [ ] Responsive size adjustment works.
- [ ] No decorative font for paragraphs.
- [ ] All-caps only for labels ≤ 3 words.

#### Mobile (360, 375, 390, 430)

- [ ] No horizontal scroll.
- [ ] Single column layout.
- [ ] Central element above fold.
- [ ] Key info immediately below.
- [ ] Names readable at 390px.
- [ ] Date/venue readable at 390px.
- [ ] Tap targets ≥ 44×44px.
- [ ] No text overflow or truncation.
- [ ] Line height ≥ 1.4 for body.
- [ ] Max 45 chars per line.

#### Video

- [ ] Video crops correctly at 390px.
- [ ] Key visual in center crop.
- [ ] Poster matches video first frame.
- [ ] Video plays on tap (not autoplay).
- [ ] Video width ≤ 480px.
- [ ] Video does not play at bottom of invitation.
- [ ] Video does not duplicate playback.

#### 3D

- [ ] 3D skipped on mobile (2D fallback).
- [ ] Reduced motion respected.
- [ ] Skip button works and advances to content.
- [ ] No memory leaks after 5 open/close cycles.

#### Animation

- [ ] Skip button available (800ms desktop, immediate mobile).
- [ ] Content visible without waiting for animation.
- [ ] Reduced-motion fallback works.
- [ ] No console errors during animation.
- [ ] Screenshots verified at 390px and 1440px.

#### Interaction

- [ ] RSVP form tap targets ≥ 44px.
- [ ] Music player tap target ≥ 44px.
- [ ] Gallery swipe works.
- [ ] Close/dismiss works.
- [ ] Keyboard navigation works.

#### Performance

- [ ] No horizontal scroll.
- [ ] Images lazy-loaded below fold.
- [ ] Video not autoplayed.
- [ ] 3D skipped on mobile.
- [ ] Reduced motion respected.
- [ ] Save-data respected.
- [ ] No console errors.
- [ ] FPS ≥ 30fps on mobile during animation.
- [ ] Memory no leak after 5 open/close.

### Direction Verification

- [ ] 22 creative directions defined and mapped.
- [ ] Each template has exactly one direction.
- [ ] Direction profiles complete (all fields: direction, palette, materials, fonts, opening, threeD, video, mobile, interactions, scroll).
- [ ] Unknown styles (103 templates) assigned via traits/palette/font/layout with documented rationale.
- [ ] Direction consistency within family seeds.
- [ ] Palettes have 2–3 colors (primary + 1–2 secondary).
- [ ] Materials are CSS-based, not decorative images.
- [ ] Fonts support required glyphs (including O‘, G‘).
- [ ] Openings use valid experience IDs (10 options).
- [ ] 3D type is valid (book, envelope, none, or fallback).
- [ ] Mobile rules documented and tested for each direction.
- [ ] Interactions are intuitive and accessible.
- [ ] Scroll behavior is appropriate for template content.
- [ ] Direction has at least 1 template assigned (except unused concepts).

### Skill Verification

- [ ] 45 project skills in `.agents/skills/`.
- [ ] Each skill has YAML frontmatter and required sections.
- [ ] Each skill contains actionable instructions and project-specific knowledge.
- [ ] `AGENTS.md` explains how skills should be applied.
- [ ] Skills cover: creative direction, material design, typography, scene design, Three.js engineering, GSAP orchestration, video integration, interactive paper design, mobile engineering, WebGL performance, composition QA.

### Documentation Verification

- [ ] All 19 docs files present in `docs/`:
  - ARCHITECTURE-OVERVIEW.md
  - CREATIVE-DIRECTION-AUDIT.md
  - MATERIAL-DESIGN-GUIDE.md
  - CINEMATIC-SCENE-ARCHITECTURE.md
  - ADVANCED-TYPOGRAPHY.md
  - 3D-EXPERIENCE-GUIDE.md
  - LIGHTING-AND-DEPTH.md
  - INTERACTIVE-MICRO-EXPERIENCES.md
  - VIDEO-AND-3D-INTEGRATION.md
  - TEMPLATE-SPECIFIC-CREATIVE-DIRECTIONS.md
  - ADVANCED-SCROLL-EXPERIENCES.md
  - MOBILE-VISUAL-ENGINEERING.md
  - ADVANCED-VISUAL-SYSTEM.md
  - ANIMATION-ARCHITECTURE.md
  - VISUAL-PERFORMANCE-REPORT.md
  - PRODUCT-USER-JOURNEY.md
  - PRODUCT-PLATFORM-TRANSFORMATION-REPORT.md
  - DEVELOPMENT-SKILLS.md (updated)
  - QA-MASTER-REPORT.md
  - FINAL-PROJECT-REPORT.md
- [ ] Each doc has appropriate content (not empty).
- [ ] Docs not describing planned features as completed.
- [ ] No contradictory information across docs.

### Test Verification

- [ ] `npm run typecheck` — 0 errors.
- [ ] `npm run build` — success.
- [ ] `bun scripts/template-identity-audit.mjs` — 211/211 unique.
- [ ] `bun scripts/template-registry-audit.mjs` — valid.
- [ ] `bun scripts/video-opening-audit.mjs` — 26 video, 185 image, 8 assets, no duplicates.
- [ ] `bun scripts/editor-state-audit.mjs` — 211×211 pairs, host data preserved.
- [ ] `bun test tests/product-audits.test.ts` — 6/6 pass, 666 expect().
- [ ] All audit scripts pass with no failures.

### Git Verification

- [ ] Git status shows only intentional changes.
- [ ] Pre-existing unrelated user changes left unstaged.
- [ ] No `.env` secrets in commits.
- [ ] No force push.
- [ ] Commit footer present: `🤖 Generated with Freebuff` + `Co-Authored-By: Freebuff <noreply@freebuff.com>`.
- [ ] Push to `origin main` successful.

## Workflow

1. Run all audit scripts (`template-identity`, `template-registry`, `video-opening`, `editor-state`, `product-audits`).
2. Verify template direction assignment (no unknown without rationale).
3. Check contrast and Uzbek character support.
4. Test mobile at 360, 375, 390, 430 (layout, text, video, touch).
5. Test animation (skip, reduced motion, cleanup).
6. Verify all 19 docs files present and current.
7. Verify 45 skills present and complete.
8. Run `npm run typecheck` and `npm run build`.
9. Commit with footer; push to origin main (no force push).
10. If any check fails, fix cause and re-run.

## Related Skills

- `creative-art-direction`: Verify direction assignment across all templates.
- `realistic-material-design`: Verify materials support concept.
- `advanced-typography`: Verify typography hierarchy and glyph support.
- `cinematic-scene-design`: Verify scene order and transitions.
- `threejs-experience-engineering`: Verify 3D scenes.
- `gsap-scene-orchestration`: Verify animation lifecycles.
- `video-scene-integration`: Verify video configs and layering.
- `interactive-paper-design`: Verify micro-interactions.
- `mobile-visual-engineering`: Verify mobile composition.
- `webgl-performance`: Verify texture/geometry optimization.
- `production-product-qa`: Final verification gate.
