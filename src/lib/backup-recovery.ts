/**
 * Enterprise Backup, Disaster Recovery & Data Restoration System for Digital Invitation Studio.
 *
 * Provides:
 * - Data classification.
 * - Backup strategy and scheduling.
 * - Database recovery plan.
 * - Media storage recovery.
 * - Restore workflow.
 * - Backup integrity verification.
 * - Failure and recovery scenarios.
 * - Security rules for backups.
 * - Operational monitoring definitions.
 * - Audit log for backup operations.
 */

// ---------- Data Classification ----------

export type DataClass = 'critical' | 'media' | 'configuration' | 'rebuildable';

export interface DataClassEntry {
  id: string;
  name: string;
  dataClass: DataClass;
  source: string;
  rebuildable: boolean;
  containsPersonalData: boolean;
  description: string;
}

export const DATA_CLASSIFICATION: DataClassEntry[] = [
  { id: 'user_accounts', name: 'User accounts', dataClass: 'critical', source: 'auth.users', rebuildable: false, containsPersonalData: true, description: 'User accounts and ownership relationships' },
  { id: 'invitations', name: 'Invitations', dataClass: 'critical', source: 'invitations', rebuildable: false, containsPersonalData: true, description: 'Invitation records and content' },
  { id: 'event_details', name: 'Event details', dataClass: 'critical', source: 'invitations', rebuildable: false, containsPersonalData: true, description: 'Event dates, venues, schedules' },
  { id: 'rsvp', name: 'RSVP responses', dataClass: 'critical', source: 'rsvp_responses', rebuildable: false, containsPersonalData: true, description: 'Guest RSVP responses' },
  { id: 'payments', name: 'Payment records', dataClass: 'critical', source: 'payments', rebuildable: false, containsPersonalData: true, description: 'Payment records if implemented' },
  { id: 'template_config', name: 'Template configuration', dataClass: 'critical', source: 'templates', rebuildable: false, containsPersonalData: false, description: 'Template configuration' },
  { id: 'uploaded_images', name: 'Uploaded images', dataClass: 'media', source: 'storage', rebuildable: false, containsPersonalData: true, description: 'User-uploaded invitation images' },
  { id: 'uploaded_videos', name: 'Uploaded videos', dataClass: 'media', source: 'storage', rebuildable: false, containsPersonalData: true, description: 'User-uploaded invitation videos' },
  { id: 'uploaded_audio', name: 'Uploaded audio', dataClass: 'media', source: 'storage', rebuildable: false, containsPersonalData: true, description: 'User-uploaded audio files' },
  { id: 'custom_assets', name: 'Custom template assets', dataClass: 'media', source: 'storage', rebuildable: false, containsPersonalData: false, description: 'Custom fonts and user-managed assets' },
  { id: 'db_schema', name: 'Database schema', dataClass: 'configuration', source: 'migrations', rebuildable: false, containsPersonalData: false, description: 'Database schema and migrations' },
  { id: 'storage_policies', name: 'Storage policies', dataClass: 'configuration', source: 'storage', rebuildable: false, containsPersonalData: false, description: 'Storage policies' },
  { id: 'rls_policies', name: 'RLS policies', dataClass: 'configuration', source: 'database', rebuildable: false, containsPersonalData: false, description: 'Row Level Security policies' },
  { id: 'app_config', name: 'Application configuration', dataClass: 'configuration', source: 'env', rebuildable: false, containsPersonalData: false, description: 'Application configuration and environment' },
  { id: 'thumbnails', name: 'Generated thumbnails', dataClass: 'rebuildable', source: 'derived', rebuildable: true, containsPersonalData: false, description: 'Generated thumbnails' },
  { id: 'temp_previews', name: 'Temporary previews', dataClass: 'rebuildable', source: 'derived', rebuildable: true, containsPersonalData: false, description: 'Temporary preview files' },
  { id: 'cache', name: 'Cache files', dataClass: 'rebuildable', source: 'derived', rebuildable: true, containsPersonalData: false, description: 'Cache and derived media' },
];

export function getDataClassEntries(cls: DataClass): DataClassEntry[] {
  return DATA_CLASSIFICATION.filter((e) => e.dataClass === cls);
}

// ---------- Backup Strategy ----------

export type BackupType = 'database' | 'storage' | 'configuration' | 'schema' | 'full';
export type BackupFrequency = 'hourly' | 'daily' | 'weekly' | 'monthly' | 'manual';

export interface BackupStrategy {
  id: string;
  backupType: BackupType;
  frequency: BackupFrequency;
  retentionDays: number;
  destination: string;
  encrypted: boolean;
  notes: string;
}

export const DEFAULT_BACKUP_STRATEGY: BackupStrategy[] = [
  { id: 'db-daily', backupType: 'database', frequency: 'daily', retentionDays: 30, destination: 'provider-native', encrypted: true, notes: 'Database snapshots' },
  { id: 'storage-weekly', backupType: 'storage', frequency: 'weekly', retentionDays: 90, destination: 'provider-native', encrypted: true, notes: 'Uploaded media assets' },
  { id: 'config-on-change', backupType: 'configuration', frequency: 'manual', retentionDays: 365, destination: 'version-control', encrypted: false, notes: 'Configuration and migrations in git' },
  { id: 'pre-deploy', backupType: 'full', frequency: 'manual', retentionDays: 30, destination: 'provider-native', encrypted: true, notes: 'Before each deployment' },
];

export interface BackupRecord {
  id: string;
  backupType: BackupType;
  createdAt: string;
  sizeBytes: number;
  status: 'completed' | 'failed' | 'in-progress' | 'verified';
  checksum: string;
  verificationResult: 'passed' | 'failed' | 'not-tested';
  retentionUntil: string;
  environment: string;
}

export function createBackupRecord(
  backupType: BackupType,
  sizeBytes: number,
  checksum: string,
  environment: string,
): BackupRecord {
  const now = new Date();
  const retention = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return {
    id: `backup-${Date.now()}`,
    backupType,
    createdAt: now.toISOString(),
    sizeBytes,
    status: 'completed',
    checksum,
    verificationResult: 'not-tested',
    retentionUntil: retention.toISOString(),
    environment,
  };
}

// ---------- Backup Integrity Verification ----------

export interface BackupVerification {
  backupId: string;
  checksumValid: boolean;
  schemaCompatible: boolean;
  storageObjectsPresent: boolean;
  databaseConsistent: boolean;
  restorable: boolean;
  verifiedAt: string;
  issues: string[];
}

export function verifyBackup(
  backup: BackupRecord,
  checksumValid: boolean,
  schemaCompatible: boolean,
  storageObjectsPresent: boolean,
  databaseConsistent: boolean,
): BackupVerification {
  const issues: string[] = [];
  if (!checksumValid) issues.push('Checksum mismatch');
  if (!schemaCompatible) issues.push('Schema incompatibility');
  if (!storageObjectsPresent) issues.push('Storage objects missing');
  if (!databaseConsistent) issues.push('Database consistency check failed');

  return {
    backupId: backup.id,
    checksumValid,
    schemaCompatible,
    storageObjectsPresent,
    databaseConsistent,
    restorable: issues.length === 0,
    verifiedAt: new Date().toISOString(),
    issues,
  };
}

// ---------- Restore Workflow ----------

export type RestoreStep =
  | 'verify_backup'
  | 'verify_integrity'
  | 'identify_environment'
  | 'confirm_target'
  | 'preserve_current'
  | 'restore_data'
  | 'reconcile_references'
  | 'verify_auth'
  | 'verify_public_invitations'
  | 'verify_rsvp'
  | 'post_restore_checks';

export interface RestoreWorkflow {
  id: string;
  backupId: string;
  targetEnvironment: string;
  steps: { step: RestoreStep; completed: boolean; timestamp: string | null }[];
  isComplete: boolean;
  isSafe: boolean;
}

export function createRestoreWorkflow(backupId: string, targetEnvironment: string): RestoreWorkflow {
  const stepOrder: RestoreStep[] = [
    'verify_backup',
    'verify_integrity',
    'identify_environment',
    'confirm_target',
    'preserve_current',
    'restore_data',
    'reconcile_references',
    'verify_auth',
    'verify_public_invitations',
    'verify_rsvp',
    'post_restore_checks',
  ];
  return {
    id: `restore-${Date.now()}`,
    backupId,
    targetEnvironment,
    steps: stepOrder.map((step) => ({ step, completed: false, timestamp: null })),
    isComplete: false,
    isSafe: targetEnvironment !== 'production',
  };
}

export function completeRestoreStep(workflow: RestoreWorkflow, step: RestoreStep): RestoreWorkflow {
  return {
    ...workflow,
    steps: workflow.steps.map((s) =>
      s.step === step ? { ...s, completed: true, timestamp: new Date().toISOString() } : s,
    ),
    isComplete: workflow.steps.every((s) => s.step === step || s.completed),
  };
}

// ---------- Recovery Scenarios ----------

export type RecoveryScenario =
  | 'accidental_deletion'
  | 'database_corruption'
  | 'failed_deployment'
  | 'storage_outage'
  | 'missing_media'
  | 'bad_migration'
  | 'compromised_credentials'
  | 'broken_config'
  | 'partial_restore'
  | 'provider_outage';

export interface ScenarioRunbook {
  scenario: RecoveryScenario;
  detection: string;
  impact: string;
  procedure: string[];
  verification: string[];
  limitations: string;
}

export const RECOVERY_RUNBOOKS: ScenarioRunbook[] = [
  {
    scenario: 'accidental_deletion',
    detection: 'Missing invitation or asset in workspace',
    impact: 'Specific invitation or media file unavailable',
    procedure: ['Identify deletion time', 'Restore from latest database backup', 'Restore media from storage backup', 'Verify references'],
    verification: ['Invitation renders', 'RSVP works', 'Ownership intact'],
    limitations: 'Data after last backup is lost',
  },
  {
    scenario: 'database_corruption',
    detection: 'Database errors or inconsistent queries',
    impact: 'Multiple invitations affected',
    procedure: ['Carry out failover if available', 'Restore from latest verified backup', 'Reconcile references', 'Verify schema'],
    verification: ['All tables accessible', 'Invitations render', 'Auth works'],
    limitations: 'Depends on provider backup availability',
  },
  {
    scenario: 'failed_deployment',
    detection: 'Build or runtime errors after deploy',
    impact: 'Application unavailable',
    procedure: ['Revert to previous deployment', 'Verify environment', 'Run smoke tests'],
    verification: ['App loads', 'Public invitations render', 'Editor works'],
    limitations: 'Database migrations may need rollback',
  },
  {
    scenario: 'storage_outage',
    detection: 'Media requests failing',
    impact: 'Uploaded media unavailable',
    procedure: ['Confirm provider status', 'Use cached/optimized derivatives', 'Show fallback posters', 'Notify admin'],
    verification: ['Fallbacks show', 'No broken layout'],
    limitations: 'Depends on provider recovery',
  },
  {
    scenario: 'missing_media',
    detection: 'Broken media URL or 404',
    impact: 'Specific media unavailable',
    procedure: ['Restore from storage backup', 'Reconcile references', 'Update asset record'],
    verification: ['Media loads', 'References consistent'],
    limitations: 'Only recoverable if backed up',
  },
  {
    scenario: 'bad_migration',
    detection: 'Schema errors after migration',
    impact: 'Database writes fail',
    procedure: ['Pause writes', 'Restore pre-deploy backup', 'Fix migration', 'Reapply safely'],
    verification: ['Schema matches', 'Writes succeed'],
    limitations: 'Data written after migration may need manual recovery',
  },
  {
    scenario: 'compromised_credentials',
    detection: 'Security alert or anomalous access',
    impact: 'Unauthorized access risk',
    procedure: ['Rotate all secrets', 'Revoke sessions', 'Audit access logs', 'Restore from clean backup if needed'],
    verification: ['Old keys rejected', 'Audit clean'],
    limitations: 'Requires provider access',
  },
  {
    scenario: 'broken_config',
    detection: 'App misbehaves after config change',
    impact: 'Feature or app broken',
    procedure: ['Restore previous config from git', 'Redeploy', 'Verify'],
    verification: ['App works', 'Secrets valid'],
    limitations: 'Manual verification required',
  },
  {
    scenario: 'partial_restore',
    detection: 'Incomplete restore job',
    impact: 'Some data missing',
    procedure: ['Resume or repeat restore', 'Verify all steps', 'Reconcile references'],
    verification: ['All steps complete', 'Data consistent'],
    limitations: 'May require re-run',
  },
  {
    scenario: 'provider_outage',
    detection: 'Provider status page or API errors',
    impact: 'Database or storage unavailable',
    procedure: ['Monitor provider status', 'Communicate to users', 'Restore when provider is back'],
    verification: ['Services resume', 'Data intact'],
    limitations: 'Limited control over provider',
  },
];

// ---------- Security ----------

export interface BackupSecurityPolicy {
  encryptBackups: boolean;
  restrictAccessToAdmins: boolean;
  noPublicUrls: boolean;
  protectRestoreEndpoints: boolean;
  noCredentialLogging: boolean;
}

export const BACKUP_SECURITY_POLICY: BackupSecurityPolicy = {
  encryptBackups: true,
  restrictAccessToAdmins: true,
  noPublicUrls: true,
  protectRestoreEndpoints: true,
  noCredentialLogging: true,
};

export function validateBackupSecurity(policy: BackupSecurityPolicy): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (!policy.encryptBackups) issues.push('Backups not encrypted');
  if (!policy.restrictAccessToAdmins) issues.push('Backup access not restricted');
  if (!policy.noPublicUrls) issues.push('Backup URLs may be public');
  if (!policy.protectRestoreEndpoints) issues.push('Restore endpoints not protected');
  if (!policy.noCredentialLogging) issues.push('Credentials may be logged');
  return { valid: issues.length === 0, issues };
}

// ---------- Audit Log ----------

export type BackupAuditAction = 'backup_created' | 'backup_verified' | 'backup_failed' | 'restore_started' | 'restore_completed' | 'restore_failed';

export interface BackupAuditEntry {
  id: string;
  actorId: string;
  action: BackupAuditAction;
  backupId: string;
  environment: string;
  timestamp: string;
}

export function createBackupAuditEntry(
  actorId: string,
  action: BackupAuditAction,
  backupId: string,
  environment: string,
): BackupAuditEntry {
  return {
    id: `audit-${Date.now()}`,
    actorId,
    action,
    backupId,
    environment,
    timestamp: new Date().toISOString(),
  };
}

// ---------- Monitoring ----------

export interface BackupAlert {
  type: 'failed_backup' | 'missing_schedule' | 'integrity_failure' | 'storage_quota' | 'restore_failure';
  message: string;
  severity: 'critical' | 'warning';
  dedupKey: string;
}

export function createBackupAlert(
  type: BackupAlert['type'],
  message: string,
): BackupAlert {
  const severityMap: Record<BackupAlert['type'], BackupAlert['severity']> = {
    failed_backup: 'critical',
    missing_schedule: 'warning',
    integrity_failure: 'critical',
    storage_quota: 'warning',
    restore_failure: 'critical',
  };
  return {
    type,
    message,
    severity: severityMap[type],
    dedupKey: `${type}:${message}`,
  };
}

// ---------- Documentation ----------

export function getBackupRecoveryDocumentation(): string {
  return `
# Enterprise Backup, Disaster Recovery & Data Restoration System

## Data Classification

- Critical: user accounts, invitations, event details, RSVP, payments, template config.
- Media: uploaded images, videos, audio, custom assets.
- Configuration: DB schema, storage policies, RLS policies, app config.
- Rebuildable: thumbnails, temp previews, cache.

## Backup Strategy

- Database: daily, 30-day retention, provider-native, encrypted.
- Storage: weekly, 90-day retention, provider-native, encrypted.
- Configuration: manual, 365-day, version control.
- Full: manual, pre-deploy, 30-day, provider-native, encrypted.

## Restore Workflow

1. Verify backup.
2. Verify integrity.
3. Identify environment.
4. Confirm target.
5. Preserve current state.
6. Restore data.
7. Reconcile references.
8. Verify auth.
9. Verify public invitations.
10. Verify RSVP.
11. Post-restore checks.

Never silently overwrite production data.

## Integrity Verification

- Checksum, schema compatibility, storage objects, DB consistency.
- Record actual results.
- Never mark untested backup as restorable.

## Recovery Scenarios

- Accidental deletion, DB corruption, failed deployment, storage outage.
- Missing media, bad migration, compromised credentials, broken config.
- Partial restore, provider outage.
- Each with detection, impact, procedure, verification, limitations.

## Security

- Encrypt backups.
- Restrict to admins.
- No public URLs.
- Protect restore endpoints.
- No credential logging.

## Monitoring

- Failed backup, missing schedule, integrity failure, storage quota, restore failure.
- Deduplicated alerts.

## Important Notes

- Do not fake backup results.
- Do not test destructive restore on production.
- Document real implementation only.
`;
}
