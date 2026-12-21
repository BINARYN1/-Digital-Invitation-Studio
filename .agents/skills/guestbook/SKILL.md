---
name: guestbook
description: Digital guestbook, event memories and guest contribution platform for Digital Invitation Studio. Covers guestbook config, contributions, moderation, memory gallery, timeline, themes, visibility, QR access, owner management, export, notifications, consent, security.
---

# Digital Guestbook & Event Memories

## Purpose

Use this skill to maintain the guestbook feature in Digital Invitation Studio.

## When to use

- Adding memory or guestbook features.
- Handling moderation and visibility.
- Debugging uploads or QR links.
- Before production release.

## Key Rules

- Default `requireApproval` to true.
- Pending, rejected, and hidden items never show publicly.
- Export only approved content.
- Do not invent timestamps for the timeline.
- Do not trust client MIME types or filenames.
- QR tokens are random, never DB IDs.
- Visibility is enforced on the backend (RLS), not only the UI.
- Do not claim email notifications work without a provider.

## Themes

6 themes share one content model: editorial memory book, minimal photo journal, elegant wedding album, cinematic memory wall, botanical guestbook, classic handwritten guestbook. No gradients.

## Moderation

`moderateContribution` is owner-only. `getPublicGuestbook` returns only approved items.

## Common Mistakes

- Showing pending items publicly.
- Exporting hidden media.
- Sharing one guest's token as another's.
- Using sequential QR tokens.

## Validation Checklist

- [ ] Config defaults safe.
- [ ] Contribution validation catches bad files.
- [ ] Public list filters approved only.
- [ ] Owner filters and search work.
- [ ] Visibility checks enforced.
- [ ] QR revoke/regenerate work.
- [ ] Export excludes non-approved items.
- [ ] Rate limit helper works.

## Related Files

- `src/lib/guestbook.ts`
- `docs/GUESTBOOK.md`