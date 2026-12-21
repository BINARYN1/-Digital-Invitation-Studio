---
name: invitation-editor
description: Invitation editor for Digital Invitation Studio. Covers editor capabilities, data integrity, and user experience.
---

# Invitation Editor

## Purpose

Use this skill to understand and maintain the invitation editor for Digital Invitation Studio. Covers editor capabilities, data integrity, and user experience.

## When to use

- Improving editor features.
- Fixing editor bugs.
- Adding new editor controls.
- Debugging data issues.
- Before production release.

## Editor Capabilities

- Names.
- Event title.
- Description.
- Date.
- Time.
- Venue.
- Address.
- Photos.
- Videos.
- Backgrounds.
- Typography.
- Colors.
- Music.
- Map.
- RSVP.
- Opening animation.

## Editor Experience

- Clear navigation.
- Live preview.
- Reliable input controls.
- Save state.
- Validation.
- Responsive layout.
- Undo/redo where appropriate.
- Autosave where safe.
- Recovery from failed saves.

## Data Integrity

- Prevent silent data loss.
- Prevent stale preview.
- Prevent unexpected resets.
- Prevent duplicate saves.
- Prevent conflicting updates.
- Validate data.

## Common Mistakes

- Silent data loss.
- Stale preview.
- Unexpected resets.
- Duplicate saves.
- Invalid data.

## Validation Checklist

- [ ] Save works.
- [ ] Autosave works.
- [ ] No data loss.
- [ ] Validation works.
- [ ] Responsive layout.
- [ ] Live preview accurate.

## Related Files

- `src/pages/Editor.tsx`
- `src/state/StudioContext.tsx`
- `src/lib/editor-sync.ts`