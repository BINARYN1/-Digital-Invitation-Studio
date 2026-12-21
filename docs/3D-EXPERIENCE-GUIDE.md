# 3D Experience Guide

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Available 3D Scene Types

Three.js-based scenes that provide spatial depth and interactive opening.

### Book Scene

#### When Used

- Templates with `threeD: 'book'` family seed.
- Video templates: `video-wedding-1-garden`, `video-wedding-1-arch`.
- Any template where the family seed has `threeD: 'book'`.

#### What It Shows

- 3D book with pages containing invitation content.
- First page reveals names and event title.
- Pages have textures from template (cover, endpapers, page content).
- Spine animation: book opens via rotating pages.

#### Mobile Behavior

- Skip 3D entirely on devices that cannot handle it smoothly.
- Show 2D envelope or curtain opening instead.
- Touch target: tap to start/book open.
- `useReducedMotion()` hook respects user preference.

#### Quality Levels

| Tier | Textures | Shadows | Performance |
|------|----------|---------|-------------|
| `performance` | low-res | off | all devices |
| `standard` | medium-res | soft | most devices |
| `quality` | high-res | enabled | quality devices only |

#### Key Parameters

| Parameter | Default | Notes |
|-----------|---------|-------|
| `material` | `lambert` | matte paper finish |
| `textureScale` | `1.0` | adjustable per template |
| `anisotropy` | `1` | texture filtering |
| `shadows` | `false` | performance |
| `tier` | `standard` | balances look/cost |

### Envelope Scene

#### When Used

- Templates with `threeD: 'envelope'` family seed.
- Video templates: `video-wedding-2-overlay`, `video-wedding-2-letterpress`.
- royal-palace, wax-stationery, and other envelope-family templates.
- Any template where the family seed has `threeD: 'envelope'`.

#### What It Shows

- 3D envelope with flap opening.
- Wax seal (CSS overlay, not 3D) on envelope body.
- Invitation card rises from envelope as flap opens.
- Card settles in front of envelope after full open.

#### Mobile Behavior

- Reduced geometry: fewer segments on cloth simulation.
- Skip to 2D envelope animation (CSS/GSAP).
- Touch: tap flap to open.
- `prefers-reduced-motion` respected.

#### Quality Levels

| Tier | Flap Geometry | Wax Detail | Shadows |
|------|--------------|------------|---------|
| `performance` | 8 segments | none | off |
| `standard` | 16 segments | simple | soft |
| `quality` | 32 segments | detailed | enabled |

## 2. Luxury Envelope Experience

### Description

An envelope opens and reveals a carefully designed invitation.

### Visual Sequence

1. Envelope appears closed on screen.
2. Flap animates upward and outward (GSAP timeline).
3. Wax seal stays positioned on envelope body.
4. Invitation card rises from pocket.
5. Card settles in front of envelope at full open.
6. Guest can interact or proceed to invitation content.

### GSAP Timeline Structure

```javascript
const timeline = gsap.timeline({
  onComplete: () => setOpening(true),
  onReverseComplete: () => setOpening(false),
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

### Mobile Fallback

- CSS/GSAP 2D envelope open.
- Flap rotates in 2D space.
- Card translates upward.
- No 3D geometry.
- Same duration and ease as 3D counterpart.

### Performance

- Keep flap geometry under 20 triangles.
- Use `meshLambertMaterial` (no gloss).
- Shadow only on flap underside if quality tier allows.
- Respect `prefers-reduced-motion` (skip animation, show static envelope).

## 3. Invitation Box Experience

### Description

A premium box opens to reveal the event invitation.

### When Used

- Templates where the design concept implies a box/container.
- Luxury-packaging family with box layout.
- Not all templates; only where box is part of visual concept.

### Visual Sequence

1. Box closed, lid in place.
2. Lid lifts off (hinge animation).
3. Tissue paper or inner lining revealed (optional).
4. Invitation card or paper stack rises.
5. Card settles, box lid can close on interaction.

### Mobile Fallback

- 2D box open: lid slides upward.
- Card rises via translate animation.
- No 3D geometry.
- Same timing and easing.

### Quality Considerations

- Box wood grain texture (small noise overlay).
- Lid hinge as simple rotation.
- No per-pixel reflections.
- Keep triangle count low (box is background element).

## 4. Paper Layers Experience

### Description

Multiple paper layers move to reveal typography and imagery.

### When Used

- Templates needing layered depth without full 3D.
- Four-seasons, hand-painted, and some editorial templates.
- Where layers create visual interest but don't need full spatial depth.

### Visual Sequence

1. 2–3 paper layers stacked, edges aligned.
2. Layers fan out slightly in 3D or translate in 2D.
3. Middle layer rises first, then edges.
4. Typography and imagery emerge from between layers.
5. Layers settle in final positions.

### Mobile Fallback

- 2D layer fan: each layer translates left/right.
- No perspective projection.
- Same easing and duration.
- Touch: swipe to fan layers.

### Performance

- Maximum 3 layers per invitation.
- Each layer: plane geometry, lambert material.
- No shadows between layers (performance).
- Texture scale 0.8–1.2 for subtlety.

## 5. Floral Composition Experience

### Description

Flowers and botanical elements create a natural reveal.

### When Used

- four-seasons, pressed-flowers, hand-painted, botanical family.
- Any template where floral/natural theme benefits from organic motion.

### Visual Sequence

1. Buds/flowers closed/tight around composition.
2. Petals separate, fall outward slightly.
3. Center reveals names/event title.
4. Full botanical composition settled.
5. Gentle drift/motion of loose elements (optional).

### Mobile Fallback

- 2D petal spread: each petal translates outward.
- No 3D perspective.
- Same easing.
- Touch: tap to spread.

### Organic Motion Parameters

| Parameter | Typical Range |
|-----------|--------------|
| Petal rotation | 0–45 degrees |
| Drift speed | 20–60 px/s |
| Separation distance | 10–50 px |
| Duration | 0.8–1.3 seconds |

## 6. Editorial Reveal Experience

### Description

Typography and photographic composition transition like a fashion editorial.

### When Used

- editorial, shapes-editorial, architectural templates.
- Where the design concept mirrors editorial layout reveals.

### Visual Sequence

1. Full-bleed photographic background.
2. Grid overlay fades or slides away.
3. Typographic hierarchy emerges from grid.
4. Key information (names, date) becomes prominent.
5. Full editorial layout settled.

### Mobile Fallback

- Single column type reveal.
- Grid becomes vertical stack.
- Same timing, simplified hierarchy.
- Touch: swipe to advance.

## 7. Architectural Reveal Experience

### Description

Geometric layers create depth and reveal the invitation.

### When Used

- Architectural family templates.
- Where geometric forms are central to design.

### Visual Sequence

1. Geometric layer stack, opaque.
2. Layers separate in perspective.
3. Depth reveals invitation content.
4. Final arrangement with proper depth.
5. Optional: subtle camera move to final position.

### Mobile Fallback

- 2D layer order: vertical stack.
- No perspective, just Z-order.
- Same duration and ease.
- Touch: tap to advance.

## 8. Scene Availability Matrix

| Template Family | Book | Envelope | Box | Layers | Floral | Editorial | Architectural |
|-----------------|------|----------|-----|--------|--------|-----------|----------------|
| luxury-packaging | sometimes | sometimes | sometimes | rarely | rarely | rarely | rarely |
| uzbek-heritage | rarely | sometimes | rarely | rarely | rarely | rarely | rarely |
| dark-romance | rarely | rarely | rarely | rarely | rarely | sometimes | sometimes |
| four-seasons | rarely | rarely | rarely | sometimes | sometimes | rarely | rarely |
| hand-painted | rarely | rarely | rarely | sometimes | sometimes | rarely | rarely |
| shapes-editorial | rarely | rarely | rarely | rarely | rarely | sometimes | sometimes |
| typography-first | rarely | rarely | rarely | rarely | rarely | sometimes | rarely |
| wax-stationery | rarely | sometimes | rarely | rarely | rarely | rarely | rarely |
| royal-palace | rarely | sometimes | rarely | rarely | rarely | rarely | rarely |
| pressed-flowers | rarely | rarely | rarely | sometimes | sometimes | rarely | rarely |
| other | rarely | rarely | rarely | rarely | rarely | rarely | rarely |

*Note: "sometimes" means the family seed specifies it; individual template variation exists.*

## 9. Mobile-Friendly 3D Rules

### When to Skip 3D

- Device reports low `threeDQuality`.
- User enables `prefers-reduced-motion`.
- Frame rate drops below 30fps during preview.
- Battery saver mode active (detect via hardware).

### Fallback Order

1. 2D equivalent animation (GSAP).
2. Static image with "skip" to content.
3. Content directly (no opening animation).
4. Minimal entrance: fade-in only.

### Detection

```javascript
const quality = use3DQuality(); // auto, performance, standard, quality
const reduced = useReducedMotion();
```

### Quality Presets

| Preset | Textures | Shadows | Devices |
|--------|----------|---------|---------|
| `performance` | low (512px) | off | all |
| `standard` | medium (1024px) | soft | most |
| `quality` | high (2048px) | enabled | high-end |

## 10. GSAP Context and Cleanup

### Single Context Per Invitation

- Each invitation opens with its own GSAP context.
- Context is reverted on skip or route change.
- No global timeline interference.

### Timeline Lifecycle

1. Timeline created on open gesture.
2. Timeline plays on user interaction.
3. On skip: `timeline.reverse()` or `timeline.kill()`.
4. On route change: `tl.scrollKill()` and `tl.kill()`.
5. Component unmount: cleanup all GSAP references.

### Motion Presets (from `src/lib/motion.ts`)

| Preset | Typical Use | Ease |
|--------|-------------|------|
| `bloom` | floral, soft open | `power3.out` |
| `crown` | royal, ceremonial | `power2.inOut` |
| `drift` | floral petals, natural | `power2.out` |
| `cinematic` | video openings | `power3.out` |
| `type` | typography focus | `expo.out` |
| `paper` | envelope, paper textures | `power2.out` |
| `line` | minimal shifts | `power2.out` |
| `page` | book pages | `power2.inOut` |
| `flap` | envelope flap | `power2.inOut` |
| `glass` | glass/layers | `power2.out` |

### Context Cleanup Checklist

- [ ] `gsap.killTweensOf()` for animated elements.
- [ ] `timeline.kill()` on unmount.
- [ ] `reversed` timeline on skip.
- [ ] `scrollTrigger?.kill()` if ScrollTrigger used.
- [ ] `useEffect` cleanup returns for all GSAP references.

## 11. Quality Control per 3D Scene

For every template using 3D:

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
