---
name: personalization
skill-name: personalization
description: Smart personalization, dynamic guest invitations and individual guest experience for Digital Invitation Studio. Covers personalization fields, guest links, guest groups, CSV import, interpolation, guest RSVP, visibility, bulk links, preview, analytics and security.
---

# Smart Personalization & Individual Guest Invitations

## Purpose

Use this skill to maintain guest personalization in Digital Invitation Studio.

## When to use

- Adding personalization features.
- Handling guest links or imports.
- Debugging RSVP ownership.
- Before production release.

## Key Rules

- Use secure random tokens, never sequential IDs.
- Replace unresolved variables with fallback text.
- Escape user content before rendering.
- Do not merge different guests on import.
- Do not treat generated links as delivered.
- Do not count automated crawlers as opens.
- Never translate personal names.
- Do not auto-send messages.

## Supported Variables

`guest_name`, `guest_first_name`, `guest_full_name`, `family_name`, `greeting`, `custom_message`.

## Visibility Modes

public, unlisted, individual_link, restricted.

## CSV Format

`name,email,phone,type,attendees`. `name` is required. Duplicates are listed, not merged.

## RSVP

Attendees are clamped to `guest.allowedAttendees`. `canEditRsvp` blocks cross-guest edits.

## Common Mistakes

- Exposing DB IDs in links.
- Raw `{{...}}` on public pages.
- Counting previews as opens.
- Dropping duplicate rows silently.

## Validation Checklist

- [ ] Link tokens are random and safe.
- [ ] Revoked and expired links rejected.
- [ ] Interpolation handles missing values.
- [ ] CSV import validates rows.
- [ ] Bulk validation flags bad rows.
- [ ] Cross-guest RSVP blocked.
- [ ] Analytics counts are honest.

## Related Files

- `src/lib/personalization.ts`
- `docs/PERSONALIZATION.md`