---
name: autosave-and-persistence
description: Validate and improve autosave and data persistence in Digital Invitation Studio.
---

# Autosave and Data Persistence

## Purpose

Use this skill to verify that save operations, autosave timing, and data persistence
are reliable and meaningful.

## When to use

- Changing editor state or persistence logic.
- Adding or modifying save indicators or status.
- Before a production release.
- When a bug is reported about lost data or save failures.

## Project rules

- Do not send a database request after every keystroke.
- Debounce updates where appropriate.
- Prevent concurrent updates from overwriting newer data.
- Do not show "Saved" before the operation actually succeeds.
- If the backend is not configured, provide a clear development limitation
  instead of fake persistence.
- Preserve changes when navigating between editor sections.

## Validation checklist

- [ ] Save status updates correctly (saved/saving/dirty).
- [ ] Saving indicator appears during operations.
- [ ] Saved confirmation appears after success.
- [ ] Failed save state shows appropriately.
- [ ] Retry behavior works.
- [ ] Unsaved changes tracked before publish.
- [ ] Reload recovery works.
- [ ] Autosave timing is reasonable.

## Common mistakes

- Sending database request after every keystroke.
- Showing "Saved" before operation succeeds.
- Not tracking unsaved changes.
- Fake persistence without backend.
