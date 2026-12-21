# Asset Ownership, Media Rights, Privacy & Secure Upload Ecosystem

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Media Ownership

### Owner Types

- platform: Platform-owned assets.
- template-creator: Template creator assets.
- invitation-owner: Invitation owner assets.
- guest: Guest-uploaded assets.
- external: External provider assets.

### License Types

- original: Original user content.
- personal-photo: Personal photograph.
- licensed-stock: Licensed stock asset (requires evidence).
- platform-created: Platform-created asset.
- third-party-embedded: Third-party embedded media (requires source).
- unknown: Unknown license.

## 2. Upload Consent

- Users confirm right to use uploaded media.
- Public invitations may expose media.
- Consent text in uz, en, ru.

## 3. Media Access

- Owner: full access.
- Platform: public access.
- Public invitation: guest access.
- Private: denied.

## 4. File Validation

- Allowed image types: JPEG, PNG, WebP, GIF.
- Allowed video types: MP4, WebM.
- Allowed audio types: MP3, WAV, OGG.
- Max sizes: image 10MB, video 50MB, audio 20MB.
- Filename sanitization.
- Path traversal prevention.

## 5. Media Replacement

- Preserve existing until replacement succeeds.
- Update correct asset reference.
- Handle failures gracefully.
- Clean up obsolete files when safe.

## 6. Media Deletion

- Check references before deletion.
- Prevent accidental deletion of shared assets.
- Confirmation for irreversible actions.
- Keep DB/storage consistent.

## 7. Privacy

- Strip EXIF metadata.
- Hide original filenames.
- Hide storage paths.
- Prevent predictable URLs.
- Sanitize public asset data.

## 8. Media Library

- Browse, search, usage count, unused detection.
- Replace, delete eligible assets.
- Private/public identification.
- Basic file information.

## 9. Storage Reliability

- Upload failures, partial uploads, missing files.
- Broken URLs, expired URLs, permission errors.
- Duplicate uploads, orphaned references.
- Reliable error handling and recovery.

## 10. Database Policies

- RLS enabled on media_assets and asset_references.
- Owner read/write, public read for public assets.

## 11. Audit Log

- Upload completed/failed, asset replaced/deleted.
- Visibility changed, ownership changed, access denied.
- No secrets or private URLs in logs.

## 12. Failure States

- 10 states with messages in uz, en, ru.
- Understandable error messages.
- Retryable/non-retryable distinction.

## 13. Performance

- Thumbnail generation.
- Image optimization.
- Lazy loading.
- Cache control.

## 14. Implementation

### Files

- `src/lib/asset-ownership.ts` — Asset ownership engine.
- `docs/ASSET-OWNERSHIP.md` — Documentation.
- `.agents/skills/asset-ownership/SKILL.md` — Agent skill.

### API

```typescript
// Media asset record
createMediaAssetRecord(ownerId, ownerType, filename, mediaType, fileSize): MediaAssetRecord

// License
validateLicenseType(license, evidence): { valid: boolean; error?: string }
getLicenseDisplayName(license): string

// Upload consent
createUploadConsent(assetId, userId, language): UploadConsent

// Media access
checkMediaAccess(asset, requesterId, invitationPublic): MediaAccessRule

// File validation
validateFileUpload(file, mediaType): FileValidationResult
sanitizeFilename(filename): string

// Media replacement
planMediaReplacement(oldAssetId, newAssetId, referencedBy): MediaReplacementResult
canDeleteAsset(asset, force): { canDelete: boolean; reason: string; blockedBy: string[] }

// Privacy
sanitizeAssetForPublic(asset): Partial<MediaAssetRecord>

// Media library
buildMediaLibraryItem(asset): MediaLibraryItem

// Storage error
createStorageError(type, assetId, message): StorageError

// Audit
createMediaAuditEntry(actorId, assetId, action, metadata): MediaAuditEntry

// Failure messages
getMediaFailureMessage(state, language): MediaFailureMessage

// Documentation
getAssetOwnershipDocumentation(): string
```

## 15. Important Notes

- **Do not trust client-provided MIME types.** Validate on backend.
- **Do not rely on frontend-only security.** Enforce on backend/storage.
- **Do not expose private storage paths.** Sanitize public data.
- **Do not delete shared assets.** Check references.
- **Do not fake success messages.** Be honest about failures.
- **Do not use gradients.** Flat colors only.

## 16. Release Checklist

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