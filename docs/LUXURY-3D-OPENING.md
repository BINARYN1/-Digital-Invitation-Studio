# Luxury 3D Opening Experience

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Creative Directions

### 8 Premium 3D Opening Concepts

Each concept uses the existing Three.js architecture (BookScene, EnvelopeScene, CurtainReveal).

1. **Luxury Invitation Box** — Velvet-lined box with gold trim.
2. **Three-Dimensional Envelope** — Physical envelope with flap, pocket, wax seal.
3. **Rotating Wax Seal** — Wax seal rotates and splits to reveal.
4. **Layered Paper Invitation** — Accordion-folded paper layers.
5. **Floating Wedding Invitation** — Card floats and rotates in 3D space.
6. **Palace Doors** — Grand doors swing open symmetrically.
7. **Floral Book Opening** — Book with floral cover and falling petals.
8. **Elegant Invitation Folder** — Folder unfolds with fanned cards.

## 2. Animation Quality

### Depth and Perspective
- Camera FOV: 35-50°.
- Layered z-depths for parallax.
- Shadow casting for grounding.
- Realistic scale (1 unit ≈ 1 meter).

### Layered Movement
- Foreground moves faster than background.
- Different easing per layer.
- Subtle rotation for depth.
- Visual hierarchy maintained.

### Controlled Rotation
- Maximum 360° rotation.
- Ease-in-out for rotation.
- No over-rotation.
- Smooth transitions.

### Realistic Opening Transitions
- Physics-based (gravity, momentum).
- Spring-like motion.
- Damping for settling.
- No instant state changes.

### Typography Reveal
- Names appear after opening.
- Fade-in with slight scale.
- Staggered lines.
- Readability maintained.

### Content Transition
- Smooth 3D to 2D fade.
- No jarring cuts.
- Visual continuity.
- User context preserved.

## 3. GSAP Integration

### Timeline Management
- Use `gsap.timeline()` with `onComplete` callback.
- Add tweens with proper timing.
- Use relative timing (`-=0.5`).

### Cleanup Rules
- Use `gsap.context()` for all timelines.
- Revert context on unmount.
- Clear all timers on cleanup.
- Remove all event listeners.
- Dispose of Three.js objects.

### Responsive Behavior
- Desktop: Full 3D animation.
- Tablet: Reduced complexity.
- Mobile: 2D fallback (StaticCover).
- Reduced motion: Static cover with fade-in.
- Save-data: Static cover only.

## 4. Interaction Design

### Opening Gesture
- Click or tap on opening element.
- Drag to open (optional).
- Keyboard: Enter or Space.
- Swipe on mobile.

### Replay
- Replay button after opening.
- Resets to initial state.
- Smooth transition.
- Prevents accidental re-trigger.

### Preventing Repeated Triggers
- `opening` state flag.
- Disable button during animation.
- Debounce rapid clicks.
- Single-use gesture lock.

## 5. Performance

### Lightweight Alternatives
- Static cover for low-powered devices.
- Reduced polygon count for mobile.
- Simplified materials (Lambert).
- Lower texture resolution.
- Skip 3D on save-data mode.

### Quality Profiles

| Profile | Polygons | Textures | Materials | Shadows |
|---------|----------|----------|-----------|---------|
| High | Full | 1024px | Standard | Yes |
| Medium | 75% | 512px | Lambert | No |
| Low | 50% | 256px | Basic | No |
| Fallback | 0 (2D) | N/A | N/A | N/A |

## 6. QA Checklist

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
- [ ] 2D fallback shown.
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
- [ ] Pause/resume works.

### Performance
- [ ] No memory leaks.
- [ ] Cleanup on unmount.
- [ ] No leaked event listeners.
- [ ] No infinite loops.
- [ ] Bundle size reasonable.

## 7. Related Skills

- `threejs-experience-engineering`: Three.js scene setup.
- `gsap-scene-orchestration`: GSAP timeline management.
- `cinematic-scene-design`: Scene composition.
- `mobile-visual-engineering`: Mobile fallback.
- `webgl-performance`: Performance optimization.
- `production-product-qa`: Final verification gate.
