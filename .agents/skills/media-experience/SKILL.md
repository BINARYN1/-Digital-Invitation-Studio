---
name: media-experience
description: Media experience for Digital Invitation Studio. Covers image rendering, video positioning, music playback, and loading.
---

# Media Experience

## Purpose

Use this skill to understand and maintain the media experience for Digital Invitation Studio. Covers image rendering, video positioning, music playback, and loading.

## When to use

- Improving media handling.
- Debugging media issues.
- Optimizing performance.
- Before production release.

## Media Experience

### Image Rendering

- Responsive images.
- Lazy loading.
- Error handling.
- Fallback images.
- Proper sizing.

### Video Positioning

- Opening hero.
- Cinematic background.
- Section placement.
- Mobile vs desktop.
- Proper cropping.

### Music Playback

- Autoplay restrictions.
- User controls.
- Volume management.
- Error handling.
- Loading states.

### Loading Behavior

- Poster-first for video.
- Lazy loading for images.
- Progressive loading.
- Error states.

### Error Handling

- Broken image fallback.
- Video playback errors.
- Network failures.
- User feedback.

## Common Mistakes

- Moving all videos to bottom.
- Random video assignment.
- Missing poster images.
- Poor error handling.

## Validation Checklist

- [ ] Images render correctly.
- [ ] Videos in correct position.
- [ ] Music plays properly.
- [ ] Loading states work.
- [ ] Error handling works.

## Related Files

- `src/lib/media.ts`
- `src/lib/file-upload.ts`
- `src/lib/video-mapping.ts`