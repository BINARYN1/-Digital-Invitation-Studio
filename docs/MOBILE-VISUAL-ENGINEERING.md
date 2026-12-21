# Mobile Visual Engineering Guide

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Mobile-First Philosophy

Mobile is not a smaller desktop. Each advanced template requires separate mobile review.

### Core Rules

- Portrait composition only.
- Text hierarchy reviewed for portrait.
- Video crop reviewed for portrait.
- Opening animation simplified.
- Touch interaction prioritized.
- Scroll behavior simplified.
- Image proportions reviewed.
- Scene transitions simplified.
- No heavy 3D on devices that cannot handle it.
- All important information readable.
- Tap targets ≥ 44×44px.

## 2. Portrait Composition

### Layout Rules

- Single column layout for content.
- Central element (names, event title) above the fold.
- Key info (date, venue) immediately below.
- RSVP, music, gallery below the fold.
- No horizontal scroll at any point.
- Max 1 full-width element per screen.

### Composition Patterns

| Desktop Pattern | Mobile Adaptation |
|-----------------|-------------------|
| Editorial split (left photo, right text) | Photo above, text below, stacked. |
| Floral arch (centered composition) | Arch scaled down, text below. |
| Photo overlay (full-bleed) | Full-bleed maintained, text overlay. |
| Minimal type (centered) | Centered, larger font size. |
| Letterpress (two columns) | Single column, larger type. |
| Classic frame (bordered) | Border maintained, content centered. |

### Viewport Breakpoints

| Viewport | Typical Devices | Notes |
|----------|----------------|-------|
| 360px | Older Android, small phones | Test first. |
| 375px | iPhone SE, smaller phones | Common. |
| 390px | iPhone 14, standard modern phones | Primary mobile target. |
| 430px | iPhone 14 Pro Max, large phones | Large phone. |
| 768px | iPad portrait, tablets | Tablet. |
| 1024px | iPad landscape, small laptops | Tablet landscape. |
| 1280px | Laptop | Standard desktop. |
| 1440px | Desktop | Primary desktop target. |
| 1920px | Large monitor | Wide desktop. |

### Mobile-Specific Sizes

| Element | Mobile Size | Desktop Size |
|---------|-------------|--------------|
| Couple names | 28–36px | 48–64px |
| Event title | 20–24px | 32–40px |
| Date/venue | 12–14px | 16–18px |
| Body text | 14–16px | 16–18px |
| Button tap target | 44–48px | 32–40px |
| RSVP input | 44–48px height | 36–40px height |
| Music player | 44–48px | 40–44px |

## 3. Text Hierarchy on Mobile

### Rules

- Names are the largest element on screen.
- Event title secondary, below names.
- Date/venue below title, smaller.
- RSVP and music links tertiary, small but tap-friendly.
- No text smaller than 12px.
- Line height ≥ 1.4 for body text on mobile.
- Max 45 characters per line on mobile.

### Hierarchy Example (390px)

```
┌─────────────────────────────┐
│                             │
│       [Hero Image/Video]    │
│                             │
│        Couple Names          │  ← 32–36px, largest
│        (Cormorant)           │
│                             │
│        Event Title           │  ← 20–24px, secondary
│                             │
│     Date • Time • Venue      │  ← 12–14px, tertiary
│                             │
│        [RSVP Button]         │  ← 44px tap target
│                             │
└─────────────────────────────┘
```

### Readability Checks

- [ ] Names readable at 390px without zoom.
- [ ] Date/venue readable at 390px without zoom.
- [ ] RSVP button tap target ≥ 44×44px.
- [ ] Music player tap target ≥ 44×44px.
- [ ] No text overflow or truncation.
- [ ] No horizontal scroll at 390px.

## 4. Video Crop on Mobile

### Crop Rules

- Video must crop to template hero aspect ratio.
- Key visual elements (faces, central objects) stay in central crop zone.
- Mobile crop may differ from desktop (same video, different crop).
- On very small screens (360px), show poster only, no video play.
- Video controls: hidden on mobile (tap to play/pause).

### Crop Zones by Template

| Template | Desktop Aspect | Mobile Aspect | Crop Zone |
|----------|---------------|---------------|-----------|
| luxury-packaging | 16:9 | 16:9 | center |
| dark-romance | 2.35:1 | 16:9 | center |
| four-seasons | 16:9 | 1:1 | center |
| other | varies | varies | center |

### Mobile Video Behavior

- Video width: `min(100%, 480px)`.
- Height: auto-ratio based on width.
- Play on tap, pause on tap.
- No autoplay on mobile (battery/data).
- Poster image shown before tap.
- `controls` attribute hidden (custom tap control).

### Example

```css
.video-hero {
  width: min(100%, 480px);
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  object-position: center;
}

@media (max-width: 390px) {
  .video-hero {
    display: none; /* show poster only */
  }
  .video-poster {
    display: block;
  }
}
```

## 5. Opening Animation on Mobile

### Simplification Rules

- Skip complex 3D on mobile.
- Use 2D equivalent or static fallback.
- Reduce animation duration by 20–30%.
- Skip non-essential animations (particles, complex shaders).
- Provide tap-to-skip immediately (no 800ms delay on mobile).
- Respect `prefers-reduced-motion`.

### 3D to 2D Fallback Matrix

| 3D Experience | Mobile Fallback |
|---------------|-----------------|
| Book scene | 2D envelope open (CSS/GSAP) |
| Envelope scene | 2D envelope open (CSS/GSAP) |
| Box scene | 2D box open (CSS/GSAP) |
| Paper layers | 2D layer fan (CSS/GSAP) |
| Floral composition | 2D petal spread (CSS/GSAP) |
| Editorial reveal | 2D grid fade (CSS/GSAP) |
| Architectural reveal | 2D layer stack (CSS/GSAP) |

### Mobile Opening Flow

1. Poster/image visible (no animation).
2. Skip button available immediately (no delay).
3. Tap skip → content visible.
4. Or: tap to start animation (user gesture).
5. Animation plays (2D, simplified).
6. Content visible after animation or skip.

### Mobile Animation Parameters

| Parameter | Mobile | Desktop |
|-----------|--------|---------|
| Duration | 0.6–0.9s | 0.8–1.5s |
| Delay before skip | 0s (immediate) | 800ms |
| Easing | `power2.out` | varies |
| Max elements animated | 3 | 5–8 |
| 3D | never | if device supports |

## 6. Touch Interaction

### Touch Guidelines

- Minimum tap target: 44×44px.
- Touch target can be larger (up to 60×60px) for frequently used.
- Drag distance: minimum 30px to register as drag (not tap).
- Double-tap zoom: allowed on images, disabled on text.
- Press-and-hold: 0.5s delay before action.
- Swipe: 50px minimum horizontal travel.

### Mobile Interaction Flow

1. Invitation opens (poster visible).
2. Skip button available (immediate).
3. Tap skip → content visible.
4. Or: tap to start 2D animation.
5. After animation: content visible.
6. Touch interactions: gallery swipe, RSVP tap, music play.

### Touch Targets by Element

| Element | Minimum | Recommended | Notes |
|---------|---------|-------------|-------|
| Skip button | 44×44px | 48×48px | Bottom-right, always visible. |
| RSVP submit | 44×44px | 48×48px | Full-width on mobile. |
| RSVP input | 44×44px height | 48×48px height | Full-width on mobile. |
| Music play/pause | 44×44px | 48×48px | Bottom-right or inline. |
| Gallery swipe area | Full width | Full width | Horizontal swipe. |
| Close/dismiss | 44×44px | 48×48px | Top-right corner. |
| Navigation arrows | 44×44px | 48×48px | Bottom center. |

### Touch Feedback

- Tap: scale 0.95 → 1.0, 150ms.
- Swipe: element follows finger, inertia on release.
- Press: slight scale, ripple (if supported).
- No hover effects on mobile (touch-only).

## 7. Scroll Behavior on Mobile

### Rules

- No scroll hijacking (browser scroll stays natural).
- No pinned sections (breaks touch flow).
- No scroll-driven animations (too heavy, unreliable).
- Content fully visible without horizontal scrolling.
- Vertical scroll only.

### Mobile Scroll Flow

1. Initial view: hero + names + date (above fold).
2. User scrolls down: venue, RSVP, music, gallery.
3. All content in single vertical column.
4. No horizontal scrolling at any point.
5. Touch: swipe to dismiss gallery/modal.

### Scroll Performance

- Lazy load images below fold.
- Avoid `position: fixed` except skip button.
- Use `will-change: transform` sparingly (max 3 elements).
- Respect `prefers-reduced-motion` (no scroll animations).

## 8. Image Proportions on Mobile

### Rules

- Images fit within mobile viewport (max 390px width).
- Maintain aspect ratio (no distortion).
- Hero image: full-width, 16:9 or 4:3 aspect.
- Gallery images: full-width, 1:1 or 4:3.
- Thumbnails: 80px min height, full-width.
- No image wider than viewport.

### Image Loading

- Lazy load images below fold (`loading="lazy"`).
- Use `srcset` for responsive images.
- WebP format preferred (smaller).
- Fallback to JPG for older browsers.
- Poster images: optimized for mobile (max 480px width).

### Example

```css
.hero-image {
  width: 100%;
  max-width: 480px;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

@media (max-width: 390px) {
  .hero-image {
    aspect-ratio: 4 / 3; /* taller on very small screens */
  }
}
```

## 9. Scene Transitions on Mobile

### Simplification Rules

- One scene at a time (no overlapping).
- Instant transition (no fade, no slide).
- Content visible immediately after skip.
- No animation between scenes (instant switch).
- Reduced motion: always instant.

### Mobile Scene Flow

1. Introductory scene (2D only, poster visible).
2. Skip available immediately.
3. Tap skip → opening scene (content visible).
4. Or: tap to start 2D animation → content visible.
5. Main invitation content visible.
6. Scroll down for more details.

### Scene Transition Checklist

- [ ] Intro → opening: instant (no animation).
- [ ] Opening → content: instant (no animation).
- [ ] Content → gallery: instant (no animation).
- [ ] No overlapping scenes on mobile.
- [ ] No animation between scene switches.
- [ ] Skip button works instantly.
- [ ] Reduced motion: all transitions instant.

## 10. Performance on Mobile

### Limits

- Max 50 DOM nodes per scene.
- Max 3 CSS animations simultaneously.
- No canvas/WebGL on mobile (unless explicitly tested).
- No heavy `filter` effects (blur, drop-shadow on scroll).
- No `will-change` on more than 3 elements.
- Image size: max 480px width for mobile images.

### Lazy Loading

- Images below fold: `loading="lazy"`.
- Videos: poster only, play on tap.
- 3D: never on mobile (fallback).
- Iframes (maps): lazy load, tap to load.

### Battery and Data

- No autoplay video on mobile (data/battery).
- `save-data` detection: show poster only, no video.
- Reduced motion: no animations, no video.
- Respect `prefers-reduced-motion`.

### Example (Save-Data Detection)

```javascript
const saveData = navigator.connection?.saveData || false;
const reduced = useReducedMotion();

if (saveData || reduced) {
  // Show poster only, no video play
  videoRef.current.pause();
  videoRef.current.style.display = 'none';
  posterRef.current.style.display = 'block';
}
```

## 11. Quality Checklist (Mobile)

For every template at mobile viewports (360, 375, 390, 430):

### Layout

- [ ] No horizontal scroll.
- [ ] Single column layout.
- [ ] Central element above fold.
- [ ] Key info immediately below.
- [ ] Tap targets ≥ 44×44px.

### Text

- [ ] Names readable at 390px.
- [ ] Date/venue readable at 390px.
- [ ] No text overflow or truncation.
- [ ] Line height ≥ 1.4 for body.
- [ ] Max 45 chars per line.

### Video

- [ ] Video crops correctly at 390px.
- [ ] Key visual in center crop.
- [ ] Poster matches video first frame.
- [ ] Video plays on tap (not autoplay).
- [ ] Video width ≤ 480px.

### Animation

- [ ] Skip button available immediately.
- [ ] Tap-to-skip works.
- [ ] No 3D on mobile.
- [ ] 2D fallback works.
- [ ] Reduced motion respected.

### Interaction

- [ ] RSVP form tap targets ≥ 44px.
- [ ] Music player tap target ≥ 44px.
- [ ] Gallery swipe works.
- [ ] Close/dismiss works.
- [ ] Keyboard navigation works.

### Performance

- [ ] No horizontal scroll.
- [ ] Images lazy-loaded below fold.
- [ ] Video not autoplayed.
- [ ] 3D skipped on mobile.
- [ ] Reduced motion respected.
- [ ] Save-data respected.

### Accessibility

- [ ] Focus ring visible.
- [ ] Skip button accessible.
- [ ] Content readable at 120% zoom.
- [ ] Screen reader can access all content.
- [ ] No focus traps.

### Screenshots

- [ ] Screenshot at 360px matches design.
- [ ] Screenshot at 375px matches design.
- [ ] Screenshot at 390px matches design.
- [ ] Screenshot at 430px matches design.
- [ ] No layout issues visible in screenshots.
- [ ] No console errors in browser.
