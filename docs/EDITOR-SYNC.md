# Multi-Device Editor Synchronization

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Audit

### Existing Save/Sync Behavior

- `StudioContext.tsx`: State management with `saveState`, `saveNow`, `updateInvitation`.
- Debounced autosave with timeout.
- Manual save with immediate feedback.
- Local storage (IndexedDB) for persistence.
- Supabase for cloud sync (when configured).
- `useOnlineStatus` hook for network status.

### Sync Points

- On save: local + cloud (if configured).
- On focus: sync check.
- On online: sync check.
- Periodic: hourly update check.

## 2. Synchronization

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

## 3. Conflict Handling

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

## 4. User Feedback

### Status Messages

| Status | Message (Uzbek) |
|--------|-----------------|
| saving | Saqlanmoqda... |
| saved | Saqlandi |
| offline | Offline rejim |
| error | Saqlashda xatolik |
| conflict | Konflikt aniqlandi |

## 5. Data Integrity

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

## 6. Security

### Ownership Validation

- Validate user owns the invitation.
- Check invitation owner ID matches user ID.
- Reject unauthorized access.

### Permission Validation

- Read: published or owner.
- Write: owner only.
- Delete: owner only.

## 7. Implementation

### Files

- `src/lib/editor-sync.ts` — Editor sync engine.
- `src/state/StudioContext.tsx` — State management with save/sync.

### API

```typescript
// Create initial sync state
createInitialSyncState(): SyncState

// Update sync status
updateSyncStatus(state: SyncState, status: SyncStatus): SyncState

// Mark saving/saved/offline/error/conflict
markSaving(state: SyncState): SyncState
markSaved(state: SyncState, savedAt: string): SyncState
markOffline(state: SyncState): SyncState
markError(state: SyncState, error: string): SyncState
markConflict(state: SyncState, conflict: SyncConflict): SyncState

// Detect conflict
detectConflict(invitationId: string, localUpdatedAt: string, remoteUpdatedAt: string, localVersion: number, remoteVersion: number): SyncConflict | null

// Resolve conflict
resolveConflict(conflict: SyncConflict, resolution: 'local-wins' | 'remote-wins' | 'merged'): SyncConflict

// Check if should overwrite
shouldOverwrite(localUpdatedAt: string, remoteUpdatedAt: string, localVersion: number, remoteVersion: number): boolean

// Network handling
isNetworkError(error: unknown): boolean
shouldRetry(error: unknown, retryCount: number, maxRetries: number): boolean
getRetryDelay(retryCount: number, baseDelay: number): number

// Security
validateOwnership(invitationId: string, userId: string, invitationOwnerId: string): { valid: boolean; error?: string }
validatePermissions(action: 'read' | 'write' | 'delete', isOwner: boolean, isPublished: boolean): { valid: boolean; error?: string }

// User feedback
getSyncStatusMessage(status: SyncStatus): string
getSyncStatusIcon(status: SyncStatus): string

// Data integrity
hasUnsavedChanges(currentData: Record<string, unknown>, savedData: Record<string, unknown>): boolean
preserveUnsavedChanges(currentData: Record<string, unknown>, savedData: Record<string, unknown>): Record<string, unknown>
```

## 8. Important Notes

- **Do not allow silent data loss.** Always preserve changes.
- **Do not skip ownership validation.** Always check permissions.
- **Do not claim sync works** unless verified.
- **Do not overwrite newer data** with older data.

## 9. Release Checklist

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