---
name: animation-interaction-library
description: Reusable animation and interaction library for Digital Invitation Studio.
---

# Invitation Animation & Interaction Library

## Purpose

Use this skill to verify and improve the animation system for digital invitations.
Reusable patterns, GSAP integration, reduced motion, mobile adaptation, and
documentation for developers.

## Animation Categories

### 1. Opening
- Sequence entrance for invitation reveal.
- Scoped timelines with `gsap.context()`.
- Cleanup on unmount.
- Example: film reveal, curtain open, door open.
- Duration: 0.8s - 1.5s.
- Easing: `power2.out`, `power3.out`.

### 2. Revealing
- Elements appearing on mount.
- Stagger children when appropriate.
- Respect `prefers-reduced-motion`.
- Example: text reveal, image fade, grid appear.
- Duration: 0.6s - 1.0s.

### 3. Page Transitions
- Enter/exit between routes.
- Crossfade or push.
- Use `location.key` to avoid duplicate.
- Duration: 0.5s - 0.8s.
- Mobile: simpler, shorter.
- Fallback: instant for unsupported.

### 4. Text Appearance
- Typewriter effect when needed.
- Stagger children for lists.
- Respect reduced motion.
- Example: names, date, RSVP instructions.
- Duration: 0.5s - 0.9s.
- Accessibility: `aria-live="polite"`.

### 5. Image Transitions
- Fade on load.
- Stagger grid appearance.
- Lazy load with fade-in.
- No expensive effects on mobile.
- Example: gallery, cover photo.
- Duration: 0.4s - 0.7s.

### 6. Decorative Movement
- Subtle background motion.
- Floating particles, gentle drift.
- Respect reduced motion, save-data.
- Example: ornament float, ribbon sway.
- Duration: 3s - 6s loop, but stop on reduced motion.
- Optional: disabled on mobile.

### 7. Scroll-Based Effects
- `ScrollTrigger` for section reveal.
- Pin spacing, trigger alignment.
- Revert on unmount.
- Example: scroll film, countdown reveal.
- Duration: tied to scroll distance.
- Mobile: simpler or disabled.

### 8. Button Interactions
- Hover state, press feedback.
- Loading state during action.
- Focus outline preserved.
- Duration: 0.2s - 0.4s.
- No motion for disabled buttons.

## Design Principles

### Every Animation Has a Purpose
- Communication: button pressed, form submitted.
- Delight: subtle decoration.
- Guidance: focus flow, section change.
- No motion without reason.
- Remove if unsure.

### Avoid Excessive Motion
- Fast, subtle, purposeful.
- No long loops without user control.
- One animation at a time per element.
- Reduced motion respects.

### Avoid Repetitive Animations
- Shared presets in `motion.ts`.
- No duplicate timelines.
- Component-scoped.
- No global ambient loops.

## GSAP Integration

### Use `gsap.context()`
- Create in owning component.
- Revert on unmount (`ctx.revert()`).
- No global timeline leaks.
- All ScrollTriggers scoped.

### Timeline Cleanup
- Kill on component unmount.
- Remove ScrollTriggers.
- Clear useEffect listeners.
- Use `useEffect(() => { ... return () => ctx.revert(); }, [])`.

### Presets in `motion.ts`
- `MOTION_PRESETS` record.
- `motionPreset(preset)` selector.
- Reuse, don't create new.
- Tokens: from, to, ease, duration, stagger.

### Avoid Layout Animation
- Use transform/opacity.
- Avoid width/height/left/top.
- GPU-accelerated properties only.

## Reduced Motion

### Respect `prefers-reduced-motion`
- `prefersReducedMotion()` hook.
- Show stable final state.
- No animation on mount.
- Reduced motion = instant.

### Save-Data Aware
- `prefersSaveData()` hook.
- Skip heavy effects.
- Simple fallback.

## Mobile Adaptation

### Reduce Intensity
- Shorter durations.
- Fewer children staggered.
- Disable decorative motion.
- Simplify scroll effects.

### Touch Considerations
- No hover-only animations.
- Press feedback clear.
- Tap targets unaffected.
- Reduced motion preference respected.

## Developer Tools

### Documentation
- This skill file (`SKILL.md`).
- `motion.ts` reference.
- Preset tokens and durations.
- `gsap.context()` pattern.
- Cleanup checklist.
- Reduced motion test steps.

### How to Use

1. **Import presets**:
   ```ts
   import { motionPreset, MOTION_PRESETS } from './lib/motion';
   ```

2. **Use in component**:
   ```tsx
   useEffect(() => {
     const ctx = gsap.context(() => {
       const tl = gsap.timeline({ onComplete: ctx.revert });
       tl.from('.class', motionPreset('bloat'));
     });
     return () => ctx.revert();
   }, []);
   ```

3. **Add ScrollTrigger**:
   ```tsx
   useEffect(() => {
     const ctx = gsap.context(() => {
       gsap.from('.class', motionPreset('bounce'));
       ScrollTrigger.create({ trigger: '.class', start: 'top 80%' });
     });
     return () => ctx.revert();
   }, []);
   ```

4. **Respect reduced motion**:
   ```tsx
   if (prefersReducedMotion()) return;
   // run animation
   ```

5. **Mobile adaptation**:
   ```tsx
   const isMobile = useMediaQuery('(max-width: 720px)');
   if (isMobile) {
     // simpler animation or none
   }
   ```

## QA Checklist

### Repeated Opening
- [ ] Opening plays once on mount.
- [ ] No duplicate timeline on reopen.
- [ ] Cleanup runs on unmount.
- [ ] Reduced motion shows stable state.

### Navigation
- [ ] Page transition works forward/back.
- [ ] No animation on rapid navigate.
- [ ] Location key respected.
- [ ] Reduced motion on navigation.

### Unmounting
- [ ] No animations survive page change.
- [ ] GSAP context reverted.
- [ ] ScrollTriggers killed.
- [ ] Memory no leak.

### Responsive Changes
- [ ] Animation adapts from desktop to mobile.
- [ ] Reduced motion on all sizes.
- [ ] Touch interactions work.
- [ ] Load performance good.

### Accessibility
- [ ] `aria-live` where needed.
- [ ] Focus outlines preserved.
- [ ] Motion not causing issues.
- [ ] Text alternative for key visuals.

### Performance
- [ ] Frame rate good on mobile.
- [ ] No layout thrash.
- [ ] Memory stays stable.
- [ ] Network impact minimal.

## Related Skills

- `gsap-animation-engineering`: GSAP engine and motion.
- `advanced-invitation-editor`: Editor UX animation.
- `responsive-quality-assurance`: Mobile animation testing.
- `production-product-qa`: Final verification gate.
