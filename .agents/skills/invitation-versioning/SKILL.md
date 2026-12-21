---
name: invitation-versioning
description: Invitation versioning for Digital Invitation Studio. Covers version history, restoration, and recovery.
---

# Invitation Versioning

## Purpose

Use this skill to understand and maintain invitation versioning for Digital Invitation Studio. Covers version history, restoration, and recovery.

## When to use

- Adding versioning features.
- Debugging version issues.
- Improving recovery.
- Before production release.

## Versioning System

### Version History

- Track saved versions.
- Timestamp each version.
- Store version metadata.
- Limit history size.

### Restoration

- View previous versions.
- Restore with confirmation.
- Preserve current work.
- Data integrity check.

### Recovery

- Accidental change recovery.
- Failed save recovery.
- Conflict resolution.

### Rules

- Do not overwrite without confirmation.
- Preserve data integrity.
- Clear version metadata.
- User control.

## Common Mistakes

- Overwriting without confirmation.
- Missing version metadata.
- Poor recovery.
- Data loss.

## Validation Checklist

- [ ] Version history works.
- [ ] Restoration works.
- [ ] Recovery works.
- [ ] Data integrity maintained.
- [ ] User confirmation.

## Related Files

- `src/lib/template-versioning.ts`
- `src/lib/editor-sync.ts`
- `src/state/StudioContext.tsx`