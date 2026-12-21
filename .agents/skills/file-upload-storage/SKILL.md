---
name: file-upload-storage
description: File upload and storage infrastructure for Digital Invitation Studio. Covers storage architecture, upload support, validation, UX, security, performance, reliability, and testing.
---

# File Upload & Storage Infrastructure

## Purpose

Use this skill to verify and improve the file upload and storage system for Digital Invitation Studio. Covers storage architecture, upload support, validation, UX, security, performance, reliability, and testing.

## When to use

- Improving upload or storage features.
- Before a production release.
- When a bug is reported about uploads.
- When adding new media types.
- When reviewing storage security.

## Storage Architecture

### Existing System

- **Local**: IndexedDB for blobs, media references (`media:<id>`).
- **Cloud**: Supabase Storage bucket `invitation-media`.
- **Paths**: `${userId}/${safeFilename}`.

### Supported Media Types

| Category | MIME Types | Extensions | Max Size | Compress |
|----------|-----------|------------|----------|----------|
| Image | JPEG, PNG, WebP, GIF | .jpg, .jpeg, .png, .webp, .gif | 10MB | Yes |
| Video | MP4, WebM, MOV | .mp4, .webm, .mov | 50MB | No |
| Audio | MP3, WAV, OGG, M4A | .mp3, .wav, .ogg, .m4a | 10MB | No |

## Upload Support

### Handled Media

- Images (JPEG, PNG, WebP, GIF).
- Videos (MP4, WebM, MOV).
- Audio (MP3, WAV, OGG, M4A).

### Not Supported

- Executables, scripts, archives.
- Unknown MIME types.

## Validation

### File Type

- Check MIME type against allowed list.
- Check file extension against allowed list.
- Check magic bytes (file signature) — never trust extension alone.

### File Size

- Per-category size limits.
- Reject oversized files before upload.

### File Extension

- Extension must match MIME type.
- Extension must be in allowed list.

### Upload Errors

- Network errors: retryable.
- Permission errors: not retryable.
- Size limit errors: not retryable.
- Timeout errors: retryable.

### Missing Files

- Check file exists before upload.
- Check file is not empty.

## User Experience

### Upload Progress

- Real-time progress (0-1).
- Byte-level progress for cloud uploads.

### Preview

- Object URL preview before upload.
- Thumbnail for images.

### Cancel

- AbortController for cancellation.
- Clean up on cancel.

### Retry

- Exponential backoff (1s, 2s, 4s).
- Max 3 retries by default.

### Remove

- Clear file, URL, and state.
- Revoke object URLs.

### Replace

- Remove current file, start new upload.

## Storage Security

### User Ownership

- Files stored under `${userId}/` path.
- RLS policies enforce ownership.
- User ID from authenticated session.

### Access Permissions

- Public URLs for published invitations.
- Private objects not exposed publicly.
- Signed URLs for private access.

### Never Expose Private Objects

- Only public bucket for invitation media.
- User-specific paths.
- No direct object listing.

## Performance

### Compression

- Images compressed before upload.
- WebP format preferred.
- Thumbnail generation.

### Media Optimization

- Dimension limits (2048×2048 for images).
- Quality reduction for large images.

## Reliability

### Interrupted Uploads

- AbortController for cancellation.
- Partial upload cleanup.

### Network Failures

- Retry with exponential backoff.
- Clear error messages.
- Local fallback when cloud fails.

## Testing

### Test Cases

1. **Valid image upload**: Success with progress.
2. **Invalid file type**: Error before upload.
3. **Oversized file**: Error before upload.
4. **Wrong extension**: Error before upload.
5. **Magic bytes mismatch**: Error before upload.
6. **Network failure**: Retry, then error.
7. **Cancel upload**: State changes to cancelled.
8. **Replace file**: Old file removed, new upload starts.
9. **Remove file**: State reset, URLs revoked.
10. **Empty file**: Error before upload.

### Verification Checklist

- [ ] File type validation works.
- [ ] File size validation works.
- [ ] Extension validation works.
- [ ] Magic bytes validation works.
- [ ] Upload progress works.
- [ ] Preview works.
- [ ] Cancel works.
- [ ] Retry works.
- [ ] Remove works.
- [ ] Replace works.
- [ ] Storage security verified.
- [ ] Compression works.
- [ ] Network failure handling works.

## Implementation Files

- `src/lib/file-upload.ts` — File upload infrastructure.
- `src/lib/media.ts` — Media library storage.
- `src/lib/remote.ts` — Cloud upload functions.
- `src/lib/image.ts` — Image processing.

## Related Skills

- `form-validation-engine`: File validation rules.
- `responsive-quality-assurance`: Upload UI responsive.
- `production-product-qa`: Upload verification gate.
- `production-release-engineering`: Upload deployment.

## Important Notes

- **Never trust filename extension alone.** Check magic bytes.
- **Never expose private storage objects publicly.** Use proper paths.
- **Do not skip validation.** Validate type, size, extension, and magic bytes.
- **Do not claim upload features work** unless verified.

## Release Checklist

- [ ] File validation implemented.
- [ ] Magic bytes validation implemented.
- [ ] Upload progress works.
- [ ] Preview works.
- [ ] Cancel works.
- [ ] Retry works.
- [ ] Remove works.
- [ ] Replace works.
- [ ] Storage security verified.
- [ ] Compression works.
- [ ] Network failure handling works.
- [ ] All media types tested.