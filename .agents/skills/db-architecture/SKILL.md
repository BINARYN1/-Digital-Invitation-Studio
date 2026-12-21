---
name: db-architecture
description: Database architecture and data integrity for Digital Invitation Studio. Covers schema audit, data integrity, performance, RLS security, migrations, and application compatibility.
---

# Database Architecture & Data Integrity

## Purpose

Use this skill to audit and improve the Supabase database architecture for Digital Invitation Studio. Covers schema audit, data integrity, performance, RLS security, migrations, and application compatibility.

## When to use

- Auditing database schema.
- Improving data integrity.
- Optimizing query performance.
- Reviewing RLS policies.
- Creating migrations.
- Before a production release.

## Schema Audit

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

## Data Integrity

### Checks

- Duplicate records.
- Invalid references.
- Missing constraints.
- Unsafe relationships.
- Inconsistent data.

### Integrity Issues

| Type | Severity | Description |
|------|----------|-------------|
| duplicate | medium | Same value appears multiple times |
| invalid_reference | high | Foreign key points to non-existent record |
| missing_constraint | medium | Column lacks appropriate constraint |
| unsafe_relationship | high | Relationship without proper cascade |
| inconsistent_data | medium | Data doesn't match expected format |

## Performance

### Index Recommendations

- owner_id: btree (high priority)
- status: btree (medium priority)
- slug: btree (high priority)
- created_at: btree (low priority)

### Rules

- Do not add indexes without a reason.
- Evaluate query patterns first.
- Consider partial indexes for filtered queries.

## Security (RLS)

### Audit Checklist

- RLS enabled on all tables.
- SELECT policies present.
- INSERT policies have WITH CHECK.
- UPDATE policies have USING and WITH CHECK.
- DELETE policies have USING.
- No overly permissive policies.

### Policy Types

| Command | Required Clause |
|---------|-----------------|
| SELECT | USING |
| INSERT | WITH CHECK |
| UPDATE | USING + WITH CHECK |
| DELETE | USING |

## Migrations

### Safety Rules

- Never delete production data.
- Create reversible migrations.
- Use additive changes only.
- Test in safe environment.
- Verify access policies.

### Migration Safety Check

- isReversible: Can be undone.
- hasDataLoss: Risk of data loss.
- affectsProduction: Affects production data.
- warnings: List of concerns.
- recommendation: Safe to apply or review.

## Application Compatibility

### Checks

- API contract preserved.
- Frontend behavior preserved.
- Breaking changes identified.
- Warnings for type changes.

## Implementation Files

- `src/lib/db-architecture.ts` — Database architecture module.
- `supabase/migrations/` — Migration files.

## Related Skills

- `fullstack-supabase-expert`: Supabase backend expertise.
- `security-auth-hardening`: Security audit.
- `production-product-qa`: Database verification gate.

## Important Notes

- **Do not delete production data.** Use additive migrations.
- **Do not skip RLS audit.** Always verify policies.
- **Do not claim security** unless verified.
- **Do not add indexes without reason.** Evaluate first.

## Release Checklist

- [ ] Schema audited.
- [ ] Data integrity checked.
- [ ] Performance evaluated.
- [ ] RLS audited.
- [ ] Migrations created.
- [ ] Application compatibility verified.
- [ ] Tests pass.