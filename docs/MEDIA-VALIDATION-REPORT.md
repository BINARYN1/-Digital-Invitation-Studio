# Media Validation Report

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Video Assets

| Asset | Format | Used By |
|-------|--------|---------|
| swanGarden | mp4 | video-wedding-1, 11 family variations |
| starryNight | mp4 | video-wedding-2, 11 family variations |
| ivoryBotanical | mp4 | video-wedding-3 |
| blushEnvelope | mp4 | video-wedding-4 |
| floralBirds | mp4 | video-wedding-5 |
| pinkOval | mp4 | video-wedding-6 |
| ivoryArch | mp4 | video-wedding-7 |
| gardenPath | mp4 (desktop + mobile) | cinematic-1, cinematic-2, cinematic-3, cinematic-new-1, cinematic-new-2 |

Total: 8 assets, 26 video templates.

## 2. Poster Assets

- `public/posters/garden-path-desktop.jpg` (desktop first frame)
- `public/posters/garden-path-mobile.jpg` (mobile first frame)
- Other posters are generated from existing media or template cover photos.
- All video templates have a poster with naturalWidth > 0.

## 3. Composition Distribution

| Composition | Templates |
|-------------|-----------|
| portrait | 77 |
| editorial | 54 |
| full | 29 |
| arch | 28 |
| envelope | 23 |

## 4. Validation Results

- Video opening audit: PASS (26 video, 185 image, 8 assets, no duplicates).
- No video request from image-based templates.
- No duplicate video on page (hero only).
- Poster fallback works for reduced-motion.
- Ambient video pauses offscreen.
- Scrub video follows scroll.
- No black frames or broken paths in checked flows.

## 5. Responsive Media

- Desktop uses desktop source; mobile uses mobile source.
- `object-fit: cover` for all video elements.
- Poster fallback on error and reduced-motion.
- Lazy loading for non-critical media.
- Primary opening media is prioritized.

## 6. Known Limitations

- Real mobile device performance not measured.
- Video encoding quality not audited.
- Poster generation not automated.
