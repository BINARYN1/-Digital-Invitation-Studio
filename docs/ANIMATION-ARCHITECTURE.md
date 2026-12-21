# Animation Architecture

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Animation System Overview

The animation architecture governs all motion in the Digital Invitation Studio. It uses GSAP for timelines, CSS for simple transitions, and Three.js for 3D scenes.

### Core Rules

- Every animation has a purpose.
- Animations enhance, not obscure, content.
- Reduced-motion fallback for all animations.
- GSAP timelines cleaned up on unmount.
- No duplicate timelines.
- No memory leaks.
- No layout jumps.
- No uncontrolled autoplay.
- No animation conflicts.
- No invisible interactive elements.

## 2. Existing Animation Infrastructure

### GSAP Installation

- GSAP 3.x installed as dependency.
- `gsap` object imported from `src/lib/motion.ts`.
- `ScrollTrigger` registered for scroll-driven animations.
- `motionPreset` function for consistent easing/duration.

### Motion Presets (from `src/lib/motion.ts`)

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

### CSS Transitions

- Used for simple hover effects, focus rings.
- `transition: all 0.3s ease` pattern.
- Used in `app.css`, `immersive.css`, `opening-film.css`.

### Three.js Animations

- `useFrame` hook for per-frame updates.
- `progress.current` for damped transitions.
- Page curl, envelope flap, 3D book.
- Cleaned up via `geometry.dispose()`, `texture.dispose()`.

## 3. Timeline Architecture

### Single Context Per Invitation

- Each invitation opens with its own GSAP context.
- Context is reverted on skip or route change.
- No global timeline interference.
- `gsap.context()` wraps all animations.

### Timeline Structure

```javascript
const context = gsap.context(() => {
  const tl = gsap.timeline({
    onComplete: () => setOpening(true),
    onReverseComplete: () => setOpening(false),
  });

  tl.to(element, { /* animation */ });
  // ... more tweens

  // Cleanup
  return () => tl.kill();
}, rootRef);

// On unmount
useEffect(() => () => context.revert(), []);
```

### Timeline Lifecycle

1. Timeline created on open gesture.
2. Timeline plays on user interaction.
3. On skip: `timeline.reverse()` or `timeline.kill()`.
4. On route change: `tl.scrollKill()` and `tl.kill()`.
5. Component unmount: cleanup all GSAP references.

### Context Cleanup Checklist

- [ ] `gsap.killTweensOf()` for animated elements.
- [ ] `timeline.kill()` on unmount.
- [ ] `reversed` timeline on skip.
- [ ] `scrollTrigger?.kill()` if ScrollTrigger used.
- [ ] `useEffect` cleanup returns for all GSAP references.
- [ ] `geometry.dispose()` for Three.js geometry.
- [ ] `texture.dispose()` for Three.js textures.
- [ ] `material.dispose()` for Three.js materials.

## 4. Scene Transition Architecture

### Scene Types

| Scene | Description | Animation Type |
|-------|-------------|----------------|
| Introductory | First scene guest sees | Opening experience (GSAP/3D) |
| Opening | Main invitation content emerges | Content reveal (GSAP) |
| Event info | Venue, accommodation, details | Content shift (CSS/GSAP) |
| Gallery | Guest messages, photos | Overlay or dismiss (CSS) |
| Closing | Thank you, sharing | Fade or slide (CSS/GSAP) |

### Transition Rules

- Each scene transition has a defined GSAP timeline.
- Transitions are reversible (scroll back).
- Skip button appears after 800ms.
- Content visible without waiting for animation.
- No animation blocks access to event info.

### Transition Types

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

## 5. Reduced Motion Architecture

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

## 6. ScrollTrigger Architecture

### When Used

- Templates with scroll-driven scene transitions.
- Templates with progressive image reveals.
- Templates with layered parallax.
- Templates with typography transitions.
- Templates with sequential content reveals.

### Not Used For

- Simple content (names + date + venue only).
- Templates with video opening (video has its own pacing).
- Mobile (all scroll animations disabled).
- Reduced motion (disabled).

### Configuration

```javascript
ScrollTrigger.create({
  trigger: '.section',
  start: 'top top',
  end: 'bottom bottom',
  scrub: 1,
  pin: false,
  fastClamp: true,
  toggleActions: 'play reverse play reverse',
});
```

### Cleanup

```javascript
useEffect(() => {
  const scrollTrigger = ScrollTrigger.create({ /* config */ });
  return () => scrollTrigger.kill(); // cleanup on unmount
}, []);
```

### Mobile Detection

```javascript
const isMobile = window.matchMedia('(max-width: 768px)').matches;
const reduced = useReducedMotion();

if (!isMobile && !reduced) {
  // Initialize ScrollTrigger
}
```

## 7. Performance Considerations

### Animation Performance Rules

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

## 8. Common Animation Mistakes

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

## 9. Quality Checklist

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
