---
name: gsap-lifecycle-qa
description: Audit GSAP animation lifecycle, cleanup, and performance in Digital Invitation Studio.
---

# GSAP Lifecycle QA

## Purpose

Use this skill when animations do not complete, run after unmount, or cause
performance drops.

## When to use

- Animations that never complete.
- Animations that start too early or too late.
- Duplicate timelines or ScrollTrigger instances.
- Animations running after component unmount.
- Performance drops during animation.
- Mobile-specific animation failures.

## Project rules

- Use `gsap.context()` and revert it on cleanup.
- Kill timelines and ScrollTriggers on unmount.
- Use finite durations.
- Respect `prefers-reduced-motion`.
- Keep motion presets in `src/lib/motion.ts`.
- Do not animate layout properties when transform or opacity is enough.

## Validation steps

1. Open the page and let the opening animation complete.
2. Navigate away and back. Verify no duplicate timelines.
3. Check browser console for ScrollTrigger warnings.
4. Test with `prefers-reduced-motion: reduce`.
5. Profile animation frame rate on mobile.
6. Verify cleanup runs on unmount.

## Common mistakes

- Creating a new timeline on every render.
- Forgetting `ctx.revert()`.
- Leaving ScrollTriggers active after navigation.
- Animating elements that React removes.
- Running heavy 3D and video animation together on mobile.

## Validation checklist

- [ ] No duplicate timeline after reopen.
- [ ] No ScrollTrigger warnings.
- [ ] Reduced motion shows a stable final state.
- [ ] Mobile frame rate is acceptable.
- [ ] Cleanup runs on unmount.
- [ ] No layout thrashing.
