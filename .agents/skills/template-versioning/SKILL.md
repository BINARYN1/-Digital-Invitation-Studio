---
name: template-versioning
description: Template versioning and migration system for Digital Invitation Studio. Covers versioning, compatibility, migration, rollback, validation, testing, and documentation.
---

# Template Versioning & Migration System

## Purpose

Use this skill to verify and improve the template versioning system for Digital Invitation Studio. Covers version identifiers, compatibility, migration, rollback, validation, testing, and documentation.

## When to use

- Improving template versioning.
- Before a production release.
- When a bug is reported about template compatibility.
- When adding new template versions.
- When reviewing migration logic.

## Versioning

### Version Constants

| Constant | Value | Description |
|----------|-------|-------------|
| TEMPLATE_CONFIG_VERSION | 1 | Current template config version |
| INVITATION_DATA_VERSION | 1 | Current invitation data version |
| MIN_SUPPORTED_TEMPLATE_VERSION | 1 | Minimum supported template version |
| MAX_SUPPORTED_TEMPLATE_VERSION | 1 | Maximum supported template version |

### Version Detection

- Template version: from `version` or `configVersion` field.
- Invitation version: from `dataVersion` or `templateVersion` field.
- Legacy (version 0): unknown version, migration may be required.

## Compatibility

### Rules

- Existing invitations must continue rendering after template updates.
- Templates must be backward compatible within supported version range.
- Unsupported versions are detected and reported.

### Compatibility Checks

- `isTemplateCompatible(version)`: version within supported range.
- `isInvitationCompatible(version)`: version >= 1.

## Migration

### Migration Logic

- `migrateTemplate(template, fromVersion, toVersion)`: Migrate template data.
- `migrateInvitation(invitation, fromVersion, toVersion)`: Migrate invitation data.
- Migration from version 0 (legacy) to version 1 adds version fields.
- Migration chain for future version upgrades.

### Migration Result

| Field | Description |
|-------|-------------|
| success | Whether migration succeeded |
| migrated | Whether any changes were made |
| fromVersion | Source version |
| toVersion | Target version |
| errors | List of errors |
| warnings | List of warnings |
| data | Migrated data |

## Rollback

### Rollback Strategy

- Create rollback points before migration.
- Keep last 5 rollback points per item.
- Rollback to specific point.
- Get latest rollback point.

### Rollback Point

| Field | Description |
|-------|-------------|
| id | Unique identifier |
| version | Version at rollback point |
| data | Data snapshot |
| createdAt | Creation timestamp |
| reason | Reason for rollback |

## Validation

### Unsupported Versions

- Detect versions below minimum.
- Detect versions above maximum.
- Report with clear error messages.

### Missing Fields

- Detect missing required fields.
- Template required: id, name.
- Invitation required: id, templateId, content.

## Testing

### Test Cases

1. **Legacy template**: Version 0 → migrated to version 1.
2. **Current template**: Version 1 → no migration needed.
3. **Unsupported version**: Version 99 → error.
4. **Missing fields**: Missing id → error.
5. **Invitation migration**: Version 0 → migrated.
6. **Compatibility check**: Supported version → true.
7. **Rollback**: Create and retrieve rollback point.
8. **Migration chain**: Run applicable steps.

### Verification Checklist

- [ ] Version detection works.
- [ ] Template migration works.
- [ ] Invitation migration works.
- [ ] Compatibility checks work.
- [ ] Rollback works.
- [ ] Validation works.
- [ ] Missing field detection works.
- [ ] Migration chain works.
- [ ] All test cases pass.

## Implementation Files

- `src/lib/template-versioning.ts` — Versioning and migration engine.

## Related Skills

- `template-creation-engine`: Template config versioning.
- `template-recommendation`: Template filtering by version.
- `production-product-qa`: Versioning verification gate.
- `production-release-engineering`: Versioning deployment.

## Important Notes

- **Do not break existing invitations.** Ensure backward compatibility.
- **Do not skip migration.** Always migrate legacy data.
- **Do not claim versioning works** unless verified.
- **Do not delete rollback points** without reason.

## Release Checklist

- [ ] Version constants defined.
- [ ] Version detection works.
- [ ] Template migration works.
- [ ] Invitation migration works.
- [ ] Compatibility checks work.
- [ ] Rollback works.
- [ ] Validation works.
- [ ] Missing field detection works.
- [ ] Documentation complete.
- [ ] All test cases pass.