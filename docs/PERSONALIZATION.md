# Smart Personalization & Individual Guest Invitations

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Architecture

- Engine: `src/lib/personalization.ts`.
- Settings per invitation, disabled by default.
- Uses the existing template rendering and openings. Personalization changes only the text values.

## 2. Supported Variables

| Variable | Source |
|----------|--------|
| `guest_name` | preferred address, else first name, else fallback |
| `guest_first_name` | guest first name |
| `guest_full_name` | guest full name |
| `family_name` | guest family name |
| `greeting` | "Hurmatli {guest_name}" |
| `custom_message` | guest custom message |

Syntax: `{{variable}}`. Missing values use `fallbackName`. Unresolved expressions never appear publicly.

## 3. Guest Data Model

Guest: id, invitationId, fullName, firstName, familyName, preferredAddress, recipientType, groupLabel, allowedAttendees, customMessage, email, phone, createdAt.
Recipient types: individual, couple, family, group, custom.

## 4. Link Security

- 24-character random token (crypto random if available).
- Links store invitationId and guestId.
- Revoke and regenerate supported.
- Optional expiry in days.
- No internal DB IDs in URLs.
- `validateLinkOwnership` checks invitation and guest.

## 5. RSVP Integration

Guest RSVP decision: confirmed, declined, pending.
Attendees limited by `guest.allowedAttendees`.
`canEditRsvp` blocks edits across guests.
Resubmission updates the same RSVP record (no duplicates).

## 6. Import Format

CSV header: `name,email,phone,type,attendees`.
`name` is required. Short names are errors. Duplicate names are reported separately. Duplicates are not merged.

## 7. Visibility Rules

| Mode | Discoverable | Access |
|------|--------------|--------|
| public | Yes | Anyone with link |
| unlisted | No | Anyone with link |
| individual_link | No | Guest link only |
| restricted | No | Permitted guests only |

## 8. Privacy

- An unpredictable URL alone is not full authorization for sensitive guest data.
- Owner statistics do not mark generated links as delivered.
- Automated previews are not counted as opens.

## 9. Personalization Analytics

Counts: generated, revoked, expired, opened, confirmed, declined, pending.
Opened is counted only for active links present in the owned open list.

## 10. Bulk Workflow

1. Add or import recipients.
2. Review names.
3. Select fields.
4. Preview.
5. Validate (invalid rows flagged).
6. Activate links.
7. Export CSV (name, email, link, status).

Export uses `exportRecipientLinksCsv` so each link stays with its recipient.

## 11. Required Configuration

- Storage and DB tables for guests, guest_links, guest_rsvps, personalization_settings.
- RLS policies: owner read/write, guest link read for valid token.
- No email delivery is active until an email provider is configured.

## 12. Known Limitations

- No UI components are built yet.
- No DB migration was run.
- No live backend authorization tests were run.
- No opening scene edit was done; personalization plugs into the existing greeting text.
- No real-time open tracking. Opens must come from actual page views.

## 13. Files

- `src/lib/personalization.ts`
- `docs/PERSONALIZATION.md`
- `.agents/skills/personalization/SKILL.md`