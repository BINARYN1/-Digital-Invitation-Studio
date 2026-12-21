# Template Versioning & Migration System

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Audit

### Existing Storage

- Templates: defined in `src/lib/templates/catalog.ts`.
- Invitations: stored locally (IndexedDB) and in Supabase.
- Version fields: `version` on InvitationSnapshot, `revision` on Invitation.
- No explicit template config version.

### Current Versioning

- InvitationSnapshot has `version: number`.
- Invitation has `revision?: number` (last published version).
- Invitation has `versions?: InvitationVersion[]` (publish history).
- No template config versioning.

## 2. Versioning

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

## 3. Compatibility

### Rules

- Existing invitations must continue rendering after template updates.
- Templates must be backward compatible within supported version range.
- Unsupported versions are detected and reported.

### Compatibility Checks

- `isTemplateCompatible(version)`: version within supported range.
- `isInvitationCompatible(version)`: version >= 1.

## 4. Migration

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

## 5. Rollback

### Rollback Strategy

- Create rollback points before migration.
- Keep last 5 rollback points per item.
- Rollback to specific point.
- Get latest rollback point.

## 6. Validation

### Unsupported Versions

- Detect versions below minimum.
- Detect versions above maximum.
- Report with clear error messages.

### Missing Fields

- Detect missing required fields.
- Template required: id, name.
- Invitation required: id, templateId, content.

## 7. Implementation

### Files

- `src/lib/template-versioning.ts` — Versioning and migration engine.

### API

```typescript
// Get template version
getTemplateVersion(template: Record<string, unknown>): number

// Get invitation version
getInvitationVersion(invitation: Record<string, unknown>): number

// Validate template version
validateTemplateVersion(version: number): ValidationResult

// Validate invitation version
validateInvitationVersion(version: number): ValidationResult

// Migrate template
migrateTemplate(template: Record<string, unknown>, fromVersion: number, toVersion: number): MigrationResult

// Migrate invitation
migrateInvitation(invitation: Record<string, unknown>, fromVersion: number, toVersion: number): MigrationResult

// Check compatibility
isTemplateCompatible(templateVersion: number): boolean
isInvitationCompatible(invitationVersion: number): boolean

// Rollback
createRollbackPoint(id: string, version: number, data: Record<string, unknown>, reason: string): RollbackPoint
getRollbackPoints(id: string): RollbackPoint[]
rollback(id: string, pointId: string): RollbackPoint | null
getLatestRollbackPoint(id: string): RollbackPoint | null

// Detection
detectUnsupportedVersion(version: number, minVersion: number, maxVersion: number): boolean
detectMissingFields(data: Record<string, unknown>, requiredFields: string[]): string[]

// Migration chain
runMigrationChain(data: Record<string, unknown>, fromVersion: number, toVersion: number, chain: MigrationStep[]): MigrationResult
```

## 8. Important Notes

- **Do not break existing invitations.** Ensure backward compatibility.
- **Do not skip migration.** Always migrate legacy data.
- **Do not claim versioning works** unless verified.
- **Do not delete rollback points** without reason.

## 9. Release Checklist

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