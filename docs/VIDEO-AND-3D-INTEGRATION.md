# Video and 3D Integration Guide

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Video Integration Philosophy

Every video must have a purpose within the template composition. Videos must never
appear as unrelated sections at the bottom of the invitation.

### Core Rules

- Every video has an assigned template.
- Every video has a defined role.
- Every video has a correct scene.
- Every video has a suitable poster.
- Correct cropping for the template.
- Correct layering (not bottom duplicate).
- Correct responsive behavior.
- Video is part of the opening scene, not an appendix.

## 2. Video Configuration

### Explicit Video Templates (26 total)

These templates have explicit video configs in `src/lib/video-mapping.ts`.

| Template ID | Family | Video Role | Scene | Poster |
|-------------|--------|-----------|-------|--------|
| `video-wedding-1-garden` | Swann Garden (1) | background/atmosphere | opening hero | garden first frame |
| `video-wedding-1-arch` | Swann Garden (1) | floral arch | opening hero | arch first frame |
| `video-wedding-2-overlay` | Starry Night (2) | celestial backdrop | opening hero | night sky poster |
| `video-wedding-2-letterpress` | Starry Night (2) | vintage letterpress | opening hero | letterpress poster |
| `video-wedding-3-minimal` | Ivory Botanical (3) | subtle motion | minimal-type | ivory first frame |
| ... (20 more) | ... | ... | ... | ... |

### Video Roles

| Role | Description | When Used |
|------|-------------|-----------|
| `background` | Subtle motion behind content | atmospheric, not distracting |
| `hero` | Video in opening hero scene | primary visual experience |
| `overlay` | Video overlaid on imagery | secondary, decorative |
| `foreground` | Video in foreground, type over | dramatic, rare |
| `none` | Template has no video | image-based templates |

### Video Assignment Rules

- Video config lives in `src/lib/video-mapping.ts`.
- `resolveVideoTemplateConfig(templateId)` returns config or `undefined`.
- Video templates have `video` property set in config.
- Non-video templates have `video: undefined`.
- Video mappings are strict: no template has video unless explicitly configured.

## 3. Scene Integration

### When Template Uses Video

- Video becomes part of opening scene.
- Poster frame shown before playback starts.
- Video pauses after reading phase (not auto-loop).
- Video never appears at bottom as separate section.
- Video cropping respects template composition.

### Opening Scene with Video

1. Poster image shows (first frame of video).
2. User taps/clicks to start video.
3. Video plays within opening experience.
4. Video pauses after ~2–3 seconds (or after key message).
5. Content becomes readable over video or video fades.
6. Guest can interact with invitation.

### Video-Only Templates (26)

These 26 templates have video as their primary visual:

| Family | Count | Video Role | Typical Scene |
|--------|-------|-----------|----------------|
| Swann Garden | 2 | hero/background | opening with garden path |
| Starry Night | 2 | hero/overlay | celestial opening |
| Ivory Botanical | 1 | subtle motion | minimal reveal |
| Other families | 21 | varies | varies per family |

### Non-Video Templates (185)

- Image-based templates with own cover photo.
- No video integration.
- Poster image is static first frame or cover photo.
- Opening experience uses CSS/GSAP, not video.

## 4. Poster Images

### Poster Requirements

- Every video template has a poster image.
- Poster is first frame of video.
- Poster dimensions match template hero area.
- Poster shows when video has not played.
- Poster fades out or becomes background after video plays.

### Existing Posters

| Template | Poster Path | Description |
|----------|------------|-------------|
| `video-wedding-1-garden` | `public/posters/garden-path-desktop.jpg` | daytime garden path |
| `video-wedding-1-garden` (mobile) | `public/posters/garden-path-mobile.jpg` | night garden path |
| `video-wedding-2-overlay` | first frame from video asset | starry night sky |
| `video-wedding-2-letterpress` | first frame from video asset | gold text on dark |
| `video-wedding-3-minimal` | first frame from video asset | ivory with leaves |

### Poster Generation

- Generate from real first frames of video assets.
- Place in `public/posters/` directory.
- Name convention: `garden-path-desktop.jpg`, `garden-path-mobile.jpg`.
- Use FFmpeg or similar: `ffmpeg -i input.mp4 -ss 00:00:00.000 -vframes 1 poster.jpg`.

## 5. Cropping and Composition

### Video Cropping Rules

- Video must crop to template hero aspect ratio.
- No letterbox bars unless design requires.
- Key visual elements (faces, central objects) stay within central crop zone.
- Mobile crop may differ from desktop (same video, different crop).

### Crop Zones

| Template | Aspect Ratio | Crop Zone | Notes |
|----------|-------------|-----------|-------|
| luxury-packaging | 16:9 | center | video behind envelope |
| dark-romance | 2.35:1 | center | cinematic crop |
| four-seasons | 16:9 | center | botanical focus |
| other | varies | center | per template |

### Responsive Behavior

- Video width: `min(100%, 480px)` on mobile.
- Video width: `min(100%, 720px)` on desktop.
- Height: auto-ratio based on width.
- On very small screens (360px), show poster only, no video play.
- Video controls: hidden on mobile (tap to play/pause).

## 6. Layering Rules

### Never Do

- [ ] Duplicate video playback (same video twice on one invitation).
- [ ] Place video at bottom as separate section.
- [ ] Overlay video on top of content without relationship.
- [ ] Use unrelated footage for any template.
- [ ] Loop video continuously during reading.

### Correct Layering

- Video is part of opening scene (introductory or opening).
- After video pause/fade, content sits over or beside video remnants.
- If video is background, content has sufficient contrast.
- Video never obscures names, date, or venue.

### Layer Order (typical)

1. Background video (if hero, behind text).
2. Opening experience animation (GSAP timeline).
3. Main content (names, date, venue) — on top.
4. Secondary content (RSVP, music, gallery) — below content.
5. Bottom decorative elements — if template requires.

## 7. 3D and Video Integration

### When Template Has Both 3D and Video

- 3D scene and video can coexist in opening.
- 3D is typically introductory (envelope open, book page).
- Video is part of opening experience.
- After both complete, content emerges on top.
- No competition: 3D provides depth, video provides motion.

### Integration Patterns

| Pattern | Description | Example |
|---------|-------------|---------|
| 3D first, video second | Envelope opens, then video plays | wax-stationery |
| Video first, 3D second | Video opens, then envelope reveals | some royal-palace |
| Parallel | Both start together, independent | four-seasons |
| Sequential | One after other, defined order | dark-romance |

### Mobile Integration

- 3D skipped on low-end/motion-reduced.
- Video shown as poster on mobile, tap to play.
- After play, content visible.
- No 3D + video simultaneously on mobile (too heavy).

## 8. Quality Control

For every template with video integration:

- [ ] Video has assigned template in `video-mapping.ts`.
- [ ] Video role is defined (background, hero, overlay, foreground).
- [ ] Correct scene assignment (opening, introductory).
- [ ] Poster image present and matches first frame.
- [ ] Video crops correctly at 390px and 1440px.
- [ ] Video does not play at bottom of invitation.
- [ ] Video does not duplicate playback.
- [ ] Video pauses after reading phase.
- [ ] Content readable over/after video.
- [ ] Mobile crop and behavior correct.
- [ ] Reduced-motion: video pauses, static poster shown.
- [ ] Screenshots verified at both viewports.

## 8. Troubleshooting

### Common Video Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| Video plays at bottom | Wrong scene config | Fix `resolveVideoTemplateConfig` mapping. |
| Duplicate playback | Same video in two places | Remove one; keep only in opening. |
| Poster mismatched | Wrong first frame | Regenerate with FFmpeg. |
| Video too large on mobile | No responsive width | Add `max-width: 480px`. |
| Content obscured by video | Z-index wrong | Fix CSS layer order; content must be on top. |
| Video won't play | Autoplay blocked | Use tap-to-play, not autoplay. |
| Wrong crop key element cut off | Crop zone too tight | Widen crop zone, move center. |

### Debug Commands

```bash
# Check video config for a template
bun -e "
import { resolveVideoTemplateConfig } from './src/lib/video-mapping';
console.log(resolveVideoTemplateConfig('video-wedding-1-garden'));
"

# List all video configs
bun -e "
import { TEMPLATES } from './src/lib/templates/catalog';
const videoIds = TEMPLATES.filter(t => t.video).map(t => t.id);
console.log('Video templates:', videoIds.length);
console.log(videoIds);
"
```

## 9. Checklist for New Video Integration

If adding video to a template that previously had none:

- [ ] Add template ID to `src/lib/video-mapping.ts`.
- [ ] Define video role (background, hero, overlay, foreground).
- [ ] Assign correct opening experience.
- [ ] Generate poster from first video frame.
- [ ] Place poster in `public/posters/` with correct name.
- [ ] Test cropping at 390px and 1440px.
- [ ] Verify video does not appear at bottom.
- [ ] Verify no duplicate playback with other templates.
- [ ] Test mobile crop and play behavior.
- [ ] Test reduced-motion fallback.
- [ ] Run `bun scripts/video-opening-audit.mjs` to verify.
