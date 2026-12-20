---
name: gsap-animation-engineering
description: Build, review and debug GSAP motion in Digital Invitation Studio without leaks, duplicate timelines or React state conflicts.
---

# GSAP Animation Engineering

## Purpose

Use this skill before editing any opening, envelope, curtain, scroll film, text
reveal, or ScrollTrigger behaviour.

## When to use

- Editing `src/lib/motion.ts`.
- Editing `CinematicOpening.tsx`, `CinematicIntro.tsx`,
  `CurtainReveal.tsx`, `InvitationExperience.tsx` or `InvitationPublic.tsx`.
- Adding a new opening experience.
- Debugging animation that runs twice or never stops.

## Project rules

- Use `gsap.context()` and revert it on cleanup.
- Kill timelines and ScrollTriggers on unmount.
- Use finite durations.
- Respect `prefers-reduced-motion`.
- Keep motion presets in `src/lib/motion.ts`.
- Do not animate layout properties when transform or opacity is enough.
- Animation reflects state; it does not own state.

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
