# Invitation Lifecycle, Smart Archive & Export System

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Lifecycle Engine

### States

- Draft, Ready to Publish, Published, Shared, Updated, Event Completed, Archived, Deleted.

### Transitions

- Draft → Ready to Publish → Published → Shared → Updated → Event Completed → Archived → Deleted.
- Archived → Draft (restore).
- Archived → Deleted (permanent).

## 2. Dashboard

### Display Modes

- Compact list, comfortable list, visual gallery.

### Sort Options

- Recently modified, recently created, event date, alphabetical.

### Filter Options

- State, category, date range, search query.

## 3. Duplicate Engine

- Preserves design configuration.
- Generates new unique ID.
- Does not copy guests, RSVPs, tokens, or URLs.
- Opens in editor after duplication.

## 4. Version History

- Records meaningful changes.
- Version ID, timestamp, author, summary.
- Preview older versions.
- Safe restoration.

## 5. Autosave and Recovery

- Automatic saving with status.
- Last saved timestamp.
- Pending changes indicator.
- Recovery after navigation.
- Network interruption handling.
- Safe retry.

## 6. Archive Management

- Archive completed/unused invitations.
- Browse, search, filter archive.
- Restore archived invitations.
- Permanent deletion when permitted.
- Preserve data and media references.

## 7. Event Completion

- Mark event as completed.
- Preserve published invitation.
- Private notes.
- Event summary.
- Optional archiving.

## 8. Export Center

- PDF, image, print, data, guest list, archive package.
- Preserve visual identity.
- Print-ready with proper dimensions.

## 9. Share and Public Link

- Copy, preview, open public link.
- Update, disable, enable, regenerate.
- Safe URL handling.

## 10. Media and Asset Archiving

- Identify used assets.
- Preserve archived assets.
- Detect unused assets.
- Prevent accidental deletion.

## 11. Invitation Health Check

- Missing template, title, content.
- Broken media, invalid links.
- Mobile overflow.
- Clear repair suggestions.

## 12. Data Safety

- Strict ownership.
- Secure deletion.
- Safe archival.
- Server-side validation.
- Database constraints.

## 13. Implementation

### Files

- `src/lib/invitation-lifecycle.ts` — Lifecycle engine.
- `docs/INVITATION-LIFECYCLE.md` — Documentation.
- `.agents/skills/invitation-lifecycle/SKILL.md` — Agent skill.

### API

```typescript
// Lifecycle
canTransition(from, to): boolean
getLifecycleLabel(state): string
getLifecycleColor(state): string

// Dashboard
sortInvitations(invitations, sortBy): DashboardInvitation[]
filterInvitations(invitations, filters): DashboardInvitation[]

// Duplicate
validateDuplicate(sourceId, targetId): { valid: boolean; errors: string[] }

// Version history
createVersion(invitationId, versionNumber, author, changeSummary, changes, snapshot): InvitationVersion
getVersionDiff(v1, v2): VersionChange[]

// Autosave
createInitialAutosaveState(): AutosaveState
markAutosaveSaving(state): AutosaveState
markAutosaveSaved(state, savedAt): AutosaveState
markAutosaveError(state, error): AutosaveState

// Archive
createArchiveEntry(invitationId, archivedBy, reason): ArchiveEntry
restoreFromArchive(entry, restoredBy): ArchiveEntry

// Event completion
createEventCompletion(invitationId, completedBy): EventCompletion

// Export
createExportRequest(invitationId, format): ExportRequest
getExportFormatLabel(format): string

// Print
DEFAULT_PRINT_CONFIG: PrintConfig

// Share
createPublicLink(invitationId, slug): PublicLink
disablePublicLink(link): PublicLink
enablePublicLink(link): PublicLink
regeneratePublicLink(link, newSlug): PublicLink

// Media archiving
detectUnusedAssets(allAssets, activeInvitationIds): AssetReference[]
isAssetShared(asset): boolean

// Health check
checkInvitationHealth(invitation): HealthIssue[]
getHealthIssueLabel(issue): HealthIssue

// Security
validateInvitationOwnership(invitationId, userId, ownerId): { valid: boolean; error?: string }
validateDeletionPermission(invitationId, userId, ownerId, state): { valid: boolean; error?: string }

// Documentation
getLifecycleDocumentation(): string
```

## 14. Important Notes

- **Do not silently overwrite newer versions.** Always confirm.
- **Do not display "Saved" before server confirms.** Wait for confirmation.
- **Do not delete shared assets.** Check usage first.
- **Do not expose internal IDs.** Use slugs.
- **Do not rely on frontend-only security.** Validate on backend.

## 15. Release Checklist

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
- [ ] All test cases pass.