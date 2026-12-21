---
name: media-management
description: Media management for Digital Invitation Studio. Covers asset registry, uploads, validation, and storage.
---

# Media Management

## Purpose

Use this skill to understand and maintain the media system for Digital Invitation Studio. Covers asset registry, uploads, validation, and storage.

## When to use

- Adding media features.
- Fixing upload issues.
- Improving media handling.
- Debugging storage issues.
- Before production release.

## Media System

### Asset Registry

- Images, videos, audio, posters.
- Organized by type and usage.
- Validated paths.

### Upload Validation

- Type checking.
- Size limits.
- Extension validation.
- Magic bytes verification.

### Storage

- Supabase storage.
- Bucket: invitation-media.
- Owner-based folders.
- RLS policies.

### Image Optimization

- Lazy loading.
- Responsive images.
- Format optimization.

### Video Loading

- Poster-first.
- Lazy loading.
- Error handling.

### Fallback Behavior

- Placeholder images.
- Error states.
- Graceful degradation.

## Common Mistakes

- Exposing private files.
- Breaking media paths.
- Missing validation.
- Poor error handling.

## Validation Checklist

- [ ] Upload validation works.
- [ ] Storage permissions correct.
- [ ] Image optimization works.
- [ ] Video loading works.
- [ ] Fallback behavior works.

## Related Files

- `src/lib/media.ts`
- `src/lib/file-upload.ts`
- `src/lib/image.ts`