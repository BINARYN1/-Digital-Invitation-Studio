---
name: video-rendering-debugging
description: Debug video rendering issues in Digital Invitation Studio including mapping, playback, cropping and duplicate rendering.
---

# Video Rendering Debugging

## Purpose

Use this skill when a video appears in the wrong place, does not play, is
cropped incorrectly, or appears twice.

## When to use

- A video appears at the bottom instead of in the opening.
- A video is missing or broken.
- A video is duplicated.
- A video is shown for the wrong template.
- Video cropping or aspect ratio is wrong.

## Project rules

- `src/lib/video-mapping.ts` is the only source of explicit film mappings.
- `src/lib/designs.ts` resolves all video and scroll film.
- 26 templates use film; 185 are image-based.
- Opening videos belong to the opening composition.
- Videos must not appear twice.
- Videos must not be displayed in unrelated templates.

## Debugging steps

1. Check the template ID and its video config in `video-mapping.ts`.
2. Verify the asset file exists in `public/media/`.
3. Verify the poster file exists in `public/posters/`.
4. Check `resolveInvitationVideo()` returns the correct config.
5. Check the composition class on `.co` element.
6. Verify no bottom `ScrollFilm` duplicates the hero video.
7. Check `resolveScrollFilm()` returns null for image templates.

## Common mistakes

- Assuming a video exists for every template.
- Using layout or category as a fallback for video mapping.
- Not checking the poster file.
- Forgetting to verify the composition.

## Validation checklist

- [ ] Video file exists.
- [ ] Poster file exists.
- [ ] Template has explicit mapping (if video template).
- [ ] No duplicate video on page.
- [ ] Correct composition for the footage.
- [ ] Poster fallback works.
- [ ] Reduced motion uses poster.
