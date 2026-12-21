# Digital Guestbook, Event Memories & Guest Contribution Platform

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Architecture

- Engine: `src/lib/guestbook.ts`.
- One content model; 6 presentation themes.
- Guest access via the existing guest links or the guestbook QR token.

## 2. Configuration

GuestbookConfig: enabled, requireApproval (default true), visibility (private, invited_guests, public), theme, allowPhotos, allowVideos, allowMessages, showContributorNames, showDates, maxPhotosPerGuest, maxMessageLength.

Disabled by default.

## 3. Contribution Upload

- Photos: JPEG, PNG, WebP. Max 10MB.
- Videos: MP4, WebM. Max 50MB.
- Messages: max 1000 characters.
- Validate MIME type on the server. Do not trust client values.
- Media stays private until moderation and visibility allow it.

## 4. Moderation

States: pending, approved, rejected, hidden.
Only the invitation owner can moderate.
`getPublicGuestbook` returns only approved items.

## 5. Visibility & Privacy

| Mode | Who can view |
|------|--------------|
| private | Owner only |
| invited_guests | Invited guests with valid link |
| public | Anyone with link |

Enclave in RLS policies. Do not rely on hidden UI.

## 6. QR Access

- Token: 20 random chars.
- URL: `/guestbook/{token}`.
- Revoke and regenerate supported.
- Respects the guestbook's visibility settings.

## 7. Owner Management

Filter by moderation and type, search messages or names, hide, delete with confirmation.
`canDeleteContribution` requires owner. `deletionRequiresConfirmation()` returns true.

## 8. Export

Formats: photos, media, messages, memory_book, pdf_album.
`planMemoryExport` includes only approved items and reports excluded counts.

## 9. Notifications

Types: new_memory, video_uploaded, needs_approval, milestone.
Deduplicated with `dedupKey`. Email is not active until a provider is configured.

## 10. Consent

Consent text in uz, en, ru via `getConsentText`. Removal request workflow supported through moderation and deletion.

## 11. Database (recommended)

- `guestbooks` (invitation_id, enabled, require_approval, visibility, theme, limits)
- `guestbook_contributions` (id, invitation_id, type, contributor_name, contributor_token, message, moderation, submitted_at)
- `contribution_attachments` (id, contribution_id, type, mime_type, size, storage_path)
- `guestbook_qr_access` (invitation_id, token, revoked)
- `guestbook_exports` (id, invitation_id, format, status)
Indexes: contributions(invitation_id), contributions(moderation). RLS by invitation owner.

## 12. Known Limitations

- No UI components are built yet.
- No DB migration was run.
- No live upload or storage integration.
- PDF/memory book rendering is not connected.
- No live backend RLS tests were run.

## 13. Files

- `src/lib/guestbook.ts`
- `docs/GUESTBOOK.md`
- `.agents/skills/guestbook/SKILL.md`