---
name: collaborative-workflows
description: Collaborative workflows for Digital Invitation Studio. Covers shared editing, preview links, and permissions.
---

# Collaborative Workflows

## Purpose

Use this skill to understand and maintain collaborative workflows for Digital Invitation Studio. Covers shared editing, preview links, and permissions.

## When to use

- Adding collaboration features.
- Debugging permissions.
- Improving security.
- Before production release.

## Collaboration Features

### Shared Editing

- Invite collaborators.
- Role-based access.
- Permission levels.
- Conflict prevention.

### Preview Links

- Read-only preview.
- Time-limited access.
- Secure tokens.
- Revocation.

### Change History

- Track changes.
- Attribution.
- Timestamps.
- Revert capability.

### Security

- Ownership validation.
- Permission checks.
- Backend enforcement.
- No frontend-only security.

## Rules

- Do not introduce insecure collaboration.
- Prevent conflicting edits.
- Validate on backend.
- Preserve data integrity.

## Common Mistakes

- Frontend-only security.
- Conflicting edits.
- Missing permissions.
- Data loss.

## Validation Checklist

- [ ] Shared editing works.
- [ ] Preview links secure.
- [ ] Permissions enforced.
- [ ] Change history tracked.
- [ ] No conflicts.

## Related Files

- `src/lib/editor-sync.ts`
- `src/lib/db-architecture.ts`
- `src/state/StudioContext.tsx`