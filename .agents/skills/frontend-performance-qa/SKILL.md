---
name: frontend-performance-qa
description: Measure and verify frontend performance for Digital Invitation Studio.
---

# Frontend Performance QA

## Purpose

Use this skill to measure bundle size, load times and runtime performance.

## When to use

- Before a production release.
- After changing code splitting or lazy loading.
- After adding new dependencies.
- When performance regressions are suspected.

## Project rules

- Measure bundle with `npm run build`.
- Check the Three.js chunk size (currently lazy, ~816 kB raw / 219 kB gzip).
- Main index chunk should remain ~199 kB gzip.
- Video and media are lazy-loaded.
- No template videos load simultaneously.

## Validation steps

1. Run `npm run build` and capture bundle sizes.
2. Run `npm run typecheck` and confirm 0 errors.
3. Start preview server and measure first contentful paint.
4. Verify template gallery loads responsively.
5. Verify editor responsiveness at 390px and 1440px.
6. Check reduced-motion mode loads without video requests.

## Common mistakes

- Loading all template videos on initial page load.
- Removing code splitting and increasing bundle size.
- Ignoring the Three.js chunk warning.
- Not checking reduced-motion performance.

## Validation checklist

- [ ] Build passes with 0 type errors.
- [ ] Main index chunk ~199 kB gzip.
- [ ] Three.js chunk is lazy-loaded.
- [ ] No template videos load simultaneously.
- [ ] Reduced motion works.
- [ ] Build script stamp completes.
