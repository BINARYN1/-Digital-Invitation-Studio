---
name: media-asset-validation
description: Validate all Digital Invitation Studio media assets: videos, posters, images, files and paths.
---

# Media Asset Validation

## Purpose

Use this skill to verify that every configured video, poster and image exists and
is accessible.

## When to use

- Before a production release.
- After changing template media mappings.
- After adding or renaming a video or poster asset.
- When a video or poster is reported missing.

## Project rules

- 26 video templates map to 8 assets: swanGarden, starryNight, ivoryBotanical,
  blushEnvelope, floralBirds, pinkOval, ivoryArch, gardenPath.
- Posters are generated from real first frames and live in `public/posters/`.
- Image-based templates use their own cover photo.
- Media paths are relative to the project root.

## Validation steps

1. Run `bun scripts/video-opening-audit.mjs` and confirm all listed assets exist.
2. Check that every video template has a matching poster in `public/posters/`.
3. Verify that no video template references a missing asset.
4. Check that no image template makes a video request.
5. Verify poster naturalWidth > 0 for every checked template.

## Common mistakes

- Referencing a video asset that does not exist.
- Sharing a poster across unrelated templates.
- Forgetting to generate a poster from the first frame.
- Not verifying the poster naturalWidth.
- Letting an image template request a video.

## Validation checklist

- [ ] All 8 video assets exist in `public/media/`.
- [ ] All 26 video templates have matching posters.
- [ ] No video template references a missing asset.
- [ ] No image template makes a video request.
- [ ] Poster naturalWidth > 0 for checked templates.
- [ ] Script audit passes.
