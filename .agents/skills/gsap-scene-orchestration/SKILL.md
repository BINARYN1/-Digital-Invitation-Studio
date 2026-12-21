---
name: gsap-scene-orchestration
description: Apply GSAP scene orchestration for transitions, timelines and cleanup.
---

# GSAP Scene Orchestration

## Purpose

Use this skill to orchestrate GSAP scenes, transitions, timelines, and cleanup
across all templates and invitation experiences.

## When to Use

- Implementing or modifying GSAP timelines for opening experiences.
- Debugging animation conflicts, memory leaks, or layout jumps.
- Adding scene transitions (curtain, envelope, book, floral, etc.).
- Ensuring GSAP context lifecycle and cleanup.
- Verifying reduced-motion fallbacks.

## Core Principles

- Single GSAP context per invitation (no global timeline interference).
- Timeline killed on component unmount.
- ScrollTrigger killed on component unmount.
- Reduced-motion fallback for all animations.
- Skip button after 800ms (desktop), immediate (mobile).
- Content visible without waiting for animation.
- No duplicate timelines on same element.
- No memory leaks on repeated opens/closes.

## Motion Presets

| Preset | Typical Use | Ease | Duration |
|--------|-------------|------|----------|
| `bloom` | floral, soft open | `power3.out` | 1.05s |
| `crown` | royal, ceremonial | `power2.inOut` | 1.25s |
| `drift` | floral petals, natural | `power2.out` | 1.1s |
| `cinematic` | video openings | `power3.out` | 1.2s |
| `type` | typography focus | `expo.out` | 0.95s |
| `paper` | envelope, paper textures | `power2.out` | 1.15s |
| `line` | minimal shifts | `power2.out` | 0.8s |
| `page` | book pages | `power2.inOut` | 1.2s |
| `flap` | envelope flap | `power2.inOut` | 1.15s |
| `glass` | glass/layers | `power2.out` | 1.05s |

## Timeline Structure

### Standard Timeline

```javascript
const context = gsap.context(() => {
  const tl = gsap.timeline({
    onComplete: () => setOpening(true),
    onReverseComplete: () => setOpening(false),
  });

  tl.to(element, { /* animation */ });
  // ... more tweens

  return () => tl.kill();
}, rootRef);

useEffect(() => () => context.revert(), []);
```

### Timeline with ScrollTrigger

```javascript
useEffect(() => {
  const scrollTrigger = ScrollTrigger.create({
    trigger: '.section',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    pin: false,
    fastClamp: true,
    toggleActions: 'play reverse play reverse',
  });

  const tl = gsap.timeline({ scrollTrigger });
  tl.to(element, { /* animation */ });

  return () => {
    tl.scrollKill();
    tl.kill();
    scrollTrigger.kill();
  };
}, []);
```

### Timeline with Reduced Motion

```javascript
const reduced = useReducedMotion();

if (reduced) {
  gsap.to(element, { opacity: 1, duration: 0 });
} else {
  gsap.to(element, { opacity: 1, duration: 1.2, ease: 'power2.out' });
}
```

## Context Cleanup Checklist

- [ ] `gsap.killTweensOf()` for animated elements.
- [ ] `timeline.kill()` on unmount.
- [ ] `reversed` timeline on skip.
- [ ] `scrollTrigger?.kill()` if ScrollTrigger used.
- [ ] `useEffect` cleanup returns for all GSAP references.
- [ ] `geometry.dispose()` for Three.js geometry.
- [ ] `texture.dispose()` for Three.js textures.
- [ ] `material.dispose()` for Three.js materials.
- [ ] `cancelAnimationFrame()` for custom animation frames.

## Scene Transition Types

| Transition | Duration | Ease | Use |
|-----------|----------|------|-----|
| Curtain reveal | 1.2s | `power2.inOut` | dark-romance, editorial |
| Envelope open | 1.15s | `power2.inOut` | envelope family, wax-stationery |
| 3D book page | 1.2s | `power2.inOut` | book family |
| Floral bloom | 1.05s | `power3.out` | floral, four-seasons |
| Editorial slide | 0.95s | `expo.out` | editorial, shapes-editorial |
| Minimal shift | 0.8s | `power2.out` | minimal, plain |
| Typographic reveal | 0.95s | `expo.out` | typography-first |
| Glass layer | 1.05s | `power2.out` | glass, overlay |
| Paper unfurl | 1.15s | `power2.out` | vintage, paper |
| Curtain + crown | 1.25s | `power2.inOut` | royal, ceremonial |

## Skip Behavior

### Skip Triggers

| Trigger | Description |
|---------|-------------|
| `.sequence-skip` | Appears after opening starts (800ms). |
| `.opener__skip` | For 3D openers (envelope, book). |
| `.reveal__skip` | For 2D reveals (curatorial, editorial). |
| Click outside | Dismisses modal/overlay. |
| Escape key | Closes current interaction. |

### Skip Persistence

- Remembered in `localStorage` (key: `invitation-skip-{invitationId}`).
- Survives page reload.
- Can be cleared by clicking "view invitation again".

### Skip Animation

- Immediate; no fade-out of animated elements.
- Content visible instantly after skip.
- Any in-progress timeline is killed, not completed.

## Reduced Motion

### Implementation

```javascript
const reduced = useReducedMotion();

if (reduced) {
  // Skip all animations, show final state
  gsap.to(element, { opacity: 1, duration: 0 });
} else {
  // Normal animation
  gsap.to(element, { opacity: 1, duration: 1.2, ease: 'power2.out' });
}
```

### Reduced Motion Fallbacks

| Animation Type | Fallback |
|----------------|----------|
| GSAP timeline | Skip to end, show final state only. |
| CSS transitions | Instant to final state, no transition. |
| Page transitions | Instant appear, no fade/slide. |
| Hover effects | No hover, element static. |
| Particle effects | Removed entirely. |
| Parallax movement | Static, no movement. |
| Page flip/3D open | 2D instant transition, or skip. |
| Scroll-driven animations | Disabled, content immediate. |

### Accessibility

- `prefers-reduced-motion: reduce` detected via `useReducedMotion()` hook.
- All animations respect the preference.
- Skip button always available (800ms after open).
- Content visible without waiting for animation.
- Screen reader can access all content regardless of animation state.

## ScrollTrigger Configuration

### Common Settings

| Setting | Typical Value | Description |
|---------|--------------|-------------|
| `trigger` | `.section` or specific element | What to observe. |
| `start` | `'top top'` or `'top 80%'` | When animation starts. |
| `end` | `'bottom bottom'` or `'bottom 20%'` | When animation ends. |
| `scrub` | `1` (sync with scroll) or `false` (play once) | Sync or not. |
| `toggleActions` | `'play reverse play reverse'` | On enter/leave each way. |
| `pin` | `true` or `false` | Pin trigger during animation. |
| `fastClamp` | `true` | Clamp to start/end bounds. |

### Disable on Mobile

```javascript
const isMobile = window.matchMedia('(max-width: 768px)').matches;
const reduced = useReducedMotion();

if (!isMobile && !reduced) {
  // Initialize ScrollTrigger
}
```

### Destroy on Unmount

```javascript
useEffect(() => {
  const scrollTrigger = ScrollTrigger.create({ /* config */ });
  return () => scrollTrigger.kill(); // cleanup on unmount
}, []);
```

## Common Animation Mistakes

### GSAP-Specific

- Forgetting `timeline.kill()` on unmount → memory leak.
- Not using `gsap.context()` → global timeline interference.
- Animating `width`/`height` instead of `transform: scale` → layout thrash.
- Not cleaning up ScrollTrigger → scroll behavior broken.
- Using `gsap.from()` with `opacity: 0` and no `to` → element invisible.
- Multiple timelines on same element → conflict.

### CSS-Specific

- `transition: all` (too broad, performance cost).
- `will-change` on too many elements (GPU memory).
- Animating `box-shadow` directly (expensive).
- Not using `transform: translate3d()` for GPU acceleration.
- `animation: infinite` without purpose (distracting).

### Three.js-Specific

- Not disposing resources → memory leak.
- `useFrame` running when not needed → unnecessary CPU.
- Too many segments in geometry → performance drop.
- `meshStandardMaterial` with reflections → heavy on mobile.
- Not respecting `prefers-reduced-motion` → accessibility failure.

### Mobile-Specific

- 3D on mobile (too heavy, fallback needed).
- Scroll-driven animations on mobile (unreliable).
- Autoplay video on mobile (data/battery).
- No tap-to-skip on mobile (user trapped).
- Animation duration too long on mobile (patience).

## Performance Rules

### Animation Performance

- Limit concurrent animations to 3–5 elements.
- Use `will-change: transform` sparingly (max 3 elements).
- Avoid animating `width`, `height` (use `transform: scale`).
- Avoid animating `box-shadow` (use opacity on pseudo-element).
- Use `transform: translate3d()` for GPU acceleration.
- Keep animation duration under 1.5s (guest patience).
- Use `requestAnimationFrame` for custom animations.

### GSAP Performance Tips

- Use `gsap.set()` for initial state, not CSS.
- Use `gsap.quickSetter` for frequently updated values.
- Use `gsap.ticker` instead of `requestAnimationFrame` for GSAP-managed loops.
- Batch DOM updates via `gsap.batch()`.
- Use `gsap.defaults()` for consistent settings.

### Three.js Performance

- Dispose geometry, textures, materials on unmount.
- Use `useInView` to pause off-screen scenes.
- Reduce segment count on low-end devices.
- Use `meshLambertMaterial` (no gloss).
- Use `useFrame` sparingly (only when needed).
- Cancel animation frames on unmount.

### Mobile Performance

- No 3D on mobile (fallback to 2D).
- No scroll-driven animations on mobile.
- Max 3 CSS animations simultaneously.
- Max 50 DOM nodes per scene.
- Lazy load images below fold.
- Video: poster only, tap to play.

## Quality Checklist

For every template with animation:

- [ ] Animation has a clear purpose.
- [ ] GSAP timeline created with `gsap.context()`.
- [ ] Timeline killed on component unmount.
- [ ] ScrollTrigger killed on component unmount.
- [ ] Three.js resources disposed on unmount.
- [ ] Reduced-motion fallback implemented.
- [ ] Skip button available after 800ms (desktop).
- [ ] Skip button available immediately (mobile).
- [ ] Content visible without waiting for animation.
- [ ] No animation blocks access to event info.
- [ ] Animation duration ≤ 1.5s.
- [ ] Concurrent animations ≤ 5 elements.
- [ ] `will-change` used on ≤ 3 elements.
- [ ] No `width`/`height` animation (use transform).
- [ ] No `box-shadow` animation (use pseudo-element).
- [ ] Mobile: no 3D, no scroll-driven animations.
- [ ] Mobile: tap-to-skip immediate.
- [ ] Screenshots verified at 390px and 1440px.
- [ ] No console errors during animation.
- [ ] No memory leaks (repeat open/close 5×).
- [ ] Reduced motion respected (test with OS setting).
- [ ] Screen reader can access all content.
- [ ] Keyboard navigation works during animation.
- [ ] Skip button has `aria-label`.
- [ ] Focus ring visible on interactive elements.
- [ ] Contrast maintained during animation.
- [ ] No layout shift after animation completes.
- [ ] No invisible interactive elements.
- [ ] No animation conflicts between components.
- [ ] No duplicate timelines on same element.
- [ ] No uncontrolled autoplay.
- [ ] Animation complements, does not compete with, design.
- [ ] Mobile performance acceptable (no frame drops below 30fps).
- [ ] Screenshot matches intended design after animation completes.

## Related Skills

- `threejs-experience-engineering`: 3D scenes.
- `interactive-paper-design`: Paper-like materials.
- `mobile-visual-engineering`: Mobile fallback.
- `production-product-qa`: Final verification gate.
