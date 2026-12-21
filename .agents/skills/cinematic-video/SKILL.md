---
name: cinematic-video
description: Cinematic video integration for Digital Invitation Studio. Covers video registry, placement, playback, and performance.
---

# Cinematic Video

## Purpose

Use this skill to understand and maintain the video system for Digital Invitation Studio. Covers video registry, placement, playback, and performance.

## When to use

- Adding video to templates.
- Fixing video placement.
- Debugging video playback.
- Optimizing video performance.
- Before production release.

## Video System

### Video Assets (8)

- wedding-1.mp4 through wedding-7.mp4
- family-1.mp4

### Video Registry

- Location: `src/lib/video-mapping.ts`
- Explicit mapping: template ID → video asset.
- 26 video templates mapped.
- 185 image templates with no video.

### Video Placement

- Opening hero.
- Full-screen cinematic background.
- Envelope scene.
- Book opening.
- Dedicated visual section.

### Video Playback

- Muted autoplay.
- Looping.
- Poster image.
- Loading state.
- Error handling.
- Mobile autoplay restrictions.
- Reduced motion support.
- Visibility change handling.
- Cleanup on unmount.

### Performance

- Poster-first presentation.
- Lazy loading.
- No simultaneous loading of all videos.
- Appropriate loading strategies.

## Common Mistakes

- Using same video for unrelated templates.
- Placing videos at bottom of invitations.
- Loading all videos simultaneously.
- Missing poster images.
- Not handling playback errors.

## Validation Checklist

- [ ] Every video template has mapped hero film.
- [ ] Image templates have no video.
- [ ] Video placement is correct.
- [ ] Playback works on mobile.
- [ ] Reduced motion respected.
- [ ] No duplicate videos.

## Related Files

- `src/lib/video-mapping.ts`
- `src/lib/designs.ts`
- `src/components/experience/`