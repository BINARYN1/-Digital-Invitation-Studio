---
name: video-scene-integration
description: Apply the Video and 3D Integration Guide to ensure video is properly integrated.
---

# Video and 3D Integration

## Purpose

Use this skill to ensure video is properly integrated into template compositions,
with correct scene, poster, cropping and responsive behavior.

## When to Use

- Verifying or changing video integration for a template.
- Checking video role and scene assignment.
- Ensuring poster matches first frame.
- Verifying cropping at 390px and 1440px.
- Debugging video that plays at bottom or duplicates.

## Core Rules

- Every video has an assigned template.
- Every video has a defined role (background, hero, overlay, foreground).
- Every video has correct scene assignment.
- Every video has suitable poster.
- Correct cropping for template.
- Correct layering (not bottom duplicate).
- Correct responsive behavior.
- Video is part of opening scene, not appendix.

## Video Configuration (26 Explicit Templates)

### Video Config Lives In

- `src/lib/video-mapping.ts`.
- `resolveVideoTemplateConfig(templateId)` returns config or `undefined`.
- Video templates have `video` property set in config.
- Non-video templates have `video: undefined`.

### Video Roles

| Role | Description | When Used |
|------|-------------|-----------|
| `background` | Subtle motion behind content | atmospheric, not distracting |
| `hero` | Video in opening hero scene | primary visual experience |
| `overlay` | Video overlaid on imagery | secondary, decorative |
| `foreground` | Video in foreground, type over | dramatic, rare |
| `none` | Template has no video | image-based templates |

### Assignment Rules

- Video config strict: no template has video unless explicitly configured.
- `resolveVideoTemplateConfig(templateId)` returns config or `undefined`.
- 26 templates have video; 185 do not.

## Scene Integration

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

## Poster Images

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

## Cropping and Composition

### Video Cropping Rules

- Video must crop to template hero aspect ratio.
- No letterbox bars unless design requires.
- Key visual elements (faces, central objects) stay within central crop zone.
- Mobile crop may differ from desktop (same video, different crop).
- On very small screens (360px), show poster only, no video play.
- Video controls: hidden on mobile (tap to play/pause).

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

## Layering Rules

### Never Do

- [ ] Duplicate video playback (same video twice).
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

## 3D and Video Integration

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

## Quality Control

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

## Debug Commands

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

## Checklist for New Video Integration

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

## Related Skills

- `creative-art-direction`: Verify video fits direction.
- `realistic-material-design`: Verify materials with video.
- `mobile-visual-engineering`: Test mobile crop/behavior.
- `production-product-qa`: Final verification gate.
