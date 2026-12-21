# Visual Performance Report

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Performance Philosophy

Advanced visuals must not destroy performance. Every visual effect has a cost.
Measure, optimize, and fallback.

### Core Rules

- Lazy load assets not immediately visible.
- Appropriate asset compression.
- Efficient texture dimensions.
- Device-aware effects.
- Reduced-motion fallbacks.
- Proper resource cleanup.
- No unnecessary 3D scenes.
- No media loading for unviewed templates.

## 2. Current Performance Baseline

### Build Output (from prior verification)

| Asset | Size (raw) | Size (gzip) |
|-------|-----------|-------------|
| Main index | ~733 kB | ~199 kB |
| Three.js chunk | ~816 kB | ~219 kB |
| InvitationPublic | ~31.6 kB | ~9 kB |
| Editor | ~97 kB | ~30 kB |

### Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| LCP (Largest Contentful Paint) | < 2.5s | Not measured |
| FID (First Input Delay) | < 100ms | Not measured |
| CLS (Cumulative Layout Shift) | < 0.1 | Not measured |
| Time to Interactive | < 3.5s | Not measured |
| Bundle size (main) | < 200 kB (gzip) | ~199 kB |

### Known Performance Concerns

- Three.js chunk is large (~816 kB raw, ~219 kB gzip).
- Main index chunk is near 200 kB gzip target.
- Image assets not yet optimized (no WebP, no srcset).
- Video assets not yet compressed for web.
- No lazy loading for below-fold images.
- No service worker for caching.

## 3. Texture Optimization

### Three.js Textures

| Texture | Current | Target | Optimization |
|---------|---------|--------|--------------|
| Page texture | 1024px | 512px (mobile) | Scale based on device |
| Cover texture | 1024px | 1024px (desktop) | Keep on desktop |
| Endpaper texture | 512px | 256px (mobile) | Scale based on device |
| Wax seal | 256px | 128px (mobile) | CSS, not texture |

### Texture Rules

- Maximum texture size: 2048px (desktop quality), 512px (mobile).
- Use `anisotropy: 1` on mobile, `4` on desktop.
- Dispose textures on component unmount.
- Use `useInView` to pause off-screen texture loading.
- Prefer compressed formats (KTX2, Basis) where Three.js supports.

### Texture Scaling by Device

| Device | Page Texture | Cover Texture | Anisotropy |
|--------|-------------|---------------|------------|
| Mobile (390px) | 512px | 512px | 1 |
| Tablet (768px) | 768px | 768px | 2 |
| Desktop (1440px) | 1024px | 1024px | 4 |
| High-end | 2048px | 2048px | 8 |

## 4. Image Optimization

### Image Formats

| Format | Use Case | Browser Support |
|--------|----------|-----------------|
| WebP | Primary (smaller than JPG) | 95%+ |
| JPG | Fallback for older browsers | 100% |
| PNG | Transparent images only | 100% |
| SVG | Icons, patterns, simple graphics | 100% |
| AVIF | Next-gen (smaller than WebP) | 80%+ |

### Image Sizing

| Image Type | Mobile | Tablet | Desktop |
|------------|--------|--------|---------|
| Hero image | 480px | 768px | 1440px |
| Gallery thumbnail | 200px | 300px | 400px |
| Template cover | 300px | 400px | 600px |
| Poster (video) | 480px | 768px | 1024px |

### Image Loading Rules

- `loading="lazy"` for below-fold images.
- `loading="eager"` for above-fold hero only.
- `srcset` for responsive images.
- `sizes` attribute to guide browser selection.
- Placeholder: blur-up or solid color.
- No layout shift: set `width` and `height` attributes.

### Example

```html
<img
  src="hero-480.webp"
  srcset="hero-480.webp 480w, hero-768.webp 768w, hero-1440.webp 1440w"
  sizes="(max-width: 480px) 480px, (max-width: 768px) 768px, 1440px"
  width="1440"
  height="810"
  loading="eager"
  alt="Invitation hero"
/>
```

## 5. Video Optimization

### Video Formats

| Format | Use Case | Size (typical) |
|--------|----------|----------------|
| MP4 (H.264) | Primary (universal) | 5–10 MB for 10s |
| WebM (VP9) | Secondary (smaller) | 3–7 MB for 10s |
| Poster (JPG) | Before play | 50–100 KB |

### Video Rules

- Video max duration: 10 seconds (looping background).
- Video resolution: 720p max (1080p too heavy).
- Bitrate: 2–4 Mbps for 720p.
- `preload="metadata"` (not auto).
- `controls` hidden on mobile.
- Play on tap, not autoplay.
- Pause after reading phase (not loop).

### Video Poster

- Generated from first frame of video.
- Place in `public/posters/`.
- Naming: `garden-path-desktop.jpg`, `garden-path-mobile.jpg`.
- Size: max 100 KB, 1024px wide.
- WebP format preferred (smaller).

### Mobile Video

- Poster only on mobile (no video play by default).
- Tap to play (user gesture).
- `save-data` detection: poster only, no video.
- Reduced motion: poster only, no video.

## 6. 3D Geometry Optimization

### Geometry Rules

| Geometry | Segments | Triangles | Use |
|----------|----------|-----------|-----|
| Book page | 8–16 segments | 50–100 | Page curl |
| Envelope flap | 8–16 segments | 50–100 | Flap swing |
| Envelope body | 4–8 segments | 20–50 | Body shape |
| Wax seal | 4–8 segments | 20–40 | Seal shape |
| Simple shape | 4–8 segments | 10–30 | Transition |

### Quality Tiers

| Tier | Segments | Textures | Shadows | Devices |
|------|----------|----------|---------|---------|
| `performance` | low (4–8) | 512px | off | all |
| `standard` | medium (8–16) | 1024px | soft | most |
| `quality` | high (16–32) | 2048px | enabled | high-end |

### Device Detection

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

- Dispose geometry on component unmount: `geometry.dispose()`.
- Dispose texture on component unmount: `texture.dispose()`.
- Dispose material on component unmount: `material.dispose()`.
- Cancel animation frames: `cancelAnimationFrame(rafId)`.
- Use `useInView` to pause off-screen scenes.

## 7. CSS Performance

### Expensive CSS Properties

| Property | Cost | Alternative |
|----------|------|-------------|
| `filter: blur()` | High | Use solid color or pre-blurred image |
| `backdrop-filter` | High | Use solid color with opacity |
| `box-shadow` (large blur) | Medium | Use pseudo-element with opacity |
| `transform: scale()` | Low | GPU-accelerated, use freely |
| `opacity` | Low | GPU-accelerated, use freely |
| `will-change` | Memory | Use sparingly, only when needed |
| `position: fixed` | Layout | Avoid; use sticky or absolute |

### CSS Performance Rules

- Use `transform` and `opacity` for animations (GPU-accelerated).
- Avoid animating `width`, `height`, `top`, `left`, `margin`, `padding`.
- Use `will-change` on max 3 elements at a time.
- Use `contain: layout style paint` for isolated components.
- Avoid `filter: blur()` on scroll-animated elements.
- Use `border-radius` sparingly (not on scroll-animated elements).
- Use `background-image` with `background-size: cover` for large images.

### `contain` Property

```css
/* Isolate component for performance */
.invitation-card {
  contain: layout style paint;
}

/* Prevent layout shift */
.invitation-card {
  contain: layout;
}
```

## 8. Mobile Performance

### Mobile Limits

| Resource | Limit | Notes |
|----------|-------|-------|
| DOM nodes per scene | < 50 | Keep scenes simple |
| Concurrent CSS animations | ≤ 3 | Avoid jank |
| Image size | ≤ 480px width | Optimize for mobile |
| Video | Poster only | Tap to play |
| 3D | Never | Use 2D fallback |
| `will-change` | ≤ 3 elements | GPU memory |
| `filter` effects | None | Too expensive |
| `backdrop-filter` | None | Too expensive |

### Mobile Optimization Checklist

- [ ] No 3D on mobile (2D fallback).
- [ ] No scroll-driven animations on mobile.
- [ ] No autoplay video (poster only).
- [ ] Images lazy-loaded below fold.
- [ ] Tap targets ≥ 44×44px.
- [ ] No horizontal scroll.
- [ ] Single column layout.
- [ ] `save-data` respected (poster only).
- [ ] Reduced motion respected.
- [ ] No `filter` effects on scroll.

## 9. Lazy Loading Strategy

### What to Lazy Load

| Resource | When to Load | How |
|----------|--------------|-----|
| Below-fold images | On scroll into view | `loading="lazy"` |
| Gallery images | On scroll into view | `loading="lazy"` |
| Map iframe | On tap or scroll into view | `loading="lazy"` |
| 3D scene | On interaction or view | `useInView` + dynamic import |
| Music player | On first interaction | Dynamic import |
| RSVP form | On scroll into view | Dynamic import |
| Video | On tap or interaction | Poster first, video on tap |

### Dynamic Imports

```javascript
// Lazy load RSVP form
const RsvpCard = lazy(() => import('./RsvpCard'));

// Lazy load 3D scene
const BookScene = lazy(() => import('./three/BookScene'));

// Lazy load map
const MapEmbed = lazy(() => import('./MapEmbed'));
```

### Preload Critical Resources

```html
<!-- Preload hero image -->
<link rel="preload" as="image" href="hero-1440.webp" imagesrcset="hero-480.webp 480w, hero-768.webp 768w, hero-1440.webp 1440w" imagesizes="(max-width: 480px) 480px, (max-width: 768px) 768px, 1440px" />

<!-- Preload primary font -->
<link rel="preload" as="font" href="cormorant.woff2" type="font/woff2" crossorigin />
```

## 10. Resource Cleanup

### Component Unmount Cleanup

```javascript
useEffect(() => {
  // Setup
  const timeline = gsap.timeline({ /* config */ });
  const scrollTrigger = ScrollTrigger.create({ /* config */ });

  // Cleanup
  return () => {
    timeline.kill();
    scrollTrigger.kill();
    gsap.killTweensOf(animatedElements);
  };
}, []);
```

### Three.js Cleanup

```javascript
useEffect(() => {
  // Setup
  const geometry = new THREE.PlaneGeometry(...);
  const texture = createPageTexture(...);
  const material = new THREE.MeshLambertMaterial({ map: texture });

  // Cleanup
  return () => {
    geometry.dispose();
    texture.dispose();
    material.dispose();
  };
}, []);
```

### Event Listener Cleanup

```javascript
useEffect(() => {
  const handler = (e) => { /* handle */ };
  window.addEventListener('resize', handler);

  return () => window.removeEventListener('resize', handler);
}, []);
```

## 11. Performance Testing

### Metrics to Measure

| Metric | Tool | Target |
|--------|------|--------|
| LCP | Lighthouse | < 2.5s |
| FID | Lighthouse | < 100ms |
| CLS | Lighthouse | < 0.1 |
| TTI | Lighthouse | < 3.5s |
| Bundle size | Vite build | < 200 kB (gzip) |
| FPS during animation | Chrome DevTools | ≥ 30fps (mobile), ≥ 60fps (desktop) |
| Memory leak | Chrome DevTools | No leak after 5 open/close cycles |

### Testing Commands

```bash
# Build and check bundle size
npm run build

# Run Lighthouse (requires Chrome)
npx lighthouse http://localhost:5173 --output html --output-path ./lighthouse.html

# Check FPS during animation (manual)
# Chrome DevTools → Performance → Record → Play animation → Stop → Check FPS
```

### Performance Checklist

- [ ] LCP < 2.5s on mobile.
- [ ] FID < 100ms.
- [ ] CLS < 0.1.
- [ ] TTI < 3.5s.
- [ ] Bundle size < 200 kB (gzip) main.
- [ ] FPS ≥ 30fps on mobile during animation.
- [ ] FPS ≥ 60fps on desktop during animation.
- [ ] No memory leak after 5 open/close cycles.
- [ ] No layout shift after animation completes.
- [ ] Images lazy-loaded below fold.
- [ ] Video not autoplayed on mobile.
- [ ] 3D skipped on mobile.
- [ ] Reduced motion respected.
- [ ] Save-data respected.
- [ ] No console errors during animation.
- [ ] Screenshots verified at 390px and 1440px.
- [ ] No horizontal scroll at any viewport.
- [ ] Tap targets ≥ 44×44px.
- [ ] Text readable at 120% zoom.
- [ ] All event info accessible without excessive scrolling.

## 12. Known Performance Limitations

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| Three.js chunk large (~816 kB) | Initial load | Lazy load only when needed |
| Main index near 200 kB | Initial load | Code splitting, tree shaking |
| No image optimization | Large payload | WebP, srcset, lazy loading |
| No video compression | Large payload | FFmpeg compression, poster |
| No service worker | No offline caching | Add in future |
| No CDN | Slow asset delivery | Use Vercel/Netlify CDN |
| No AVIF support | Larger images | Use WebP fallback |

## 13. Future Performance Work

- [ ] Implement WebP/AVIF image formats.
- [ ] Add `srcset` for all images.
- [ ] Compress video assets with FFmpeg.
- [ ] Add service worker for offline caching.
- [ ] Implement code splitting for Three.js.
- [ ] Add CDN for static assets.
- [ ] Implement virtual scrolling for gallery (if > 50 items).
- [ ] Use KTX2/Basis for Three.js textures.
- [ ] Add performance monitoring (Web Vitals).
- [ ] Implement progressive image loading (blur-up).

## 14. Quality Checklist

For every template after visual changes:

- [ ] LCP < 2.5s (or not significantly worse).
- [ ] No layout shift after animation.
- [ ] FPS ≥ 30fps on mobile during animation.
- [ ] Memory no leak after 5 open/close.
- [ ] Images lazy-loaded below fold.
- [ ] Video not autoplayed on mobile.
- [ ] 3D skipped on mobile.
- [ ] Reduced motion respected.
- [ ] Save-data respected.
- [ ] No console errors.
- [ ] Screenshots verified at 390px and 1440px.
- [ ] No horizontal scroll.
- [ ] Tap targets ≥ 44×44px.
- [ ] Text readable at 120% zoom.
- [ ] Bundle size not significantly increased.
- [ ] Template count unchanged (211).
- [ ] All audit scripts pass.
- [ ] Build passes.
- [ ] Typecheck passes.
- [ ] Tests pass.
