---
name: threejs-experience-engineering
description: Apply Three.js scene engineering for book and envelope experiences.
---

# Three.js Experience Engineering

## Purpose

Use this skill to engineer Three.js scenes (Book Scene, Envelope Scene) ensuring
correct rendering, performance, and mobile fallbacks.

## When to Use

- Implementing or modifying Three.js scenes.
- Debugging rendering issues (NaN warnings, clipping, flicker).
- Optimizing geometry and texture usage.
- Adding mobile fallbacks for 3D scenes.
- Ensuring GSAP and Three.js lifecycle cleanup.

## Book Scene Parameters

### When Used

- Templates with `threeD: 'book'` family seed.
- Video templates: `video-wedding-1-garden`, `video-wedding-1-arch`.
- Any template where family seed has `threeD: 'book'`.

### Quality Levels

| Tier | Textures | Shadows | Performance |
|------|----------|---------|-------------|
| `performance` | low-res (512px) | off | all devices |
| `standard` | medium-res (1024px) | soft | most devices |
| `quality` | high-res (2048px) | enabled | quality devices only |

### Key Parameters

| Parameter | Default | Notes |
|-----------|---------|-------|
| `material` | `lambert` | matte paper finish, no gloss. |
| `textureScale` | `1.0` | adjustable per template. |
| `anisotropy` | `1` | texture filtering. |
| `shadows` | `false` | performance. |
| `tier` | `standard` | balances look/cost. |

### Mobile Fallback

- Skip 3D entirely on devices that cannot handle it smoothly.
- Show 2D envelope or curtain opening instead.
- Touch target: tap to start/book open.
- `useReducedMotion()` hook respects user preference.

### Quality Detection

```javascript
const quality = use3DQuality(); // auto, performance, standard, quality

// Auto-detect based on device
function detectQuality() {
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);
  const memory = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 2;

  if (isMobile || memory < 4 || cores < 4) return 'performance';
  if (memory < 8 || cores < 8) return 'standard';
  return 'quality';
}
```

### Cleanup Rules

- `geometry.dispose()` on component unmount.
- `texture.dispose()` on component unmount.
- `material.dispose()` on component unmount.
- `useFrame` cleanup: return function to revert GSAP/damp values.
- `gsap.context()` wrap all GSAP timelines inside BookScene.

## Envelope Scene Parameters

### When Used

- Templates with `threeD: 'envelope'` family seed.
- Video templates: `video-wedding-2-overlay`, `video-wedding-2-letterpress`.
- royal-palace, wax-stationery, and other envelope-family templates.
- Any template where family seed has `threeD: 'envelope'`.

### What It Shows

- 3D envelope with flap opening.
- Wax seal (CSS overlay, not 3D) on envelope body.
- Invitation card rises from envelope as flap opens.
- Card settles in front of envelope at full open.

### Quality Levels

| Tier | Flap Geometry | Wax Detail | Shadows |
|------|--------------|------------|---------|
| `performance` | 8 segments | none | off |
| `standard` | 16 segments | simple | soft |
| `quality` | 32 segments | detailed | enabled |

### Mobile Fallback

- Reduced geometry: fewer segments on cloth simulation.
- Skip to 2D envelope animation (CSS/GSAP).
- Touch: tap flap to open.
- `prefers-reduced-motion` respected.

### Envelope Dimensions (world units)

| Dimension | Value | Notes |
|-----------|-------|-------|
| `W` (width) | `3` | envelope body width. |
| `H` (height) | `2.04` | envelope height. |
| `PAPER` (depth) | `0.028` | paper thickness. |
| `FLAP_DEPTH` | `H * 0.66` | flap extrusion depth. |
| `PIVOT_Y` | `H / 2` | flap pivot vertical. |
| `PIVOT_Z` | `0.032` | flap pivot depth. |
| `POCKET_H` | `H * 0.87` | pocket height. |
| `POCKET_Y` | `-0.095` | pocket vertical offset. |
| `CARD_START_Y` | `-0.16` | card starting Y position. |

### Flap Animation

```javascript
// GSAP timeline for envelope flap
const timeline = gsap.timeline({
  onComplete: () => setOpening(true),
});

// 1. Flap lifts
timeline.to(flapRef.current.rotation, {
  x: -45, // flap angle
  duration: experience.duration,
  ease: experience.ease,
});

// 2. Card rises
timeline.to(cardRef.current.position, {
  y: 0.2, // rise distance
  duration: experience.duration,
  ease: experience.ease,
  delay: experience.duration * 0.1,
});

// 3. Wax seal subtle rotation
timeline.to(sealRef.current.rotation, {
  z: 2,
  duration: experience.duration * 0.5,
  ease: 'power2.out',
  delay: experience.duration * 0.2,
});
```

### Mobile Fallback (2D)

- Flap rotates in 2D space.
- Card translates upward.
- No 3D geometry.
- Same duration and ease as 3D counterpart.

### Cleanup Rules

- `geometry.dispose()` on component unmount.
- `texture.dispose()` on component unmount.
- `material.dispose()` on component unmount.
- `useFrame` cleanup: stop damping, reset values.
- `gsap.context()` wrap all GSAP timelines inside EnvelopeScene.

## General Three.js Rules

### Always Provide

- [ ] Scene renders at 390px viewport.
- [ ] Scene renders at 1440px viewport.
- [ ] Mobile fallback activates on reduced motion or low-end device.
- [ ] Skip button works and advances to content.
- [ ] No memory leaks on repeated opens/closes.
- [ ] Texture loading does not block paint.
- [ ] Shadows (if enabled) do not cause flicker.
- [ ] Wax seal (if applicable) CSS overlay aligns with 3D geometry.
- [ ] Video (if template has video) plays after scene completes.
- [ ] Screenshot matches intended design.
- [ ] Reduced-motion fallback works.
- [ ] No invisible interactive elements.

### Never Do

- [ ] Forget `geometry.dispose()` → memory leak.
- [ ] Forget `texture.dispose()` → memory leak.
- [ ] Forget `material.dispose()` → memory leak.
- [ ] Use `useFrame` when not needed → unnecessary CPU.
- [ ] Exceed segment counts for quality tier → performance drop.
- [ ] Use point lights that create moving shadows on scroll.
- [ ] Apply `blur` on or near readable text.
- [ ] Forget to respect `prefers-reduced-motion`.
- [ ] Render 3D on mobile without fallback.
- [ ] Forget GSAP timeline cleanup.
- [ ] Use uncontrolled autoplay.
- [ ] Create animation conflicts with other components.

### Performance Targets

| Metric | Target |
|--------|--------|
| FPS during 3D scene (desktop) | ≥ 60fps |
| FPS during 3D scene (mobile fallback) | N/A (use 2D) |
| Memory after 5 open/close cycles | No leak |
| Load time with 3D scene | < 2s on broadband |
| Texture memory | < 50MB total across all templates |

### Device Detection

```javascript
const quality = use3DQuality();

if (quality === 'performance') {
  // Low-res textures, no shadows, all devices.
} else if (quality === 'standard') {
  // Medium-res textures, soft shadows, most devices.
} else if (quality === 'quality') {
  // High-res textures, enabled shadows, high-end devices only.
}
```

### Related Skills

- `gsap-scene-orchestration`: Transition between scenes.
- `interactive-paper-design`: Paper-like materials.
- `mobile-visual-engineering`: Mobile fallback.
- `production-product-qa`: Final verification gate.
