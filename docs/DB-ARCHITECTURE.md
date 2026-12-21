# Database Architecture & Data Integrity

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Schema Audit

### Tables

| Table | Description |
|-------|-------------|
| profiles | User profiles (one per auth user) |
| categories | Template categories |
| templates | Managed templates |
| invitations | User invitations |
| guests | Invitation guests |
| rsvps | RSVP responses |
| invitation_views | View analytics |

### Relationships

- profiles.id → auth.users.id (cascade delete)
- invitations.owner_id → profiles.id (cascade delete)
- invitations.template_id → templates.id (set null)
- guests.invitation_id → invitations.id (cascade delete)
- rsvps.invitation_id → invitations.id (cascade delete)
- rsvps.guest_id → guests.id (set null)
- invitation_views.invitation_id → invitations.id (cascade delete)
- invitation_views.guest_id → guests.id (set null)

### Migrations

| File | Description |
|------|-------------|
| 0001_init.sql | Initial schema |
| 0002_admin_analytics.sql | Admin analytics |
| 0003_security_hardening.sql | Security hardening |
| 0004_security_final.sql | Security final |
| 0005_account_settings.sql | Account settings |

## 2. Data Integrity

### Checks Performed

- Duplicate records: slug, token, email.
- Invalid references: template_id, category_id, owner_id.
- Missing constraints: NOT NULL, UNIQUE, CHECK, FK.
- Unsafe relationships: missing cascade.
- Inconsistent data: invalid JSONB, missing required fields.

## 3. Performance

### Existing Indexes

| Index | Table | Columns | Type |
|-------|-------|---------|------|
| invitations_owner_idx | invitations | owner_id | btree |
| invitations_published_idx | invitations | slug | btree (partial) |
| guests_invitation_idx | guests | invitation_id | btree |
| rsvps_invitation_idx | rsvps | invitation_id | btree |
| rsvps_guest_unique | rsvps | guest_id | btree (partial) |
| views_invitation_idx | invitation_views | invitation_id | btree |

### Recommendations

- Add composite index on invitations (owner_id, status) if frequent.
- Add index on rsvps (invitation_id, answer) if frequent.
- Do not add indexes without query pattern evidence.

## 4. Security (RLS)

### Audit Results

| Table | RLS | SELECT | INSERT | UPDATE | DELETE |
|-------|-----|--------|--------|--------|--------|
| profiles | ✅ | ✅ | ❌ | ✅ | ❌ |
| categories | ✅ | ✅ | ✅ | ✅ | ✅ |
| templates | ✅ | ✅ | ✅ | ✅ | ✅ |
| invitations | ✅ | ✅ | ✅ | ✅ | ✅ |
| guests | ✅ | ✅ | ✅ | ✅ | ✅ |
| rsvps | ✅ | ✅ | ✅ | ❌ | ✅ |
| invitation_views | ✅ | ✅ | ✅ | ❌ | ❌ |

### Policy Details

- profiles: owner read/update, admin read.
- categories: public read, admin write.
- templates: public read, admin write.
- invitations: owner read/write/delete, public read published.
- guests: owner read/write/delete.
- rsvps: public insert on published, owner read/delete.
- invitation_views: public insert on published, owner read.

## 5. Migrations

### Safety Rules

- Never delete production data.
- Create reversible migrations.
- Use additive changes only.
- Test in safe environment.
- Verify access policies.

## 6. Application Compatibility

### Preserved

- All API contracts.
- All frontend behavior.
- All existing queries.

### Breaking Changes

- None identified.

## 7. Implementation

### Files

- `src/lib/db-architecture.ts` — Database architecture module.
- `supabase/migrations/` — Migration files.

### API

```typescript
// Check duplicate records
checkDuplicateRecords(table: string, field: string, records: Record<string, unknown>[]): IntegrityIssue[]

// Check invalid references
checkInvalidReferences(childTable: string, childField: string, parentTable: string, parentField: string, childRecords: Record<string, unknown>[], parentRecords: Record<string, unknown>[]): IntegrityIssue[]

// Check missing constraints
checkMissingConstraints(table: string, columns: string[], hasConstraints: Record<string, boolean>): IntegrityIssue[]

// Recommend indexes
recommendIndexes(table: string, queryPatterns: string[]): IndexRecommendation[]

// Audit RLS policies
auditRLSPolicies(table: string, rlsEnabled: boolean, policies: PolicyInfo[]): RLSAuditResult

// Check migration safety
checkMigrationSafety(migrationSql: string): MigrationSafetyCheck

// Check application compatibility
checkApplicationCompatibility(changes: string[]): CompatibilityCheck
```

## 8. Important Notes

- **Do not delete production data.** Use additive migrations.
- **Do not skip RLS audit.** Always verify policies.
- **Do not claim security** unless verified.
- **Do not add indexes without reason.** Evaluate first.

## 9. Release Checklist

- [ ] Schema audited.
- [ ] Data integrity checked.
- [ ] Performance evaluated.
- [ ] RLS audited.
- [ ] Migrations created.
- [ ] Application compatibility verified.
- [ ] Tests pass.