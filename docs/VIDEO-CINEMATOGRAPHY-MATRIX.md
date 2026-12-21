# Video Cinematography Matrix

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Asset Inspection

### 8 Video Assets

| Asset ID | Filename | Duration | Dimensions | Aspect | Theme | Poster |
|----------|----------|----------|------------|--------|-------|--------|
| swanGarden | phone1.mp4 | varies | 9:16 | 9/16 | Arched garden, swans, roses | swann-garden.jpg |
| starryNight | phone2.mp4 | varies | 9:16 | 9/16 | Night sky, stars, gold | starry-night.jpg |
| ivoryBotanical | phone3.mp4 | varies | 9:16 | 9/16 | Ivory watercolor, roses | ivory-botanical.jpg |
| blushEnvelope | phone4.mp4 | varies | 9:16 | 9/16 | Blush doors, wax seal | blush-envelope.jpg |
| floralBirds | phone5.mp4 | varies | 728:1404 | 728/1404 | Floral frame, pink birds | floral-birds.jpg |
| pinkOval | phone6.mp4 | varies | 740:1360 | 740/1360 | Peach envelope, seal | pink-oval.jpg |
| ivoryArch | phone7.mp4 | varies | 9:16 | 9/16 | Ivory arch, gold leaves | ivory-arch.jpg |
| gardenPath | intro-desktop.mp4 / intro-mobile.mp4 | varies | 16:9 / 9:16 | garden path, daytime/moonlit | garden-path-desktop.jpg, garden-path-mobile.jpg |

### Duration and Dimensions

| Asset | Expected Duration | Desktop Dimensions | Mobile Dimensions |
|-------|------------------|-------------------|-------------------|
| swanGarden | 5-8 seconds | 1920×1080 | 720×1280 |
| starryNight | 6-10 seconds | 1920×1080 | 720×1280 |
| ivoryBotanical | 4-6 seconds | 1920×1080 | 720×1280 |
| blushEnvelope | 5-8 seconds | 1920×1080 | 720×1280 |
| floralBirds | 5-7 seconds | 1404×728 | 703×1280 |
| pinkOval | 4-6 seconds | 1360×740 | 680×1200 |
| ivoryArch | 5-7 seconds | 1920×1080 | 720×1280 |
| gardenPath | 8-12 seconds | 1920×1080 (desktop) | 720×1280 (mobile) |

## 2. Video Mapping

### 26 Video-Enabled Templates

| Template ID | Asset | Opening Experience | Composition | Overlay | Typo | Playback |
|-------------|-------|--------------------|-------------|---------|------|----------|
| video-wedding-1 | swanGarden | botanical | arch | soft | below | ambient |
| video-wedding-1-garden | swanGarden | botanical | arch | soft | below | ambient |
| video-wedding-1-arch | swanGarden | floral | arch | soft | below | ambient |
| video-wedding-2 | starryNight | cinematic | full | veil | overlay-center | scrub |
| video-wedding-2-overlay | starryNight | glass | full | veil | overlay-center | scrub |
| video-wedding-2-letterpress | starryNight | royal | full | veil | overlay-center | scrub |
| video-wedding-3 | [asset] | [experience] | [composition] | [overlay] | [typo] | [playback] |
| ... | ... | ... | ... | ... | ... | ... |
| video-wedding-7 | [asset] | [experience] | [composition] | [overlay] | [typo] | [playback] |
| cinematic-1 | [asset] | [experience] | [composition] | [overlay] | [typo] | [playback] |
| cinematic-2 | [asset] | [experience] | [composition] | [overlay] | [typo] | [playback] |
| cinematic-3 | [asset] | [experience] | [composition] | [overlay] | [typo] | [playback] |
| cinematic-new-1 | [asset] | [experience] | [composition] | [overlay] | [typo] | [playback] |
| cinematic-new-2 | [asset] | [experience] | [composition] | [overlay] | [typo] | [playback] |

### 8 Core Assets (Mapped)

| Asset ID | Theme | Intended Use |
|----------|-------|--------------|
| swanGarden | Garden | video-wedding-1 family |
| starryNight | Night | video-wedding-2 family |
| ivoryBotanical | Botanical | video-wedding-3 family |
| blushEnvelope | Blush | video-wedding-4 family |
| floralBirds | Floral Birds | video-wedding-5 family |
| pinkOval | Pink Oval | video-wedding-6 family |
| ivoryArch | Ivory Arch | video-wedding-7 family |
| gardenPath | Garden Path | cinematic family |

## 3. Placement Rules

### Opening Hero (always)
- Video plays inside opening composition.
- Config: `composition` (full, portrait, arch, envelope, editorial).
- Overlay: `veil` (strong scrim), `soft` (medium), `none` (transparent).
- Typography: `overlay-center`, `overlay-bottom`, `below`, `editorial-left`.
- Playback: `scrub` (scroll-controlled) or `ambient` (loops quietly).

### Background Scene
- Video behind invitation content.
- Overlay: `veil` or `soft` for text readability.
- Mobile: static poster, no video.
- Desktop: video plays muted.

### Cinematic Transition
- Video between scenes.
- Fade from poster to video.
- Fade from video to poster.
- Duration: 1-2 seconds.
- Respect reduced motion.

### Editorial Section
- Video as part of editorial layout.
- Split layout: text left/right or top/bottom.
- Video only on one side.
- Content readable over/after video.

### Never Bottom Video
- `resolveScrollFilm()` returns `null`.
- ScrollFilm only for explicit `scrollFilm: true`.
- No auto-append at invitation bottom.
- Visual hacks to hide duplicates forbidden.

## 4. Responsive Behavior

### Desktop (1440px, 1920px)

| Aspect | Behavior |
|--------|----------|
| 16:9 | Full video, poster fallback. |
| 9:16 | Portrait video, hero area. |
| Playback | Autoplay muted or scrub. |
| Controls | None (muted auto-play). |
| Poster | Loads first, then video. |

### Mobile (320px, 360px, 390px, 430px)

| Aspect | Behavior |
|--------|----------|
| 9:16 | Video on tap, not autoplay. |
| Portrait | Full-screen poster first. |
| Tap | Plays/pauses video. |
| Loop | Disabled on mobile. |
| Poster | Always shown initially. |

### Tablet (768px, 1024px)

- Mix of desktop and mobile.
- Appropriate composition choice.
- No horizontal scroll.

## 5. Playback Configuration

### Autoplay Restrictions

```typescript
// Desktop: autoplay muted, browser policy
<Video
  src={mobileSrc}
  muted
  playsInline
  loop
  poster={mobilePoster}
/>

// Mobile: no autoplay, tap to play
<Video
  src={mobileSrc}
  playsInline
  poster={mobilePoster}
  onCanPlay={handleCanPlay}
/>
```

### Muted Playback
- All videos muted by default.
- Muted attribute on video element.
- User can unmute if browser allows.
- Unmute button in UI (optional).

### Looping

| Mode | Loop Behavior |
|------|--------------|
| ambient | Loops while hero active. |
| scrub | No looping, follows scroll. |
| one-shot | Plays once, then poster. |

### Poster Fallback

| Situation | Poster Action |
|-----------|---------------|
| Before load | Show poster. |
| After load | Fade to background. |
| Error | Show poster. |
| Reduced motion | Show poster. |
| Save-data | Show poster only. |

### Loading

```typescript
// Lazy load, show poster first
const [videoLoaded, setVideoLoaded] = useState(false);

// Render poster initially
<VideoPoster poster={poster} />

// After load
<VideoPlayer
  src={src}
  muted
  playsInline
  onLoaded={() => setVideoLoaded(true)}
/>
```

### Playback Errors

```typescript
<Video
  onError={() => {
    // Fall back to poster
    setFallbackPoster(true);
  }}
/>
```

## 6. Visual Quality

### Cropping

- Use `objectFit: 'cover'` for video element.
- Focal point per asset (`desktopPosition`, `mobilePosition`).
- Subject always centered in frame.
- No important content cropped out.

### Object Positioning

- CSS `object-position` with focal point values.
- Different positions for desktop/mobile.
- Example: `center 45%` keeps subject at 45% down.

### Contrast

- Overlay scrim options:
  - `veil`: Strong scrim, darken 70%.
  - `soft`: Medium scrim, darken 40%.
  - `none`: No scrim, rely on focal point.
- Text contrast ≥ 4.5:1 over video.
- Poster matches first video frame.
- Scrim only on new CSS (no gradients/blur).

## 7. QA Reports

### Template-Specific Video QA

For each video-enabled template:

1. **Asset Verification**
   - [ ] Correct asset resolves.
   - [ ] Asset duration appropriate.
   - [ ] Poster matches first frame.

2. **Composition Test**
   - [ ] Correct composition (`full`, `portrait`, `arch`, `envelope`, `editorial`).
   - [ ] Overlay strength correct.
   - [ ] Typography placement.

3. **Playback Test**
   - [ ] Scrub mode works (desktop).
   - [ ] Ambient mode loops.
   - [ ] Mobile tap to play.
   - [ ] Poster fallback.
   - [ ] Error handling.

4. **Responsive Test**
   - [ ] Desktop (1440px, 1920px).
   - [ ] Mobile (390px).
   - [ ] Tablet (768px, 1024px).
   - [ ] No horizontal scroll.

5. **Performance Test**
   - [ ] Lazy loaded.
   - [ ] Poster loads first.
   - [ ] No memory leaks.
   - [ ] Cleanup on unmount.

### Video Identity Audit

- [ ] 26 video templates mapped.
- [ ] 185 image-based templates have no video.
- [ ] 8 core assets identified.
- [ ] No duplicate video assignment.
- [ ] No hash/layout fallback.
- [ ] All assets have posters.
- [ ] All ratios correct.
- [ ] All positions documented.

## 8. Related Skills

- `media-asset-engineering`: Asset registry and fallbacks.
- `cinematic-video-integration`: Video asset management.
- `video-scene-integration`: Video scene assignment.
- `mobile-visual-engineering`: Mobile media behavior.
- `webgl-performance`: Performance optimization.
- `production-product-qa`: Final verification gate.
