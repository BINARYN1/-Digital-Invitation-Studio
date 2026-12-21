/**
 * Database Architecture & Data Integrity for Digital Invitation Studio.
 *
 * Provides:
 * - Schema audit utilities.
 * - Data integrity checks.
 * - Performance index recommendations.
 * - RLS security audit.
 * - Migration safety helpers.
 * - Application compatibility checks.
 */

// ---------- Schema Audit ----------

export interface TableInfo {
  name: string;
  schema: string;
  columns: ColumnInfo[];
  constraints: ConstraintInfo[];
  indexes: IndexInfo[];
  rlsEnabled: boolean;
  policies: PolicyInfo[];
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  default?: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  references?: string;
}

export interface ConstraintInfo {
  name: string;
  type: 'primary_key' | 'foreign_key' | 'unique' | 'check' | 'not_null';
  columns: string[];
  definition?: string;
}

export interface IndexInfo {
  name: string;
  columns: string[];
  unique: boolean;
  partial?: string;
  reason?: string;
}

export interface PolicyInfo {
  name: string;
  command: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'ALL';
  using?: string;
  withCheck?: string;
  roles?: string[];
}

export const KNOWN_TABLES = [
  'profiles',
  'categories',
  'templates',
  'invitations',
  'guests',
  'rsvps',
  'invitation_views',
] as const;

export type KnownTable = (typeof KNOWN_TABLES)[number];

// ---------- Data Integrity ----------

export interface IntegrityIssue {
  table: string;
  type: 'duplicate' | 'invalid_reference' | 'missing_constraint' | 'unsafe_relationship' | 'inconsistent_data';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  affectedRows?: number;
  recommendation: string;
}

export function checkDuplicateRecords(
  table: string,
  field: string,
  records: Record<string, unknown>[],
): IntegrityIssue[] {
  const seen = new Map<string, number>();
  const issues: IntegrityIssue[] = [];

  for (const record of records) {
    const value = String(record[field] ?? '');
    const count = seen.get(value) ?? 0;
    seen.set(value, count + 1);
  }

  for (const [value, count] of seen) {
    if (count > 1) {
      issues.push({
        table,
        type: 'duplicate',
        description: `Duplicate ${field}: "${value}" appears ${count} times`,
        severity: 'medium',
        affectedRows: count,
        recommendation: `Add unique constraint on ${table}.${field}`,
      });
    }
  }

  return issues;
}

export function checkInvalidReferences(
  childTable: string,
  childField: string,
  parentTable: string,
  parentField: string,
  childRecords: Record<string, unknown>[],
  parentRecords: Record<string, unknown>[],
): IntegrityIssue[] {
  const parentValues = new Set(parentRecords.map((r) => String(r[parentField])));
  const issues: IntegrityIssue[] = [];

  for (const record of childRecords) {
    const value = String(record[childField] ?? '');
    if (value && !parentValues.has(value)) {
      issues.push({
        table: childTable,
        type: 'invalid_reference',
        description: `Invalid reference in ${childTable}.${childField}: "${value}" not found in ${parentTable}.${parentField}`,
        severity: 'high',
        recommendation: `Add foreign key constraint or clean up orphaned records`,
      });
    }
  }

  return issues;
}

export function checkMissingConstraints(
  table: string,
  columns: string[],
  hasConstraints: Record<string, boolean>,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];

  for (const column of columns) {
    if (!hasConstraints[column]) {
      issues.push({
        table,
        type: 'missing_constraint',
        description: `Missing constraint on ${table}.${column}`,
        severity: 'medium',
        recommendation: `Add appropriate constraint (NOT NULL, UNIQUE, CHECK, or FK)`,
      });
    }
  }

  return issues;
}

// ---------- Performance ----------

export interface IndexRecommendation {
  table: string;
  columns: string[];
  type: 'btree' | 'hash' | 'gin' | 'gist';
  reason: string;
  priority: 'low' | 'medium' | 'high';
  estimatedImpact: string;
}

export function recommendIndexes(
  table: string,
  queryPatterns: string[],
): IndexRecommendation[] {
  const recommendations: IndexRecommendation[] = [];

  // Common patterns
  for (const pattern of queryPatterns) {
    if (pattern.includes('WHERE owner_id')) {
      recommendations.push({
        table,
        columns: ['owner_id'],
        type: 'btree',
        reason: 'Frequent filtering by owner_id',
        priority: 'high',
        estimatedImpact: 'Significant improvement for owner queries',
      });
    }
    if (pattern.includes('WHERE status =')) {
      recommendations.push({
        table,
        columns: ['status'],
        type: 'btree',
        reason: 'Frequent filtering by status',
        priority: 'medium',
        estimatedImpact: 'Moderate improvement for status queries',
      });
    }
    if (pattern.includes('WHERE slug')) {
      recommendations.push({
        table,
        columns: ['slug'],
        type: 'btree',
        reason: 'Frequent lookup by slug',
        priority: 'high',
        estimatedImpact: 'Significant improvement for slug lookups',
      });
    }
    if (pattern.includes('ORDER BY created_at')) {
      recommendations.push({
        table,
        columns: ['created_at'],
        type: 'btree',
        reason: 'Frequent sorting by created_at',
        priority: 'low',
        estimatedImpact: 'Minor improvement for sorted queries',
      });
    }
  }

  return recommendations;
}

// ---------- Security (RLS) ----------

export interface RLSAuditResult {
  table: string;
  rlsEnabled: boolean;
  policies: PolicyAudit[];
  issues: string[];
}

export interface PolicyAudit {
  name: string;
  command: string;
  hasUsing: boolean;
  hasWithCheck: boolean;
  isSecure: boolean;
  issue?: string;
}

export function auditRLSPolicies(
  table: string,
  rlsEnabled: boolean,
  policies: PolicyInfo[],
): RLSAuditResult {
  const issues: string[] = [];
  const policyAudits: PolicyAudit[] = [];

  if (!rlsEnabled) {
    issues.push(`RLS not enabled on ${table}`);
  }

  for (const policy of policies) {
    const hasUsing = !!policy.using;
    const hasWithCheck = !!policy.withCheck;
    let isSecure = true;
    let issue: string | undefined;

    // INSERT policies should have WITH CHECK
    if (policy.command === 'INSERT' && !hasWithCheck) {
      isSecure = false;
      issue = 'INSERT policy missing WITH CHECK';
    }

    // UPDATE policies should have both USING and WITH CHECK
    if (policy.command === 'UPDATE') {
      if (!hasUsing) {
        isSecure = false;
        issue = 'UPDATE policy missing USING';
      }
      if (!hasWithCheck) {
        isSecure = false;
        issue = 'UPDATE policy missing WITH CHECK';
      }
    }

    // DELETE policies should have USING
    if (policy.command === 'DELETE' && !hasUsing) {
      isSecure = false;
      issue = 'DELETE policy missing USING';
    }

    // SELECT policies should have USING (except public read)
    if (policy.command === 'SELECT' && !hasUsing) {
      isSecure = false;
      issue = 'SELECT policy missing USING';
    }

    policyAudits.push({
      name: policy.name,
      command: policy.command,
      hasUsing,
      hasWithCheck,
      isSecure,
      issue,
    });

    if (issue) issues.push(`${policy.name}: ${issue}`);
  }

  // Check for missing policies
  const commands = new Set(policies.map((p) => p.command));
  if (!commands.has('SELECT') && !commands.has('ALL')) {
    issues.push(`No SELECT policy on ${table}`);
  }
  if (!commands.has('INSERT') && !commands.has('ALL')) {
    issues.push(`No INSERT policy on ${table}`);
  }
  if (!commands.has('UPDATE') && !commands.has('ALL')) {
    issues.push(`No UPDATE policy on ${table}`);
  }
  if (!commands.has('DELETE') && !commands.has('ALL')) {
    issues.push(`No DELETE policy on ${table}`);
  }

  return { table, rlsEnabled, policies: policyAudits, issues };
}

// ---------- Migration Safety ----------

export interface MigrationSafetyCheck {
  isReversible: boolean;
  hasDataLoss: boolean;
  affectsProduction: boolean;
  warnings: string[];
  recommendation: string;
}

export function checkMigrationSafety(
  migrationSql: string,
): MigrationSafetyCheck {
  const warnings: string[] = [];
  let isReversible = true;
  let hasDataLoss = false;
  let affectsProduction = false;

  const lowerSql = migrationSql.toLowerCase();

  // Check for destructive operations
  if (lowerSql.includes('drop table')) {
    hasDataLoss = true;
    affectsProduction = true;
    warnings.push('DROP TABLE detected - data loss risk');
    isReversible = false;
  }

  if (lowerSql.includes('drop column')) {
    hasDataLoss = true;
    affectsProduction = true;
    warnings.push('DROP COLUMN detected - data loss risk');
    isReversible = false;
  }

  if (lowerSql.includes('truncate')) {
    hasDataLoss = true;
    affectsProduction = true;
    warnings.push('TRUNCATE detected - data loss risk');
    isReversible = false;
  }

  if (lowerSql.includes('delete from')) {
    hasDataLoss = true;
    affectsProduction = true;
    warnings.push('DELETE FROM detected - data loss risk');
    isReversible = false;
  }

  // Check for non-reversible operations
  if (lowerSql.includes('alter table') && lowerSql.includes('add column')) {
    isReversible = true; // Can be reversed with DROP COLUMN
  }

  if (lowerSql.includes('create table')) {
    isReversible = true; // Can be reversed with DROP TABLE
  }

  if (lowerSql.includes('create index')) {
    isReversible = true; // Can be reversed with DROP INDEX
  }

  // Check for unsafe patterns
  if (lowerSql.includes('cascade')) {
    warnings.push('CASCADE detected - may affect related records');
  }

  if (lowerSql.includes('not null') && !lowerSql.includes('default')) {
    warnings.push('NOT NULL without DEFAULT - may fail on existing rows');
  }

  return {
    isReversible,
    hasDataLoss,
    affectsProduction,
    warnings,
    recommendation: hasDataLoss
      ? 'Review carefully before applying to production'
      : 'Safe to apply',
  };
}

// ---------- Application Compatibility ----------

export interface CompatibilityCheck {
  apiContractPreserved: boolean;
  frontendBehaviorPreserved: boolean;
  breakingChanges: string[];
  warnings: string[];
}

export function checkApplicationCompatibility(
  changes: string[],
): CompatibilityCheck {
  const breakingChanges: string[] = [];
  const warnings: string[] = [];

  for (const change of changes) {
    const lower = change.toLowerCase();
    if (lower.includes('remove column') || lower.includes('drop column')) {
      breakingChanges.push(`Removing column may break frontend: ${change}`);
    }
    if (lower.includes('rename column') || lower.includes('rename table')) {
      breakingChanges.push(`Renaming may break API contract: ${change}`);
    }
    if (lower.includes('change type')) {
      warnings.push(`Type change may require frontend update: ${change}`);
    }
    if (lower.includes('add required column')) {
      warnings.push(`Required column may break inserts: ${change}`);
    }
  }

  return {
    apiContractPreserved: breakingChanges.length === 0,
    frontendBehaviorPreserved: breakingChanges.length === 0,
    breakingChanges,
    warnings,
  };
}

// ---------- Known Schema ----------

export const SCHEMA_INFO: Record<KnownTable, { columns: string[]; constraints: string[] }> = {
  profiles: {
    columns: ['id', 'full_name', 'phone', 'role', 'created_at', 'updated_at', 'avatar_url', 'preferences'],
    constraints: ['pk_id', 'fk_auth_users', 'check_role'],
  },
  categories: {
    columns: ['id', 'name', 'latin', 'description', 'sort_order', 'created_at'],
    constraints: ['pk_id'],
  },
  templates: {
    columns: ['id', 'name', 'category_id', 'layout', 'palette', 'font', 'three_d', 'description', 'traits', 'archived', 'created_at'],
    constraints: ['pk_id', 'fk_categories', 'check_three_d'],
  },
  invitations: {
    columns: ['id', 'owner_id', 'slug', 'template_id', 'title', 'status', 'content', 'design', 'music', 'three_d', 'published_at', 'created_at', 'updated_at'],
    constraints: ['pk_id', 'fk_profiles', 'fk_templates', 'unique_slug', 'check_status', 'check_three_d'],
  },
  guests: {
    columns: ['id', 'invitation_id', 'name', 'token', 'group_name', 'seats', 'created_at'],
    constraints: ['pk_id', 'fk_invitations', 'unique_token', 'check_seats'],
  },
  rsvps: {
    columns: ['id', 'invitation_id', 'guest_id', 'name', 'answer', 'seats', 'message', 'created_at'],
    constraints: ['pk_id', 'fk_invitations', 'fk_guests', 'check_answer', 'check_seats', 'unique_guest'],
  },
  invitation_views: {
    columns: ['id', 'invitation_id', 'guest_id', 'device', 'viewed_at'],
    constraints: ['pk_id', 'fk_invitations', 'fk_guests', 'check_device'],
  },
};

// ---------- Migration Files ----------

export const MIGRATION_FILES = [
  '0001_init.sql',
  '0002_admin_analytics.sql',
  '0003_security_hardening.sql',
  '0004_security_final.sql',
  '0005_account_settings.sql',
];

// ---------- Documentation ----------

export function getDatabaseDocumentation(): string {
  return `
# Database Architecture & Data Integrity

## Schema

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

### Indexes

- invitations_owner_idx: owner_id
- invitations_published_idx: slug (partial, status=published)
- guests_invitation_idx: invitation_id
- rsvps_invitation_idx: invitation_id
- rsvps_guest_unique: guest_id (partial, not null)
- views_invitation_idx: invitation_id

### RLS Policies

All tables have RLS enabled with appropriate policies:
- profiles: owner read/update, admin read
- categories: public read, admin write
- templates: public read, admin write
- invitations: owner read/write/delete, public read published
- guests: owner read/write/delete
- rsvps: public insert on published, owner read/delete
- invitation_views: public insert on published, owner read

### Migration Safety

- All migrations are additive (no data loss).
- Reversible where possible.
- Security definer functions for privileged operations.
- RLS policies for row-level security.

### Testing

- Test migrations in safe environment.
- Verify access policies.
- Check data integrity.
- Validate foreign keys.
`;
}
