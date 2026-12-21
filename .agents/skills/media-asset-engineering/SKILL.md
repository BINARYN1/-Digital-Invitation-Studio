---
name: media-asset-engineering
description: Apply asset registry, video and image mapping and media fallbacks.
---

# Media Asset Engineering

## Purpose

Use this skill to ensure every template has correct media mapping, avoid broken
paths, and provide appropriate fallbacks. Media must support the template's
design concept, not decorate randomly.

## When to Use

- Verifying or changing media for a template.
- Checking video/image mapping against template IDs.
- Debugging missing or wrong media.
- Adding or modifying template assets.
- Reviewing media performance and lazy loading.

## Core Principles

- Every video has an assigned template.
- Every video has a defined role.
- Every video has correct scene.
- Every video has suitable poster.
- Correct cropping for template.
- Correct layering (not bottom duplicate).
- Correct responsive behavior.
- No unrelated footage.
- No duplicate playback.
- Materials support the template's design concept, not decorative.

## Video Mapping Rules

- Video config lives in `src/lib/video-mapping.ts`.
- `resolveVideoTemplateConfig(templateId)` returns config or `undefined`.
- Video templates have `video` property set in config.
- Non-video templates have `video: undefined`.
- 26 templates have explicit video configs.
- 185 image-based templates have own cover photos.
- Video mapping is strict: no template has video unless explicitly configured.
- Every video has assigned template, role, scene, poster, cropping.

## Image Asset Rules

- Each template has a cover photo or poster.
- Image dimensions match template hero area.
- Poster shows when video has not played.
- Poster fades out or becomes background after video plays.
- `loading="lazy"` for below-fold images.
- `srcset` for responsive images.
- WebP format preferred (smaller).
- Fallback to JPG for older browsers.
- Poster images: optimized for mobile (max 480px width).

## Media Fallback Strategy

| Situation | Fallback |
|-----------|----------|
| Video not configured | Show static poster image |
| Video fails to play | Show poster image |
| Image missing | Show fallback poster/color |
| Reduced motion | Show static poster, no video play |
| Save-data mode | Show poster only, no video |
| Mobile | Show poster, tap to play video |
| 3D unsupported | Show 2D fallback (envelope/book) |

## Media Quality Check

For every template with media:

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
- [ ] Video supports template's creative direction.

## Image Quality Check

- [ ] Cover photo matches template style.
- [ ] Dimensions correct for template hero.
- [ ] `loading="lazy"` where appropriate.
- [ ] `srcset` present for responsive images.
- [ ] WebP format used (or JPG fallback).
- [ ] Fallback poster available.
- [ ] Mobile-optimized (max 480px width).
- [ ] No broken image paths.
- [ ] Image supports template's creative direction.

## Related Skills

- `creative-art-direction`: Verify video fits direction.
- `video-scene-integration`: Verify video scene assignment.
- `mobile-visual-engineering`: Test mobile media.
- `webgl-performance`: Verify texture/geometry optimization.
- `production-product-qa`: Final verification gate.
