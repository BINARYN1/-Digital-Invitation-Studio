---
name: media-performance
description: Load, cache and render invitation media efficiently — lazy gallery posters/cards, video preload and autoplay limits, save-data/reduced-motion fallbacks, image fallback handling, media references, bundle splitting and measurement. Use when adding media or investigating slow loads and memory use.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Media Performance

Large invitation videos and photos must load only when the guest actually needs
them. Measure before claiming an improvement; this project runs on modest
devices with limited RAM.

## When to use

- Adding image/video assets or changing `TemplatePreview`, gallery, cover,
  opening hero, gallery viewer, media library or upload flow.
- A page loads many videos/posters at once, feels heavy, or crashes a low-memory
  device.
- Changing `public/media` assets, posters, `useMediaSrc`, lazy loading or Vite
  chunking.

## Current media architecture and rules

| Item | Current behaviour | Rule |
|---|---|---|
| Gallery cards | `TemplatePreview` film card renders a poster `<img loading="lazy">`; non-film cards render `InvitationCanvas` only when near viewport (IntersectionObserver, larger rootMargin on desktop) | Never autoplay video in gallery cards; keep posters lazy |
| Cover | `CinematicIntro` renders matching poster `<img>` immediately, then `preload="metadata"` video only when film is allowed | Poster must paint first; no black frame |
| Hero | `CinematicOpening` renders poster under video; video mounted only when allowed; ambient video plays only while in viewport/tab visible; scrub video is paused and seeked by ScrollTrigger | Pause outside active scene; no duplicate video at bottom |
| Fallbacks | `prefers-reduced-motion` or `navigator.connection.saveData` → poster only, no video request; `onError` → poster | Never fetch video for data saver/reduced motion |
| Photos | `SafeImage` + `useMediaSrc` resolve direct URLs or `media:<id>` refs from IndexedDB; errors report through `reportError` | Always provide fallback/empty handling |
| Gallery viewer | Mounted only when a photo is opened; keyboard navigation and focus return | Do not preload full-size gallery into the hero |
| Build | Vite splits routes/chunks; Three.js (~816 kB raw) is lazy in 3D scenes; main index chunk ~733 kB raw / 199 kB gzip before this change | Report measured build output; do not add dependencies casually |
| Assets | `public/media` ~36 MB total: 7 phone MP4s + intro desktop/mobile MP4 + legacy WebM | Do not add autoplay loops; check file size before adding/replacing |

## Step-by-step workflow

1. List every media element on the page and when it mounts. Is it above the
   fold, near the viewport, or click-only?
2. Use the right primitive:
   - card/near-viewport image → `<img loading="lazy" decoding="async">` or
     existing `SafeImage` (check its props);
   - hero/cover first paint → eager image matching the film's first frame;
   - film → `preload="metadata"` minimum; only the hero/cover may load video;
   - heavy scene → lazy import (`React.lazy`/Suspense) as with 3D scenes.
3. Limit concurrency: only one video on the invitation (the opening hero).
   `resolveScrollFilm` prevents a second film; gallery never renders `<video>`.
4. Respect environment:
   - `prefers-reduced-motion` → poster, no seek/autoplay;
   - `saveData` → poster, no video request;
   - `IntersectionObserver` + `visibilitychange` → pause offscreen/hidden;
   - `playsInline` + `muted` for autoplay.
5. Handle errors: `onError` → fallback poster; `reportError` with area/action;
   never leave a spinner or black box.
6. Measure:
   - `npm run build` output: route/chunk raw and gzip sizes;
   - browser Network panel or Playwright response sizes/requests for gallery,
     detail and public invitation;
   - count of `<video>` elements per route (must be 0 on gallery, max 1 on an
     invitation cover/hero at a time);
   - confirm no video request for non-video templates, reduced motion or save
     data.
7. Record real measurements in the report; do not write "optimized" without
   numbers.

## Code examples

### Poster card (gallery) — lazy image, no video

```tsx
<img
  className="tprev__poster"
  src={posterSrc}
  alt=""
  loading="lazy"
  decoding="async"
  draggable={false}
  onLoad={() => setPosterStage('ready')}
  onError={() => setPosterStage((stage) => (stage === 'loading' && visual.fallbackPoster !== visual.poster ? 'fallback' : 'error'))}
/>
```

### Pause ambient film when offscreen or tab hidden

```tsx
useEffect(() => {
  if (!ambientMode) return;
  const element = videoRef.current;
  const section = sectionRef.current;
  if (!element || !section) return;
  let inView = true;
  const sync = () => {
    if (inView && document.visibilityState !== 'hidden') void element.play().catch(() => undefined);
    else element.pause();
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }, { threshold: 0.12 });
  observer.observe(section);
  document.addEventListener('visibilitychange', sync);
  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    element.pause();
  };
}, [ambientMode, activeSource]);
```

### Measurement probe

```js
// In a browser console / Playwright on the public invitation:
performance.getEntriesByType('resource')
  .filter((entry) => entry.initiatorType === 'video' || /\.(mp4|webm|jpg|png)$/.test(entry.name))
  .map((entry) => ({ name: entry.name.split('/').pop(), kb: Math.round(entry.transferSize / 1024) }));
document.querySelectorAll('video').length; // must be 0 on gallery, <=1 on invitation
```

## Common failure cases

| Failure | Impact | Fix |
|---|---|---|
| Rendering `<video>` in every gallery card | Memory/CPU spike, slow gallery | Poster only; lazy canvas for non-film cards |
| `preload="auto"` on every hidden video | Wastes mobile data | `preload="metadata"`; load only when in view/active |
| Video for reduced-motion or save-data users | Accessibility/UX harm, data cost | Poster fallback, no video element/request |
| Duplicate film hero + bottom | Double data and confusing page | `resolveScrollFilm` + explicit playlist rule |
| Missing poster or fallback | Black box / broken icon | First-frame poster + `fallbackPoster` + `onError` state |
| Eager loading all template photos | Large initial request count | Lazy cards/canvas; hero eager only |
| Blur filters or large shadows animated | GPU cost on low-end phones | Transform/opacity only; no new blur |
| Unoptimized giant images/videos added | Slow loads, repo bloat | Check dimensions/duration/size; do not add assets casually |
| Claiming optimization without numbers | Unverified work | Measure build sizes/requests/memory before/after |

## Testing requirements

- `npm run typecheck` and `npm run build`; record actual chunk sizes from build.
- `bun scripts/video-opening-audit.mjs` (asset existence, no bottom duplicate).
- Browser checks:
  - gallery: no `<video>` elements; poster `<img loading="lazy">`;
  - public invitation (one video template, one image template): at most one
    active video; video request present only for the video template; scroll
    past hero and confirm ambient video pauses;
  - emulate `prefers-reduced-motion: reduce` and `saveData` (CDP/Playwright) →
    no video network request, poster visible;
  - console/network: no 404 media, no failed video request.
- Report real measurements and the test environment (headless Chrome, cache
  conditions).

## Completion checklist

- [ ] Media mounts only where and when needed.
- [ ] Gallery has zero videos; cards use lazy posters or lazy canvas.
- [ ] Cover/hero poster paints before film; video ≤ 1 per invitation.
- [ ] Ambient video pauses offscreen/hidden; scrub video does not autoplay.
- [ ] Reduced motion/save data/error fall back to matching poster.
- [ ] No missing media/404; errors reported and visible gracefully.
- [ ] Build sizes and network requests measured and reported.
- [ ] No new heavy dependency or uncontrolled animation loop.

## References

- `src/components/invitation/TemplatePreview.tsx`
- `src/components/experience/CinematicIntro.tsx`, `CinematicOpening.tsx`
- `src/lib/designs.ts`, `src/lib/video-mapping.ts`, `src/hooks/useMediaSrc.ts`
- `.agents/skills/performance-optimization/SKILL.md`
- `.agents/skills/cinematic-video-integration/SKILL.md`
