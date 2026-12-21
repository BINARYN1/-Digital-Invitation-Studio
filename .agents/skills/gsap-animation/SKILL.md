---
name: gsap-animation
description: GSAP animation system for Digital Invitation Studio. Covers opening animations, scroll animations, and performance.
---

# GSAP Animation

## Purpose

Use this skill to understand and maintain the animation system for Digital Invitation Studio. Covers opening animations, scroll animations, and performance.

## When to use

- Creating new animations.
- Fixing animation issues.
- Optimizing animation performance.
- Debugging animation bugs.
- Before production release.

## Animation System

### Opening Animations

- Envelope opening.
- Wax seal.
- Invitation box.
- Layered paper.
- 3D book.
- Palace doors.
- Cinematic scene reveal.
- Botanical opening.
- Minimal typography reveal.

### GSAP Usage

- Timeline-based animations.
- ScrollTrigger for scroll-based.
- Proper cleanup on unmount.
- Reduced motion support.
- Save-data awareness.

### Animation Requirements

- Natural timing.
- Smooth transitions.
- Correct layering.
- Proper perspective.
- Responsive movement.
- Controlled interaction.
- No accidental repeated triggers.
- Proper timeline cleanup.
- Reduced-motion support.

## Common Mistakes

- Not cleaning up timelines.
- Repeated triggers.
- Ignoring reduced motion.
- Poor performance.
- Blocking main thread.

## Validation Checklist

- [ ] Animations clean up properly.
- [ ] Reduced motion respected.
- [ ] No repeated triggers.
- [ ] Smooth performance.
- [ ] Mobile-friendly.

## Related Files

- `src/lib/motion.ts`
- `src/lib/openings.ts`
- `src/lib/opening-experiences.ts`
- `src/lib/useCinematicScroll.ts`
- `src/lib/useSmoothScroll.ts`