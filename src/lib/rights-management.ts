/**
 * Copyright Protection, Template Licensing & Creator Rights Management for Digital Invitation Studio.
 *
 * Provides:
 * - Asset rights registry.
 * - Template ownership metadata.
 * - Template license types and permission scopes.
 * - Creator attribution.
 * - Third-party compliance inventory and flags.
 * - Creator submission workflow.
 * - Copyright complaint workflow.
 * - Safe asset restriction and removal planning.
 * - License expiration and renewal tracking.
 * - User-facing license explanations (uz/en/ru).
 * - Audit trail.
 */

// ---------- Asset Rights Registry ----------

export type AssetCategory = 'template' | 'image' | 'video' | 'audio' | 'font' | 'icon' | 'animation' | 'code' | 'external-media';

export type RightsHolderType = 'platform' | 'creator' | 'third-party' | 'user' | 'unknown';

export interface AssetRights {
  id: string;
  name: string;
  category: AssetCategory;
  rightsHolder: string;
  rightsHolderType: RightsHolderType;
  source: string;
  licenseType: string;
  permissionScope: 'personal' | 'commercial' | 'limited' | 'subscription' | 'creator-restricted' | 'custom' | 'unknown';
  attributionRequired: boolean;
  attributionText: string;
  commercialUse: boolean;
  modificationAllowed: boolean;
  redistributionAllowed: boolean;
  expiresAt: string | null;
  verificationStatus: 'verified' | 'unverified' | 'flagged' | 'expired';
  internalNotes: string;
}

export function createAssetRights(input: Partial<AssetRights> & { id: string; name: string; category: AssetCategory }): AssetRights {
  return {
    rightsHolder: 'unknown',
    rightsHolderType: 'unknown',
    source: '',
    licenseType: 'unknown',
    permissionScope: 'unknown',
    attributionRequired: false,
    attributionText: '',
    commercialUse: false,
    modificationAllowed: false,
    redistributionAllowed: false,
    expiresAt: null,
    verificationStatus: 'unverified',
    internalNotes: '',
    ...input,
  };
}

// ---------- Template Ownership ----------

export type TemplateOwnershipType = 'platform-original' | 'commissioned' | 'creator-submitted' | 'licensed-third-party' | 'user-custom';

export interface TemplateOwnership {
  templateId: string;
  ownershipType: TemplateOwnershipType;
  ownerId: string;
  creatorDisplayName: string;
  licenseId: string | null;
  createdAt: string;
  verified: boolean;
}

export function createTemplateOwnership(
  templateId: string,
  ownershipType: TemplateOwnershipType,
  ownerId: string,
  creatorDisplayName: string,
): TemplateOwnership {
  return {
    templateId,
    ownershipType,
    ownerId,
    creatorDisplayName,
    licenseId: null,
    createdAt: new Date().toISOString(),
    verified: false,
  };
}

// ---------- Licenses ----------

export interface LicenseDefinition {
  id: string;
  name: string;
  permissions: {
    personalUse: boolean;
    commercialUse: boolean;
    modification: boolean;
    redistribution: boolean;
  };
  attributionRequired: boolean;
  expiresAt: string | null;
  description: Record<string, string>;
}

export const LICENSE_DEFINITIONS: LicenseDefinition[] = [
  {
    id: 'personal',
    name: 'Personal Use',
    permissions: { personalUse: true, commercialUse: false, modification: true, redistribution: false },
    attributionRequired: false,
    expiresAt: null,
    description: {
      uz: 'Shaxsiy foydalanish uchun. Tijoriy foydalanish taqiqlanadi.',
      en: 'For personal use only. Commercial use is not allowed.',
      ru: 'Только для личного использования. Коммерческое использование запрещено.',
    },
  },
  {
    id: 'commercial',
    name: 'Commercial Use',
    permissions: { personalUse: true, commercialUse: true, modification: true, redistribution: false },
    attributionRequired: false,
    expiresAt: null,
    description: {
      uz: 'Tijoriy foydalanishga ruxsat. Qayta tarqatish taqiqlanadi.',
      en: 'Commercial use allowed. Redistribution is not allowed.',
      ru: 'Коммерческое использование разрешено. Перепродажа запрещена.',
    },
  },
  {
    id: 'limited',
    name: 'Limited Use',
    permissions: { personalUse: true, commercialUse: false, modification: true, redistribution: false },
    attributionRequired: true,
    expiresAt: null,
    description: {
      uz: 'Cheklangan foydalanish. Ishlab chiquvchi nomi ko\'rsatilishi kerak.',
      en: 'Limited use. Creator attribution is required.',
      ru: 'Ограниченное использование. Требуется указание автора.',
    },
  },
  {
    id: 'subscription',
    name: 'Subscription Access',
    permissions: { personalUse: true, commercialUse: true, modification: true, redistribution: false },
    attributionRequired: false,
    expiresAt: null,
    description: {
      uz: 'Obuna davomida foydalanish mumkin. Obuna tugagach, foydalanish to\'xtaydi.',
      en: 'Available during an active subscription. Access ends when the subscription ends.',
      ru: 'Доступно при активной подписке. Доступ заканчивается с подпиской.',
    },
  },
  {
    id: 'creator-restricted',
    name: 'Creator-Restricted',
    permissions: { personalUse: true, commercialUse: false, modification: false, redistribution: false },
    attributionRequired: true,
    expiresAt: null,
    description: {
      uz: 'Ijodkor ruxsat bergan darajada foydalanish. O\'zgartirish cheklangan.',
      en: 'Use only as permitted by the creator. Modification is limited.',
      ru: 'Использование только с разрешения автора. Изменение ограничено.',
    },
  },
  {
    id: 'custom',
    name: 'Custom License',
    permissions: { personalUse: false, commercialUse: false, modification: false, redistribution: false },
    attributionRequired: true,
    expiresAt: null,
    description: {
      uz: 'Maxsus litsenziya shartlari. Administrator bilan tasdiqlang.',
      en: 'Custom terms. Confirm with an administrator.',
      ru: 'Особые условия. Согласуйте с администратором.',
    },
  },
];

export function getLicenseById(id: string): LicenseDefinition | undefined {
  return LICENSE_DEFINITIONS.find((l) => l.id === id);
}

/** Validate that a license is usable for a use case. */
export function checkLicensePermission(
  license: LicenseDefinition,
  use: { commercial?: boolean; modify?: boolean; redistribute?: boolean },
  now: Date = new Date(),
): { allowed: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (use.commercial && !license.permissions.commercialUse) reasons.push('Commercial use not allowed');
  if (use.modify && !license.permissions.modification) reasons.push('Modification not allowed');
  if (use.redistribute && !license.permissions.redistribution) reasons.push('Redistribution not allowed');
  if (license.expiresAt && new Date(license.expiresAt) < now) reasons.push('License expired');
  return { allowed: reasons.length === 0, reasons };
}

// ---------- Attribution ----------

export interface AttributionConfig {
  showCreatorName: boolean;
  showAttributionText: boolean;
  showSourceLink: boolean;
  placement: 'footer' | 'credits' | 'none';
}

export function buildAttribution(ownership: TemplateOwnership, license: LicenseDefinition): AttributionConfig {
  // Required attribution is never hidden
  if (license.attributionRequired) {
    const hasCreator = Boolean(ownership.creatorDisplayName.trim());
    return { showCreatorName: hasCreator, showAttributionText: true, showSourceLink: true, placement: 'footer' };
  }
  return { showCreatorName: false, showAttributionText: false, showSourceLink: false, placement: 'none' };
}

// ---------- Third-Party Compliance Flags ----------

export type ComplianceFlag = 'unknown_ownership' | 'missing_license' | 'unclear_commercial' | 'expired' | 'conflicting_terms' | 'unverified';

export function auditAssetCompliance(asset: AssetRights, now: Date = new Date()): ComplianceFlag[] {
  const flags: ComplianceFlag[] = [];
  if (asset.rightsHolderType === 'unknown') flags.push('unknown_ownership');
  if (asset.licenseType === 'unknown') flags.push('missing_license');
  if (asset.permissionScope === 'unknown') flags.push('unclear_commercial');
  if (asset.expiresAt && new Date(asset.expiresAt) < now) flags.push('expired');
  if (asset.verificationStatus === 'unverified') flags.push('unverified');
  return flags;
}

// ---------- Creator Submission Workflow ----------

export type SubmissionStatus = 'pending_review' | 'approved' | 'rejected' | 'changes_requested';

export interface CreatorSubmission {
  id: string;
  creatorId: string;
  templateId: string;
  creatorDisplayName: string;
  originalityDeclaration: boolean;
  assetSources: string;
  licenseId: string;
  attributionRequired: boolean;
  supportingDocs: string[];
  status: SubmissionStatus;
  reviewNote: string;
  submittedAt: string;
  reviewedAt: string | null;
}

export function createCreatorSubmission(input: {
  creatorId: string;
  templateId: string;
  creatorDisplayName: string;
  originalityDeclaration: boolean;
  assetSources: string;
  licenseId: string;
  attributionRequired: boolean;
}): CreatorSubmission {
  return {
    ...input,
    id: `SUB-${Date.now().toString(36).toUpperCase()}`,
    supportingDocs: [],
    status: 'pending_review',
    reviewNote: '',
    submittedAt: new Date().toISOString(),
    reviewedAt: null,
  };
}

export function validateCreatorSubmission(sub: CreatorSubmission): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!sub.creatorDisplayName) errors.push('Creator display name is required');
  if (!sub.originalityDeclaration) errors.push('Originality declaration is required');
  if (!sub.assetSources) errors.push('Asset source information is required');
  if (!sub.licenseId || !getLicenseById(sub.licenseId)) errors.push('A valid license selection is required');
  return { valid: errors.length === 0, errors };
}

/** Only approved submissions may be published. */
export function canPublishSubmission(sub: CreatorSubmission): boolean {
  return sub.status === 'approved';
}

export function reviewSubmission(
  sub: CreatorSubmission,
  decision: 'approved' | 'rejected' | 'changes_requested',
  note: string,
  isAdmin: boolean,
): CreatorSubmission {
  if (!isAdmin) throw new Error('Only administrators can review submissions');
  return { ...sub, status: decision, reviewNote: note, reviewedAt: new Date().toISOString() };
}

// ---------- Copyright Complaints ----------

export type ComplaintStatus = 'received' | 'under_review' | 'more_info_required' | 'action_required' | 'resolved' | 'rejected';

export const COMPLAINT_STATUS_LABELS: Record<ComplaintStatus, Record<string, string>> = {
  received: { uz: 'Qabul qilindi', en: 'Received', ru: 'Получено' },
  under_review: { uz: "Ko'rib chiqilmoqda", en: 'Under review', ru: 'На рассмотрении' },
  more_info_required: { uz: "Qo'shimcha ma'lumot kerak", en: 'More info required', ru: 'Нужна информация' },
  action_required: { uz: 'Chora kerak', en: 'Action required', ru: 'Требуется действие' },
  resolved: { uz: 'Hal qilindi', en: 'Resolved', ru: 'Решено' },
  rejected: { uz: 'Rad etildi', en: 'Rejected', ru: 'Отклонено' },
};

export interface CopyrightComplaint {
  id: string;
  assetId: string;
  category: string;
  explanation: string;
  evidence: string[];
  reporterContact: string;
  status: ComplaintStatus;
  decision: string;
  resolutionHistory: { status: ComplaintStatus; note: string; timestamp: string }[];
  createdAt: string;
}

export function createCopyrightComplaint(input: {
  assetId: string;
  category: string;
  explanation: string;
  reporterContact: string;
  evidence?: string[];
}): CopyrightComplaint {
  const now = new Date().toISOString();
  return {
    id: `CPR-${Date.now().toString(36).toUpperCase()}`,
    assetId: input.assetId,
    category: input.category,
    explanation: input.explanation,
    evidence: input.evidence || [],
    reporterContact: input.reporterContact,
    status: 'received',
    decision: '',
    resolutionHistory: [{ status: 'received', note: 'Complaint received', timestamp: now }],
    createdAt: now,
  };
}

export function updateComplaintStatus(
  complaint: CopyrightComplaint,
  status: ComplaintStatus,
  note: string,
  isAdmin: boolean,
): CopyrightComplaint {
  if (!isAdmin) throw new Error('Only administrators can update complaints');
  return {
    ...complaint,
    status,
    decision: status === 'resolved' || status === 'rejected' ? note : complaint.decision,
    resolutionHistory: [...complaint.resolutionHistory, { status, note, timestamp: new Date().toISOString() }],
  };
}

/** A disputed asset is never auto-removed from an unverified report. */
export function requiresReviewBeforeRemoval(complaint: CopyrightComplaint): boolean {
  return complaint.status !== 'action_required' && complaint.status !== 'resolved';
}

// ---------- Restriction & Removal ----------

export interface RestrictionPlan {
  assetId: string;
  affectedTemplates: string[];
  affectedInvitations: string[];
  alternativeAssets: string[];
  reason: string;
  safeToRemove: boolean;
  requiresReplacement: boolean;
}

export function planAssetRestriction(
  assetId: string,
  affectedTemplates: string[],
  affectedInvitations: string[],
  alternativeAssets: string[],
  reason: string,
): RestrictionPlan {
  // Do not silently break published invitations
  const requiresReplacement = affectedInvitations.length > 0;
  return {
    assetId,
    affectedTemplates,
    affectedInvitations,
    alternativeAssets,
    reason,
    safeToRemove: affectedInvitations.length === 0 && affectedTemplates.length === 0,
    requiresReplacement,
  };
}

// ---------- Expiration & Renewal ----------

export function getLicenseExpiryState(
  license: LicenseDefinition,
  now: Date = new Date(),
  warningDays: number = 30,
): { state: 'none' | 'active' | 'expiring_soon' | 'expired'; daysLeft: number | null } {
  if (!license.expiresAt) return { state: 'none', daysLeft: null };
  const diffMs = new Date(license.expiresAt).getTime() - now.getTime();
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  if (days < 0) return { state: 'expired', daysLeft: 0 };
  if (days <= warningDays) return { state: 'expiring_soon', daysLeft: days };
  return { state: 'active', daysLeft: days };
}

// ---------- User-Facing License Info ----------

export function getUserLicenseSummary(license: LicenseDefinition, language: string): string {
  return license.description[language] || license.description.en || license.name;
}

// ---------- Audit ----------

export type RightsAuditAction = 'license_updated' | 'asset_flagged' | 'asset_disabled' | 'submission_reviewed' | 'complaint_updated' | 'ownership_updated';

export interface RightsAuditEntry {
  id: string;
  actorId: string;
  action: RightsAuditAction;
  resourceId: string;
  metadata: Record<string, unknown>;
  timestamp: string;
}

export function createRightsAuditEntry(actorId: string, action: RightsAuditAction, resourceId: string, metadata: Record<string, unknown>): RightsAuditEntry {
  return { id: `RA-${Date.now()}`, actorId, action, resourceId, metadata, timestamp: new Date().toISOString() };
}

// ---------- Documentation ----------

export function getRightsManagementDocumentation(): string {
  return `
# Copyright Protection, Template Licensing & Creator Rights Management

## Asset Rights Registry

Rights records include holder, source, license, permission scope, attribution, expiry, verification status.

## License Types

Personal, Commercial, Limited, Subscription, Creator-Restricted, Custom.

## Creator Submission

Submitted -> pending_review -> approved/rejected/changes_requested. Only approved can publish.

## Copyright Complaints

Received -> Under review -> More info required -> Action required -> Resolved / Rejected.
Disputed content is never auto-removed from an unverified report.

## Asset Restriction

Plan lists affected templates and invitations. Replacement is required before removal if invitations reference the asset.

## Expiration

State: none, active, expiring_soon (30-day warning), expired.

This system is technical rights management. It is not legal advice.
`;
}
