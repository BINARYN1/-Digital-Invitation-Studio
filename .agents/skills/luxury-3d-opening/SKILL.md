---
name: luxury-3d-opening
description: Sophisticated 3D invitation opening experience with depth, perspective and cinematic quality.
---

# Luxury 3D Opening Experience

## 8 Creative Opening Concepts

Each concept uses existing Three.js architecture (BookScene, EnvelopeScene, CurtainReveal).

### 1. Luxury Invitation Box
- **Concept**: A velvet-lined box opens to reveal the invitation card.
- **Implementation**: EnvelopeScene variant with box lid animation.
- **Motion**: Lid rotates up, card slides out with depth.
- **Material**: Velvet texture, gold trim, paper card.
- **Duration**: 2.5s.
- **Responsive**: Static cover on mobile (2D fallback).

### 2. Three-Dimensional Envelope
- **Concept**: Physical envelope with flap, body, pocket and wax seal.
- **Implementation**: Existing EnvelopeScene with improved depth.
- **Motion**: Seal breaks, flap swings, lining shows, card rises.
- **Material**: Paper texture, wax seal, envelope lining.
- **Duration**: 3.0s.
- **Responsive**: Simplified envelope on mobile.

### 3. Rotating Wax Seal
- **Concept**: A rotating wax seal opens to reveal the invitation.
- **Implementation**: EnvelopeScene variant with seal rotation.
- **Motion**: Seal rotates 180°, cracks, then splits.
- **Material**: Wax texture, metallic ink, paper.
- **Duration**: 2.0s.
- **Responsive**: Static seal on mobile.

### 4. Layered Paper Invitation
- **Concept**: Multiple paper layers unfold like an accordion.
- **Implementation**: BookScene variant with layered pages.
- **Motion**: Pages unfold from center, content reveals.
- **Material**: Layered paper, deckle edges, watercolor.
- **Duration**: 3.5s.
- **Responsive**: Single page reveal on mobile.

### 5. Floating Wedding Invitation
- **Concept**: Invitation floats in 3D space, rotates, then settles.
- **Implementation**: BookScene with floating animation.
- **Motion**: Float up, rotate 360°, settle into position.
- **Material**: Floating card, soft shadow, light rays.
- **Duration**: 3.0s.
- **Responsive**: Static float on mobile.

### 6. Palace Doors
- **Concept**: Grand palace doors open to reveal the invitation.
- **Implementation**: CurtainReveal variant with door geometry.
- **Motion**: Doors swing open symmetrically, reveal content.
- **Material**: Wood texture, gold hardware, marble.
- **Duration**: 2.5s.
- **Responsive**: Single door on mobile.

### 7. Floral Book Opening
- **Concept**: A book with floral cover opens with petal animation.
- **Implementation**: BookScene with floral overlay.
- **Motion**: Cover opens, petals fall, pages turn.
- **Material**: Leather cover, floral emboss, paper pages.
- **Duration**: 4.0s.
- **Responsive**: Static cover on mobile.

### 8. Elegant Invitation Folder
- **Concept**: A folder opens to reveal layered invitation cards.
- **Implementation**: EnvelopeScene variant with folder geometry.
- **Motion**: Folder unfolds, cards fan out, content appears.
- **Material**: Linen folder, vellum cards, ribbon.
- **Duration**: 3.0s.
- **Responsive**: Single card on mobile.

---

## Animation Quality Standards

### Depth and Perspective
- Use camera perspective with appropriate FOV (35-50°).
- Layer objects at different z-depths for parallax.
- Use shadow casting for grounding.
- Maintain realistic scale (1 unit = ~1 meter).

### Layered Movement
- Foreground moves faster than background.
- Use different easing for each layer.
- Add subtle rotation to depth.
- Maintain visual hierarchy.

### Controlled Rotation
- Maximum 360° rotation for any object.
- Use ease-in-out for rotation.
- Prevent over-rotation.
- Smooth transitions between rotation states.

### Realistic Opening Transitions
- Physics-based animation (gravity, momentum).
- Spring-like motion for natural feel.
- Damping for settling.
- No instant state changes.

### Typography Reveal
- Names appear after opening completes.
- Use fade-in with slight scale.
- Stagger multiple lines.
- Maintain readability.

### Content Transition
- Smooth fade from 3D to 2D.
- No jarring cuts.
- Maintain visual continuity.
- Preserve user context.

---

## GSAP Integration

### Timeline Management

```typescript
const tl = gsap.timeline({
  onComplete: () => { /* cleanup */ }
});

// Add tweens with proper timing
tl.to(object, { rotation: Math.PI, duration: 1.5, ease: 'power2.inOut' })
  .to(card, { position: { y: 1 }, duration: 1.0, ease: 'power3.out' }, '-=0.5');
```

### Cleanup Rules

- Use `gsap.context()` for all timelines.
- Revert context on unmount.
- Clear all timers on cleanup.
- Remove all event listeners.
- Dispose of Three.js objects.

### Responsive Animation Behavior

- Desktop: Full 3D animation with all effects.
- Tablet: Reduced 3D complexity (fewer polygons).
- Mobile: 2D fallback (StaticCover).
- Reduced motion: Static cover with fade-in.
- Save-data: Static cover only.

---

## Interaction Design

### Opening Gesture
- Click or tap on the opening element.
- Drag to open (optional).
- Keyboard: Enter or Space key.
- Swipe gesture on mobile.

### Replay
- Replay button appears after opening.
- Resets to initial state.
- Smooth transition back to start.
- Prevents accidental re-trigger during animation.

### Preventing Repeated Triggers
- Use `opening` state flag.
- Disable button during animation.
- Debounce rapid clicks.
- Single-use gesture lock.

---

## Performance

### Lightweight Alternatives
- Static cover for low-powered devices.
- Reduced polygon count for mobile.
- Simplified materials (Lambert instead of Standard).
- Lower texture resolution.
- Skip 3D entirely on save-data mode.

### Quality Profiles

| Profile | Polygons | Textures | Materials | Shadows |
|---------|----------|----------|-----------|---------|
| High | Full | 1024px | Standard | Yes |
| Medium | 75% | 512px | Lambert | No |
| Low | 50% | 256px | Basic | No |
| Fallback | 0 (2D) | N/A | N/A | N/A |

### Reduced Motion
- Respect `prefers-reduced-motion` media query.
- Provide static cover fallback.
- Fade-in instead of complex animation.
- No rotation or movement.

---

## QA Checklist

### Desktop (1440px, 1920px)
- [ ] 3D scene renders correctly.
- [ ] Animation completes without error.
- [ ] No console errors.
- [ ] Skip button works.
- [ ] Replay works.
- [ ] Reduced motion respected.
- [ ] Performance ≥ 30fps.
- [ ] No memory leaks.

### Mobile (320px, 360px, 390px, 430px)
- [ ] 2D fallback shown (no 3D).
- [ ] Static cover renders.
- [ ] Tap targets ≥ 44×44px.
- [ ] No horizontal scroll.
- [ ] Content readable.
- [ ] Skip button works.

### Interaction
- [ ] Click opens invitation.
- [ ] Keyboard (Enter/Space) opens.
- [ ] No repeated triggers.
- [ ] Replay resets correctly.
- [ ] Pause/resume works (controlled mode).

### Performance
- [ ] No memory leaks.
- [ ] Cleanup on unmount.
- [ ] No leaked event listeners.
- [ ] No infinite loops.
- [ ] Bundle size reasonable.

---

## Related Skills

- `threejs-experience-engineering`: Three.js scene setup.
- `gsap-scene-orchestration`: GSAP timeline management.
- `cinematic-scene-design`: Scene composition.
- `mobile-visual-engineering`: Mobile fallback.
- `webgl-performance`: Performance optimization.
- `production-product-qa`: Final verification gate.
