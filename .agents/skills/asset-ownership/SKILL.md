---
name: asset-ownership
description: Asset ownership, media rights, privacy and secure upload ecosystem for Digital Invitation Studio. Covers media ownership audit, rights management, upload consent, private/public access, secure file validation, replacement/deletion, personal data privacy, media library UX, storage reliability, database policies, audit logging, failure states, performance optimization.
---

# Asset Ownership, Media Rights, Privacy & Secure Upload Ecosystem

## Purpose

Use this skill to understand and maintain the asset ownership system for Digital Invitation Studio. Covers media ownership audit, rights management, upload consent, private/public access, secure file validation, replacement/deletion, personal data privacy, media library UX, storage reliability, database policies, audit logging, failure states, performance optimization.

## When to use

- Adding media features.
- Debugging upload issues.
- Improving privacy.
- Before production release.

## Media Ownership

### Owner Types

- platform, template-creator, invitation-owner, guest, external.

### License Types

- original, personal-photo, licensed-stock, platform-created, third-party-embedded, unknown.

## Upload Consent

- Users confirm right to use uploaded media.
- Public invitations may expose media.
- Consent text in uz, en, ru.

## Media Access

- Owner: full access.
- Platform: public access.
- Public invitation: guest access.
- Private: denied.

## File Validation

- Allowed image types: JPEG, PNG, WebP, GIF.
- Allowed video types: MP4, WebM.
- Allowed audio types: MP3, WAV, OGG.
- Max sizes: image 10MB, video 50MB, audio 20MB.
- Filename sanitization.
- Path traversal prevention.

## Media Replacement

- Preserve existing until replacement succeeds.
- Update correct asset reference.
- Handle failures gracefully.
- Clean up obsolete files when safe.

## Media Deletion

- Check references before deletion.
- Prevent accidental deletion of shared assets.
- Confirmation for irreversible actions.
- Keep DB/storage consistent.

## Privacy

- Strip EXIF metadata.
- Hide original filenames.
- Hide storage paths.
- Prevent predictable URLs.
- Sanitize public asset data.

## Media Library

- Browse, search, usage count, unused detection.
- Replace, delete eligible assets.
- Private/public identification.
- Basic file information.

## Storage Reliability

- Upload failures, partial uploads, missing files.
- Broken URLs, expired URLs, permission errors.
- Duplicate uploads, orphaned references.
- Reliable error handling and recovery.

## Database Policies

- RLS enabled on media_assets and asset_references.
- Owner read/write, public read for public assets.

## Audit Log

- Upload completed/failed, asset replaced/deleted.
- Visibility changed, ownership changed, access denied.
- No secrets or private URLs in logs.

## Failure States

- 10 states with messages in uz, en, ru.
- Understandable error messages.
- Retryable/non-retryable distinction.

## Performance

- Thumbnail generation.
- Image optimization.
- Lazy loading.
- Cache control.

## Common Mistakes

- Trusting client-provided MIME types.
- Relying on frontend-only security.
- Exposing private storage paths.
- Deleting shared assets.
- Fake success messages.
- Gradients.

## Validation Checklist

- [ ] Media ownership tracked.
- [ ] License types validated.
- [ ] Upload consent works.
- [ ] Private/public access enforced.
- [ ] File validation works.
- [ ] Media replacement safe.
- [ ] Media deletion safe.
- [ ] Privacy settings applied.
- [ ] Media library works.
- [ ] Storage reliability handled.
- [ ] Database policies defined.
- [ ] Audit logging works.
- [ ] Failure states clear.
- [ ] Performance optimized.
- [ ] All test cases pass.

## Related Files

- `src/lib/asset-ownership.ts`
- `src/lib/multi-tenant.ts`