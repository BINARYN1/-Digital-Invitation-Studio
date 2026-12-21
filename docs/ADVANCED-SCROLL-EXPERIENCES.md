# Advanced Scroll Experiences Guide

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Scroll Experience Philosophy

Scroll-based storytelling should enhance, not hinder, access to event information.

### Core Rules

- Progressive reveals as user scrolls.
- Never hijack natural browser scrolling.
- On mobile, simplify or disable expensive effects.
- All important content accessible without excessive scrolling.
- ScrollTrigger used only when it adds genuine value.
- Alternative (non-scroll) path always available.

## 2. Scroll-Driven Scene Transitions

### When Appropriate

- Templates with multiple scenes that benefit from pacing.
- Editorial templates where pacing guides reading.
- Templates with strong visual story flow.
- Desktop-only (mobile gets simplified).

### Not Appropriate

- Templates where content is simple (names + date + venue).
- Templates with video opening (video has its own pacing).
- Templates where scroll hijacking would hide information.
- Mobile (always simplify).

### Implementation

- GSAP ScrollTrigger for scene transitions.
- Each scene occupies viewport height or fraction.
- Progress bar optional (not critical).
- Reverse on scroll-up respectful.

### Example Pattern (Editorial Template)

1. Section 1 (names) in view → fade-in.
2. User scrolls → Section 2 (event title) fades in.
3. Further scroll → Section 3 (date/venue).
4. Final scroll → Section 4 (RSVP/music/gallery).

### Mobile Fallback

- Single column, content all visible.
- No scroll-driven transitions.
- Content one after another, no pacing needed.
- User controls pace naturally.

## 3. Progressive Image Reveals

### When Appropriate

- Templates with hero imagery that benefits gradual reveal.
- Templates where full hero on load would be too heavy.
- Desktop-primary (mobile gets static hero).

### Not Appropriate

- Templates where hero is small part of design.
- Templates with video opening (poster shows, video plays).
- Templates where immediate reveal is design intent.

### Implementation

- Image enters from bottom or top as user scrolls.
- `gsap.from(image, { y: 50, opacity: 0, scrollTrigger: { trigger, start } })`.
- Start: `top 80%` or `center 90%`.
- End: `bottom 20%` or `center 10%`.
- Ease: `power2.out`.

### Mobile Fallback

- Image static on load (no reveal animation).
- Image visible immediately.
- No performance cost on mobile.

### Example

```javascript
gsap.from('.hero-img', {
  y: 100,
  opacity: 0,
  duration: 1,
  ease: 'power2.out',
  scrollTrigger: {
    trigger: '.hero-section',
    start: 'top 80%',
    end: 'bottom 20%',
    toggleActions: 'play reverse play reverse',
  },
});
```

## 4. Controlled Video Progression

### When Appropriate

- Templates with video that has natural progression.
- Opening scene where video length matches scroll/story.
- When video is part of scroll-driven narrative.

### Not Appropriate

- Auto-play video unrelated to scroll.
- Video that continues while user scrolls past event info.
- Mobile (no controlled video progression).

### Implementation

- Video `currentTime` driven by scroll position.
- `scrollTrigger` on video element.
- ` scrub: true` for scroll-driven playback.
- Pause when user interacts (click, tap).

### Example

```javascript
const videoRef = useRef(null);

gsap.to(videoRef.current, {
  currentTime: 1, // play to 1s as user scrolls
  scrollTrigger: {
    trigger: '.video-section',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    onUpdate: (self) => {
      videoRef.current.currentTime = self.progress * videoRef.current.duration;
    },
  },
});
```

### Mobile Fallback

- Poster image shown, no video playback on scroll.
- Video plays on tap, independent of scroll.
- Scroll does not control video.

## 5. Layered Parallax

### When Appropriate

- Templates with multiple visual layers.
- Desktop-only effect (mobile disables).
- Where parallax supports scene depth (not decoration).
- Templates where 3D is not used but depth helps.

### Not Appropriate

- Templates with already-3D scenes (book, envelope).
- Templates where parallax distracts from text.
- Mobile (always disable).
- Templates with busy background already.

### Implementation

- Multiple elements with different `y` speeds.
- `gsap.to(element, { y: -50 * progress, ... })`.
- `smooth` or `relative` speed ratio.
- Maximum 3 layers (performance).

### Example (2 Layers)

```javascript
gsap.to('.layer1', { y: -30, ease: 'none' }, 0);
gsap.to('.layer2', { y: -15, ease: 'none' }, 0);

gsapScrollTrigger.create({
  trigger: '.parallax-section',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: (self) => {
    const t = self.progress;
    gsap.set('.layer1', { y: -30 * t });
    gsap.set('.layer2', { y: -15 * t });
  },
});
```

### Mobile Fallback

- All layers translate `y: 0` (no movement).
- Content remains visible and static.
- No performance impact.

## 6. Typography Transitions

### When Appropriate

- Templates where typography hierarchy reveal benefits from pacing.
- Editorial, typography-first, some shapes-editorial.
- Where type enters in visual hierarchy order.

### Not Appropriate

- Templates where all type appears at once (design intent).
- Templates with video (type appears after video).
- Mobile (simplify).

### Implementation

- Each typographic element enters on scroll progress.
- `gsap.from(element, { opacity: 0, duration: 0.8, scrollTrigger, delay })`.
- Delay per element: 0.1s apart, or based on hierarchy.
- Example order: names → event title → date → venue.

### Example

```javascript
gsap.from('.names', { opacity: 0, duration: 0.8, delay: 0 });
gsap.from('.event-title', { opacity: 0, duration: 0.8, delay: 0.1 });
gsap.from('.date', { opacity: 0, duration: 0.8, delay: 0.2 });
gsap.from('.venue', { opacity: 0, duration: 0.8, delay: 0.3 });
```

### Mobile Fallback

- All type fades in simultaneously.
- No staggered delays.
- `gsap.to(type, { opacity: 1, duration: 0.5 })` on load or tap.

## 7. Sequential Content Reveals

### When Appropriate

- Templates with natural story flow (four-seasons, narrative).
- Where each section logically follows previous.
- Desktop-primary.

### Not Appropriate

- Templates with simple content (names + date only).
- Where content order doesn't tell a story.
- Mobile.

### Implementation

- Each section appears as user reaches it.
- `scrollTrigger` on each section.
- `toggleActions: 'play reverse play reverse'`.
- Optional progress indicator (not critical).

### Example (Four Seasons)

1. Season 1 (spring) → appears at scroll top.
2. User scrolls → Season 2 (summer) fades in.
3. Further → Season 3 (autumn).
4. Final → Season 4 (winter).
5. All four visible together at end.

### Mobile Fallback

- All four seasons shown simultaneously.
- No sequential reveal.
- User sees all at once, controls pace.

## 8. GSAP ScrollTrigger Configuration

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

### Disable on Media Query

```javascript
const isMobile = window.matchMedia('(max-width: 768px)').matches;

if (!isMobile) {
  const scrollTrigger = ScrollTrigger.create({
    // ... config
  });
}

// Or within GSAP 3+:
ScrollTrigger.addEventListener('mediaQuery', (isMatch) => {
  if (isMatch) {
    scrollTrigger.kill();
  }
});
```

### Destroy on Unmount

```javascript
useEffect(() => {
  const tl = gsap.timeline({ scrollTrigger: { /* config */ } });
  return () => tl.scrollKill(); // cleanup on unmount
}, []);
```

## 9. Mobile Scroll Rules

### Always on Mobile

- No scroll hijacking (browser scroll stays natural).
- No pinned sections (breaks touch flow).
- No scroll-driven animations (too heavy, unreliable).
- Content fully visible without horizontal scrolling.

### Simplified on Mobile

- All content present from load (no progressive reveal).
- Images static, no scroll-driven fade-in.
- Type fades in together, not staggered.
- Video: poster on load, tap to play (independent of scroll).
- Touch: swipe navigation for gallery, not scroll-driven.

### Mobile-First Scroll

```javascript
// Only apply scroll effects above breakpoint
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = /Mobi|Android/i.test(navigator.userAgent);

// Apply ScrollTrigger only on desktop + not reduced motion
if (!isMobile && !prefersReducedMotion) {
  // init ScrollTrigger here
}
```

## 10. Accessibility for Scroll

### Screen Reader Considerations

- ScrollTrigger does not affect DOM order.
- Content remains in logical sequence regardless of animation.
- `aria-live` not needed (content not dynamically added/removed).
- Skip navigation available (`.sequence-skip`).

### Keyboard & Scroll

- Arrow keys scroll page (browser default).
- `Space` also scrolls down.
- User control over scrolling preserved.
- No `overflow: hidden` on body that traps keyboard focus.

### Reduced Motion & Scroll

- `prefers-reduced-motion: reduce` disables all scroll animations.
- Content remains accessible (just no animation).
- Fallback: content appears immediately, no pacing.
- Test with reduced motion enabled.

### Example Check

```javascript
const reduced = useReducedMotion();

// Only init ScrollTrigger if not reduced motion
if (!reduced) {
  ScrollTrigger.init({ /* config */ });
}
```

## 10. Quality Checklist

For every template with scroll experiences:

- [ ] Scroll enhances story, does not hide content.
- [ ] No horizontal scroll on any viewport.
- [ ] Mobile: no scroll-driven animations.
- [ ] Mobile: browser-native scroll behavior.
- [ ] Reduced-motion: all scroll animations disabled, content immediate.
- [ ] All event information accessible without excessive scrolling (max 5 screens on mobile).
- [ ] ScrollTrigger properly cleaned up on component unmount.
- [ ] Scroll effects start and end at sensible viewport positions.
- [ ] typography staggers (if any) respect reduced motion.
- [ ] Images load before scroll animations start (no flash of unfinished).
- [ ] Screenshots verified at 390px and 1440px (desktop only for scroll).
