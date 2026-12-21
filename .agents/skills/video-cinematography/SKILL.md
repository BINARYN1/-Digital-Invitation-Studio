---
name: video-cinematography
description: Video cinematography and media direction for invitation templates.
---

# Video Cinematography & Media Direction

## Purpose

Use this skill to audit, map and direct video presentation for invitation templates.
Every video must be explicitly mapped to a template with correct placement, responsive behavior and playback handling.

## 8 Core Video Assets

| Asset ID | Filename | Size | Aspect | Theme | Intended Template |
|----------|----------|------|--------|-------|-------------------|
| swanGarden | phone1.mp4 | 1.9 MB | 9:16 | Arched garden, swans, roses | video-wedding-1 family |
| starryNight | phone2.mp4 | 1.7 MB | 9:16 | Night sky, stars, gold sparkle | video-wedding-2 family |
| ivoryBotanical | phone3.mp4 | 0.97 MB | 9:16 | Ivory watercolor, gold, roses | video-wedding-3 family |
| blushEnvelope | phone4.mp4 | 0.67 MB | 9:16 | Blush doors, wax seal, petals | video-wedding-4 family |
| floralBirds | phone5.mp4 | 1.45 MB | 728:1404 | Floral frame, pink birds | video-wedding-5 family |
| pinkOval | phone6.mp4 | 1.04 MB | 740:1360 | Peach envelope, wax seal, oval | video-wedding-6 family |
| ivoryArch | phone7.mp4 | 0.44 MB | 9:16 | Ivory arch, gold leaves | video-wedding-7 family |
| gardenPath | intro-desktop.mp4 / intro-mobile.mp4 | varies | 16:9 / 9:16 | Garden path, daytime/moonlit | cinematic-1..3 family |

## Video Mapping Rules

### Explicit Mapping Only
- All video configurations live in `src/lib/video-mapping.ts`.
- `resolveVideoTemplateConfig(templateId)` returns config or `undefined`.
- 26 templates have explicit video configs.
- 185 image-based templates have no video.
- No hash or layout-based video assignment.

### Video Placement
- **Opening Hero**: Video plays in the opening composition (full, portrait, arch, envelope, editorial).
- **Background Scene**: Video as background with overlay (veil, soft, none).
- **Cinematic Transition**: Video transitions between scenes.
- **Editorial Section**: Video as editorial element (below, editorial-left).

### No Bottom Video
- `resolveScrollFilm()` returns `null` for all current templates.
- ScrollFilm only activates if template explicitly requests `scrollFilm: true`.
- Videos never auto-append at invitation bottom.

## Responsive Behavior

### Desktop (1440px, 1920px)
- Use desktop rendition (`desktopSrc`).
- Full composition with appropriate cropping.
- Video plays on autoplay (muted) or scrub (scroll-controlled).
- Poster shown before video loads.

### Mobile (320px, 360px, 390px, 430px)
- Use mobile rendition (`mobileSrc`).
- Portrait composition (9:16).
- Video plays on tap, not autoplay.
- Poster shown as fallback.
- Reduced quality on low-end devices.

## Playback Handling

### Autoplay Restrictions
- Desktop: autoplay muted, falls back to poster if blocked.
- Mobile: No autoplay, tap to play.
- Respect browser autoplay policies.

### Muted Playback
- All videos play muted by default.
- User can unmute if desired.
- Muted attribute set on video element.

### Looping
- `ambient` playback: loops continuously while hero active.
- `scrub` playback: follows scroll position.
- Loop attribute set appropriately.

### Poster Fallback
- Poster shown before video loads.
- Poster shown if video fails to play.
- Poster shown on reduced motion.
- Poster shown on save-data mode.
- Poster fades out or becomes background after video plays.

### Loading
- Lazy load videos (not in initial bundle).
- Show poster while loading.
- Loading indicator for slow connections.
- Timeout fallback to poster.

### Playback Errors
- Catch and handle playback errors.
- Fall back to poster on error.
- Log errors for debugging.
- Retry mechanism for transient failures.

### Reduced Motion
- Respect `prefers-reduced-motion`.
- Show poster only (no video play).
- No animation or movement.
- Static cover fallback.

## Visual Quality

### Cropping
- Use `object-fit: cover` for video.
- Focal point defined per asset (`desktopPosition`, `mobilePosition`).
- Maintain subject in frame at all viewports.

### Object Positioning
- CSS `object-position` for focal point.
- Different positions for desktop/mobile.
- Subject never cropped out.

### Contrast
- Overlay scrim for text readability.
- `veil` (strong), `soft` (medium), `none` (no scrim).
- Text contrast ≥ 4.5:1 over video.
- Poster matches first video frame.

## QA Checklist

### Per-Template Video Test

For each of the 26 video-enabled templates:

- [ ] Video asset resolves correctly.
- [ ] Opening composition matches config.
- [ ] Overlay strength correct.
- [ ] Typography placement correct.
- [ ] Playback mode works (scrub/ambient).
- [ ] Poster matches first frame.
- [ ] Mobile crop correct.
- [ ] Desktop crop correct.
- [ ] No bottom duplicate video.
- [ ] Reduced motion shows poster.
- [ ] Save-data shows poster.
- [ ] Error fallback works.
- [ ] No console errors.
- [ ] Performance acceptable.

### Image Template Test

For each of the 185 image-based templates:

- [ ] No video loaded.
- [ ] Cover photo displays correctly.
- [ ] No video-related console errors.
- [ ] Poster not shown (no video).

### Responsive Test

- [ ] Desktop (1440px, 1920px): video plays correctly.
- [ ] Mobile (390px): poster shown, tap to play.
- [ ] Tablet (768px, 1024px): appropriate behavior.
- [ ] No horizontal scroll.
- [ ] No layout shift.

### Performance Test

- [ ] Video lazy loaded.
- [ ] Poster loads first.
- [ ] No unnecessary downloads.
- [ ] Memory cleanup on unmount.
- [ ] No leaked video elements.

## Related Skills

- `cinematic-video-integration`: Video asset management.
- `video-scene-integration`: Video scene assignment.
- `media-asset-engineering`: Asset registry and fallbacks.
- `mobile-visual-engineering`: Mobile media behavior.
- `webgl-performance`: Performance optimization.
- `production-product-qa`: Final verification gate.
