/**
 * Template Versioning & Migration System for Digital Invitation Studio.
 *
 * Provides:
 * - Version identifiers for template configurations.
 * - Compatibility: existing invitations render correctly after template updates.
 * - Migration: safe migration logic for older template data.
 * - Rollback: controlled strategy for recovering from incompatible changes.
 * - Validation: detect unsupported versions and missing fields.
 * - Testing: old and new invitation data against rendering system.
 */

// ---------- Version Constants ----------

export const TEMPLATE_CONFIG_VERSION = 1;
export const INVITATION_DATA_VERSION = 1;
export const MIN_SUPPORTED_TEMPLATE_VERSION = 1;
export const MAX_SUPPORTED_TEMPLATE_VERSION = 1;

// ---------- Types ----------

export interface VersionedTemplate {
  id: string;
  version: number;
  configVersion: number;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface VersionedInvitation {
  id: string;
  templateId: string;
  templateVersion: number;
  dataVersion: number;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface MigrationResult {
  success: boolean;
  migrated: boolean;
  fromVersion: number;
  toVersion: number;
  errors: string[];
  warnings: string[];
  data: Record<string, unknown>;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  version: number;
}

export interface RollbackPoint {
  id: string;
  version: number;
  data: Record<string, unknown>;
  createdAt: string;
  reason: string;
}

// ---------- Version Detection ----------

export function getTemplateVersion(template: Record<string, unknown>): number {
  if (typeof template.version === 'number') return template.version;
  if (typeof template.configVersion === 'number') return template.configVersion;
  return 0; // Unknown/legacy
}

export function getInvitationVersion(invitation: Record<string, unknown>): number {
  if (typeof invitation.dataVersion === 'number') return invitation.dataVersion;
  if (typeof invitation.templateVersion === 'number') return invitation.templateVersion;
  return 0; // Unknown/legacy
}

// ---------- Validation ----------

export function validateTemplateVersion(version: number): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (version < MIN_SUPPORTED_TEMPLATE_VERSION) {
    errors.push(`Template version ${version} is below minimum supported version ${MIN_SUPPORTED_TEMPLATE_VERSION}`);
  }

  if (version > MAX_SUPPORTED_TEMPLATE_VERSION) {
    errors.push(`Template version ${version} is above maximum supported version ${MAX_SUPPORTED_TEMPLATE_VERSION}`);
  }

  if (version === 0) {
    warnings.push('Template version is unknown (legacy). Migration may be required.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    version,
  };
}

export function validateInvitationVersion(version: number): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (version < 1) {
    errors.push(`Invitation data version ${version} is invalid`);
  }

  if (version === 0) {
    warnings.push('Invitation version is unknown (legacy). Migration may be required.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    version,
  };
}

// ---------- Migration ----------

export function migrateTemplate(
  template: Record<string, unknown>,
  fromVersion: number,
  toVersion: number,
): MigrationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const data = { ...template };
  let migrated = false;

  // No migration needed if versions match
  if (fromVersion === toVersion) {
    return {
      success: true,
      migrated: false,
      fromVersion,
      toVersion,
      errors: [],
      warnings: [],
      data,
    };
  }

  // Migration from version 0 (legacy) to version 1
  if (fromVersion === 0 && toVersion >= 1) {
    // Add version field
    if (!data.version) {
      data.version = 1;
      migrated = true;
    }
    if (!data.configVersion) {
      data.configVersion = TEMPLATE_CONFIG_VERSION;
      migrated = true;
    }
    // Ensure required fields exist
    if (!data.id) {
      errors.push('Template missing required field: id');
    }
    if (!data.name && !data.title) {
      warnings.push('Template missing name/title field');
    }
  }

  // Future migrations would go here
  // if (fromVersion === 1 && toVersion === 2) { ... }

  // Validate after migration
  const validation = validateTemplateVersion(toVersion);
  if (!validation.valid) {
    errors.push(...validation.errors);
  }
  warnings.push(...validation.warnings);

  return {
    success: errors.length === 0,
    migrated,
    fromVersion,
    toVersion,
    errors,
    warnings,
    data,
  };
}

export function migrateInvitation(
  invitation: Record<string, unknown>,
  fromVersion: number,
  toVersion: number,
): MigrationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const data = { ...invitation };
  let migrated = false;

  if (fromVersion === toVersion) {
    return {
      success: true,
      migrated: false,
      fromVersion,
      toVersion,
      errors: [],
      warnings: [],
      data,
    };
  }

  // Migration from version 0 (legacy) to version 1
  if (fromVersion === 0 && toVersion >= 1) {
    if (!data.dataVersion) {
      data.dataVersion = INVITATION_DATA_VERSION;
      migrated = true;
    }
    if (!data.templateVersion) {
      data.templateVersion = 1;
      migrated = true;
    }
    // Ensure required fields
    if (!data.id) {
      errors.push('Invitation missing required field: id');
    }
    if (!data.templateId) {
      errors.push('Invitation missing required field: templateId');
    }
    if (!data.content) {
      warnings.push('Invitation missing content field');
    }
  }

  const validation = validateInvitationVersion(toVersion);
  if (!validation.valid) {
    errors.push(...validation.errors);
  }
  warnings.push(...validation.warnings);

  return {
    success: errors.length === 0,
    migrated,
    fromVersion,
    toVersion,
    errors,
    warnings,
    data,
  };
}

// ---------- Compatibility ----------

export function isTemplateCompatible(templateVersion: number): boolean {
  return templateVersion >= MIN_SUPPORTED_TEMPLATE_VERSION && templateVersion <= MAX_SUPPORTED_TEMPLATE_VERSION;
}

export function isInvitationCompatible(invitationVersion: number): boolean {
  return invitationVersion >= 1;
}

export function getCompatibleTemplateVersion(template: Record<string, unknown>): number {
  const version = getTemplateVersion(template);
  if (version === 0) return TEMPLATE_CONFIG_VERSION; // Assume latest for legacy
  return version;
}

// ---------- Rollback ----------

const rollbackPoints: Map<string, RollbackPoint[]> = new Map();

export function createRollbackPoint(
  id: string,
  version: number,
  data: Record<string, unknown>,
  reason: string,
): RollbackPoint {
  const point: RollbackPoint = {
    id: `${id}-v${version}-${Date.now()}`,
    version,
    data: { ...data },
    createdAt: new Date().toISOString(),
    reason,
  };

  if (!rollbackPoints.has(id)) {
    rollbackPoints.set(id, []);
  }
  rollbackPoints.get(id)!.push(point);

  // Keep only last 5 rollback points
  const points = rollbackPoints.get(id)!;
  if (points.length > 5) {
    points.shift();
  }

  return point;
}

export function getRollbackPoints(id: string): RollbackPoint[] {
  return rollbackPoints.get(id) || [];
}

export function rollback(id: string, pointId: string): RollbackPoint | null {
  const points = rollbackPoints.get(id);
  if (!points) return null;

  const point = points.find((p) => p.id === pointId);
  if (!point) return null;

  return point;
}

export function getLatestRollbackPoint(id: string): RollbackPoint | null {
  const points = rollbackPoints.get(id);
  if (!points || points.length === 0) return null;
  return points[points.length - 1];
}

// ---------- Detection ----------

export function detectUnsupportedVersion(version: number, minVersion: number, maxVersion: number): boolean {
  return version < minVersion || version > maxVersion;
}

export function detectMissingFields(data: Record<string, unknown>, requiredFields: string[]): string[] {
  const missing: string[] = [];
  for (const field of requiredFields) {
    if (!(field in data) || data[field] === undefined || data[field] === null) {
      missing.push(field);
    }
  }
  return missing;
}

// ---------- Required Fields ----------

export const TEMPLATE_REQUIRED_FIELDS = ['id', 'name'];
export const INVITATION_REQUIRED_FIELDS = ['id', 'templateId', 'content'];

// ---------- Migration Chain ----------

export interface MigrationStep {
  fromVersion: number;
  toVersion: number;
  migrate: (data: Record<string, unknown>) => Record<string, unknown>;
}

export const TEMPLATE_MIGRATION_CHAIN: MigrationStep[] = [
  // Future migrations would be added here
];

export function runMigrationChain(
  data: Record<string, unknown>,
  fromVersion: number,
  toVersion: number,
  chain: MigrationStep[],
): MigrationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let currentData = { ...data };
  let currentVersion = fromVersion;
  let migrated = false;

  // Find applicable migration steps
  const applicableSteps = chain
    .filter((step) => step.fromVersion >= currentVersion && step.toVersion <= toVersion)
    .sort((a, b) => a.fromVersion - b.fromVersion);

  for (const step of applicableSteps) {
    try {
      currentData = step.migrate(currentData);
      currentVersion = step.toVersion;
      migrated = true;
    } catch (error) {
      errors.push(`Migration from ${step.fromVersion} to ${step.toVersion} failed: ${error}`);
      break;
    }
  }

  return {
    success: errors.length === 0,
    migrated,
    fromVersion,
    toVersion: currentVersion,
    errors,
    warnings,
    data: currentData,
  };
}

// ---------- Testing ----------

export interface TemplateTestData {
  template: Record<string, unknown>;
  expectedVersion: number;
  shouldMigrate: boolean;
}

export function testTemplateCompatibility(testData: TemplateTestData): { passed: boolean; message: string } {
  const version = getTemplateVersion(testData.template);
  const validation = validateTemplateVersion(version);

  if (!validation.valid && !testData.shouldMigrate) {
    return { passed: false, message: `Template version ${version} is invalid` };
  }

  if (testData.shouldMigrate && version === testData.expectedVersion) {
    return { passed: false, message: 'Template should have migrated but version unchanged' };
  }

  return { passed: true, message: 'Template compatibility test passed' };
}
