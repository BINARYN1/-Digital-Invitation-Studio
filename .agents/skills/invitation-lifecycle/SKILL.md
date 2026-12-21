---
name: invitation-lifecycle
description: Invitation lifecycle, smart archive and export system for Digital Invitation Studio. Covers lifecycle engine, dashboard, search, duplicate, version history, autosave, archive, export, print, share, media archiving, health check, and security.
---

# Invitation Lifecycle, Smart Archive & Export System

## Purpose

Use this skill to understand and maintain the invitation lifecycle system for Digital Invitation Studio. Covers lifecycle engine, dashboard, search, duplicate, version history, autosave, archive, export, print, share, media archiving, health check, and security.

## When to use

- Adding lifecycle features.
- Debugging invitation management.
- Improving dashboard.
- Before production release.

## Lifecycle States

| State | Description |
|-------|-------------|
| draft | Being edited |
| ready_to_publish | Ready for publication |
| published | Live and accessible |
| shared | Has been shared |
| updated | Modified after publication |
| event_completed | Event has passed |
| archived | Archived for storage |
| deleted | Marked for deletion |

## Transitions

- Draft → Ready to Publish → Published → Shared → Updated → Event Completed → Archived → Deleted.
- Archived → Draft (restore).
- Archived → Deleted (permanent).

## Duplicate Engine

- Preserves design configuration.
- Generates new unique ID.
- Does not copy guests, RSVPs, tokens, or URLs.
- Opens in editor after duplication.

## Version History

- Records meaningful changes.
- Version ID, timestamp, author, summary.
- Preview older versions.
- Safe restoration.

## Autosave and Recovery

- Automatic saving with status.
- Last saved timestamp.
- Pending changes indicator.
- Recovery after navigation.
- Network interruption handling.
- Safe retry.

## Archive Management

- Archive completed/unused invitations.
- Browse, search, filter archive.
- Restore archived invitations.
- Permanent deletion when permitted.
- Preserve data and media references.

## Export Center

- PDF, image, print, data, guest list, archive package.
- Preserve visual identity.
- Print-ready with proper dimensions.

## Share and Public Link

- Copy, preview, open public link.
- Update, disable, enable, regenerate.
- Safe URL handling.

## Media and Asset Archiving

- Identify used assets.
- Preserve archived assets.
- Detect unused assets.
- Prevent accidental deletion.

## Invitation Health Check

- Missing template, title, content.
- Broken media, invalid links.
- Mobile overflow.
- Clear repair suggestions.

## Data Safety

- Strict ownership.
- Secure deletion.
- Safe archival.
- Server-side validation.
- Database constraints.

## Common Mistakes

- Silently overwriting newer versions.
- Displaying "Saved" before server confirms.
- Deleting shared assets.
- Exposing internal IDs.
- Frontend-only security.

## Validation Checklist

- [ ] Lifecycle transitions work.
- [ ] Dashboard displays correctly.
- [ ] Search and filters work.
- [ ] Duplicate works.
- [ ] Version history works.
- [ ] Autosave works.
- [ ] Archive/restore works.
- [ ] Export works.
- [ ] Print works.
- [ ] Share works.
- [ ] Health check works.
- [ ] Security enforced.
- [ ] Mobile works.

## Related Files

- `src/lib/invitation-lifecycle.ts`
- `src/lib/template-versioning.ts`
- `src/lib/editor-sync.ts`