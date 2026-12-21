---
name: editor-sync
description: Multi-device editor synchronization for Digital Invitation Studio. Covers sync audit, cross-device access, conflict handling, user feedback, data integrity, security, testing, and GitHub integration.
---

# Multi-Device Editor Synchronization

## Purpose

Use this skill to verify and improve the editor synchronization system for Digital Invitation Studio. Covers save/autosave/sync audit, cross-device access, conflict handling, user feedback, data integrity, security, and testing.

## When to use

- Improving editor sync features.
- Before a production release.
- When a bug is reported about data loss or sync.
- When reviewing conflict handling.
- When testing network scenarios.

## Synchronization

### Sync Status

| Status | Description | Icon |
|--------|-------------|------|
| idle | No sync in progress | - |
| saving | Saving changes | ⏳ |
| saved | Changes saved | ✓ |
| offline | No network connection | 📡 |
| error | Save failed | ⚠️ |
| conflict | Conflict detected | ⚡ |

### Cross-Device Access

- Users can access latest saved invitation from another device.
- Requires authentication (Supabase).
- Sync on focus and online events.
- Periodic sync checks.

## Conflict Handling

### Conflict Scenarios

| Scenario | Description | Resolution |
|----------|-------------|------------|
| Simultaneous edit | Two devices edit same invitation | Manual resolution |
| Save failure | Save fails due to network | Retry with backoff |
| Network disconnect | Network drops during editing | Offline mode, preserve changes |
| Stale data overwrite | Older data overwrites newer | Prevent overwrite, show conflict |

### Conflict Detection

- Compare local and remote versions.
- Compare local and remote timestamps.
- Detect when remote is newer but versions differ.

### Conflict Resolution

| Strategy | Description |
|----------|-------------|
| local-wins | Local changes take priority |
| remote-wins | Remote changes take priority |
| manual | User chooses which to keep |

## User Feedback

### Status Messages

| Status | Message (Uzbek) |
|--------|-----------------|
| saving | Saqlanmoqda... |
| saved | Saqlandi |
| offline | Offline rejim |
| error | Saqlashda xatolik |
| conflict | Konflikt aniqlandi |

### Clear Communication

- Show saving indicator during save.
- Show saved confirmation after save.
- Show offline status when disconnected.
- Show error message with retry option.
- Show conflict dialog with resolution options.

## Data Integrity

### Prevent Silent Data Loss

- Track pending changes.
- Preserve unsaved changes on error.
- Warn before leaving with unsaved changes.
- Backup local data before sync.

### Autosave

- Debounced autosave (2s default).
- Periodic autosave (30s default).
- Max pending time (60s default).
- Minimum 2s between saves.

## Security

### Ownership Validation

- Validate user owns the invitation.
- Check invitation owner ID matches user ID.
- Reject unauthorized access.

### Permission Validation

- Read: published or owner.
- Write: owner only.
- Delete: owner only.

## Testing

### Test Scenarios

1. **Simultaneous edit**: Conflict detected on second save.
2. **Save failure**: Error shown, retry available.
3. **Network disconnect**: Offline status, changes preserved.
4. **Stale data overwrite**: Overwrite prevented, conflict shown.

### Verification Checklist

- [ ] Save works.
- [ ] Autosave works.
- [ ] Sync works across devices.
- [ ] Conflict detection works.
- [ ] Conflict resolution works.
- [ ] Network errors handled.
- [ ] Offline mode works.
- [ ] Ownership validated.
- [ ] Permissions validated.
- [ ] No silent data loss.
- [ ] User feedback clear.

## Implementation Files

- `src/lib/editor-sync.ts` — Editor sync engine.
- `src/state/StudioContext.tsx` — State management with save/sync.

## Related Skills

- `form-validation-engine`: Save validation.
- `file-upload-storage`: Media sync.
- `production-product-qa`: Sync verification gate.
- `production-release-engineering`: Sync deployment.

## Important Notes

- **Do not allow silent data loss.** Always preserve changes.
- **Do not skip ownership validation.** Always check permissions.
- **Do not claim sync works** unless verified.
- **Do not overwrite newer data** with older data.

## Release Checklist

- [ ] Sync engine implemented.
- [ ] Save works.
- [ ] Autosave works.
- [ ] Cross-device sync works.
- [ ] Conflict detection works.
- [ ] Conflict resolution works.
- [ ] Network errors handled.
- [ ] Offline mode works.
- [ ] Ownership validated.
- [ ] Permissions validated.
- [ ] No silent data loss.
- [ ] User feedback clear.
- [ ] All test cases pass.