/**
 * Multi-Tenant White-Label & Brand Customization System for Digital Invitation Studio.
 *
 * Provides:
 * - Multi-tenant foundation.
 * - Tenant membership and roles.
 * - Brand identity manager.
 * - White-label public experience.
 * - Tenant-aware template management.
 * - Tenant dashboard.
 * - Domain and URL management.
 * - Tenant-specific settings.
 * - Tenant data isolation.
 * - Tenant media storage.
 * - Feature configuration.
 * - Tenant onboarding.
 * - Platform administration.
 * - Audit logging.
 * - Migration and backward compatibility.
 */

// ---------- Tenant Foundation ----------

export type TenantStatus = 'active' | 'inactive' | 'suspended';

export interface Tenant {
  id: string;
  displayName: string;
  brandName: string;
  logo: string;
  secondaryLogo: string;
  description: string;
  brandColors: BrandColors;
  typography: BrandTypography;
  contactInfo: ContactInfo;
  socialLinks: Record<string, string>;
  domainConfig: DomainConfig;
  status: TenantStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BrandColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  neutral: string[];
}

export interface BrandTypography {
  headingFont: string;
  bodyFont: string;
  accentFont: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  website: string;
}

export interface DomainConfig {
  subdomain: string;
  customDomain: string | null;
  verified: boolean;
  status: 'pending' | 'verified' | 'failed';
}

export function createTenant(displayName: string, brandName: string): Tenant {
  return {
    id: `tenant-${Date.now()}`,
    displayName,
    brandName,
    logo: '',
    secondaryLogo: '',
    description: '',
    brandColors: {
      primary: '#1a1a1a',
      secondary: '#f5f5f0',
      accent: '#c9a96e',
      background: '#ffffff',
      text: '#1a1a1a',
      neutral: ['#f5f5f0', '#e5e5e0', '#d5d5d0'],
    },
    typography: {
      headingFont: 'Cormorant Garamond',
      bodyFont: 'Inter',
      accentFont: 'Playfair Display',
    },
    contactInfo: { email: '', phone: '', address: '', website: '' },
    socialLinks: {},
    domainConfig: { subdomain: '', customDomain: null, verified: false, status: 'pending' },
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ---------- Tenant Membership ----------

export type TenantRole = 'owner' | 'admin' | 'designer' | 'editor' | 'viewer';

export interface TenantMembership {
  id: string;
  tenantId: string;
  userId: string;
  role: TenantRole;
  invitedBy: string;
  joinedAt: string;
  isActive: boolean;
}

export const ROLE_PERMISSIONS: Record<TenantRole, string[]> = {
  owner: ['manage_tenant', 'manage_members', 'manage_branding', 'manage_templates', 'manage_invitations', 'manage_domains', 'manage_features', 'view_audit_log', 'suspend_tenant'],
  admin: ['manage_members', 'manage_branding', 'manage_templates', 'manage_invitations', 'manage_domains', 'view_audit_log'],
  designer: ['create_templates', 'edit_templates', 'manage_invitations', 'upload_media'],
  editor: ['edit_invitations', 'manage_guests', 'manage_rsvp'],
  viewer: ['view_invitations', 'view_templates'],
};

export function hasPermission(role: TenantRole, permission: string): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function validateMembership(
  membership: TenantMembership | null,
  requiredPermission: string,
): { valid: boolean; error?: string } {
  if (!membership) return { valid: false, error: 'No membership found' };
  if (!membership.isActive) return { valid: false, error: 'Membership inactive' };
  if (!hasPermission(membership.role, requiredPermission)) {
    return { valid: false, error: 'Insufficient permissions' };
  }
  return { valid: true };
}

// ---------- Brand Identity ----------

export function validateBrandColors(colors: BrandColors): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const hexRegex = /^#[0-9a-fA-F]{6}$/;
  if (!hexRegex.test(colors.primary)) errors.push('Invalid primary color');
  if (!hexRegex.test(colors.secondary)) errors.push('Invalid secondary color');
  if (!hexRegex.test(colors.accent)) errors.push('Invalid accent color');
  if (!hexRegex.test(colors.background)) errors.push('Invalid background color');
  if (!hexRegex.test(colors.text)) errors.push('Invalid text color');
  return { valid: errors.length === 0, errors };
}

export function validateBrandTypography(typography: BrandTypography): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!typography.headingFont) errors.push('Heading font required');
  if (!typography.bodyFont) errors.push('Body font required');
  return { valid: errors.length === 0, errors };
}

// ---------- White-Label Public Experience ----------

export interface WhiteLabelConfig {
  tenantId: string;
  showLogo: boolean;
  showBrandName: boolean;
  showContactInfo: boolean;
  showFooter: boolean;
  showSocialLinks: boolean;
  customFooterText: string;
}

export function createDefaultWhiteLabelConfig(tenantId: string): WhiteLabelConfig {
  return {
    tenantId,
    showLogo: true,
    showBrandName: true,
    showContactInfo: false,
    showFooter: true,
    showSocialLinks: true,
    customFooterText: '',
  };
}

// ---------- Tenant-Aware Template Management ----------

export type TemplateOwnership = 'platform' | 'tenant' | 'shared';

export interface TenantTemplate {
  id: string;
  templateId: string;
  tenantId: string | null; // null for platform templates
  ownership: TemplateOwnership;
  isFeatured: boolean;
  isArchived: boolean;
  createdAt: string;
}

export function canModifyTemplate(
  template: TenantTemplate,
  membership: TenantMembership | null,
  isPlatformAdmin: boolean,
): { valid: boolean; error?: string } {
  if (isPlatformAdmin) return { valid: true };

  if (template.ownership === 'platform') {
    return { valid: false, error: 'Cannot modify platform template' };
  }

  if (template.ownership === 'tenant' && template.tenantId !== membership?.tenantId) {
    return { valid: false, error: 'Cannot modify another tenant\'s template' };
  }

  if (membership && hasPermission(membership.role, 'manage_templates')) {
    return { valid: true };
  }

  return { valid: false, error: 'Insufficient permissions' };
}

// ---------- Tenant Dashboard ----------

export interface TenantDashboardData {
  tenant: Tenant;
  memberCount: number;
  invitationCount: number;
  templateCount: number;
  recentActivity: { action: string; timestamp: string; actor: string }[];
}

export function getTenantDashboardData(
  tenant: Tenant,
  members: TenantMembership[],
  invitations: { id: string }[],
  templates: TenantTemplate[],
): TenantDashboardData {
  return {
    tenant,
    memberCount: members.filter((m) => m.tenantId === tenant.id && m.isActive).length,
    invitationCount: invitations.length,
    templateCount: templates.filter((t) => t.tenantId === tenant.id).length,
    recentActivity: [],
  };
}

// ---------- Domain Management ----------

export type DomainStatus = 'pending' | 'verified' | 'failed' | 'suspended';

export interface DomainVerification {
  domain: string;
  tenantId: string;
  status: DomainStatus;
  verificationToken: string;
  verifiedAt: string | null;
  createdAt: string;
}

export function createDomainVerification(domain: string, tenantId: string): DomainVerification {
  return {
    domain,
    tenantId,
    status: 'pending',
    verificationToken: generateVerificationToken(),
    verifiedAt: null,
    createdAt: new Date().toISOString(),
  };
}

export function generateVerificationToken(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let token = 'taklifnoma-verify-';
  for (let i = 0; i < 16; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

// ---------- Tenant Settings ----------

export interface TenantSettings {
  tenantId: string;
  defaultLanguage: string;
  defaultCategories: string[];
  availableTemplates: string[];
  publicBranding: boolean;
  allowedRoles: TenantRole[];
  contactInfo: ContactInfo;
  enabledFeatures: string[];
  publicVisibility: 'public' | 'private' | 'restricted';
}

export function createDefaultTenantSettings(tenantId: string): TenantSettings {
  return {
    tenantId,
    defaultLanguage: 'uz',
    defaultCategories: [],
    availableTemplates: [],
    publicBranding: true,
    allowedRoles: ['owner', 'admin', 'designer', 'editor', 'viewer'],
    contactInfo: { email: '', phone: '', address: '', website: '' },
    enabledFeatures: [],
    publicVisibility: 'public',
  };
}

// ---------- Data Isolation ----------

export function validateTenantAccess(
  userId: string,
  tenantId: string,
  membership: TenantMembership | null,
): { valid: boolean; error?: string } {
  if (!userId) return { valid: false, error: 'Not authenticated' };
  if (!membership) return { valid: false, error: 'No membership' };
  if (membership.tenantId !== tenantId) return { valid: false, error: 'Tenant mismatch' };
  if (!membership.isActive) return { valid: false, error: 'Membership inactive' };
  return { valid: true };
}

export function filterByTenant<T extends { tenantId?: string }>(
  items: T[],
  tenantId: string,
): T[] {
  return items.filter((item) => item.tenantId === tenantId);
}

// ---------- Media Storage ----------

export interface TenantMediaAsset {
  id: string;
  tenantId: string;
  path: string;
  type: 'image' | 'video' | 'audio' | 'logo' | 'font';
  size: number;
  mimeType: string;
  uploadedBy: string;
  createdAt: string;
}

export function validateMediaUpload(
  file: { type: string; size: number; name: string },
  maxSize: number,
  allowedTypes: string[],
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (file.size > maxSize) errors.push(`File size exceeds ${maxSize} bytes`);
  if (!allowedTypes.includes(file.type)) errors.push(`File type ${file.type} not allowed`);
  if (file.name.includes('..') || file.name.includes('/')) errors.push('Invalid file name');
  return { valid: errors.length === 0, errors };
}

// ---------- Feature Configuration ----------

export interface FeatureFlags {
  tenantId: string;
  advancedEditor: boolean;
  videoInvitations: boolean;
  customBranding: boolean;
  teamCollaboration: boolean;
  analytics: boolean;
  advancedGuestManagement: boolean;
  customDomainSupport: boolean;
}

export function createDefaultFeatureFlags(tenantId: string): FeatureFlags {
  return {
    tenantId,
    advancedEditor: true,
    videoInvitations: true,
    customBranding: true,
    teamCollaboration: true,
    analytics: false,
    advancedGuestManagement: true,
    customDomainSupport: false,
  };
}

export function isFeatureEnabled(flags: FeatureFlags, feature: keyof Omit<FeatureFlags, 'tenantId'>): boolean {
  return flags[feature];
}

// ---------- Tenant Onboarding ----------

export interface TenantOnboardingState {
  tenantId: string;
  currentStep: number;
  completedSteps: string[];
  brandNameSet: boolean;
  logoUploaded: boolean;
  brandingConfigured: boolean;
  teamInvited: boolean;
  templatesSelected: boolean;
  previewed: boolean;
  completed: boolean;
}

export function createInitialOnboardingState(tenantId: string): TenantOnboardingState {
  return {
    tenantId,
    currentStep: 0,
    completedSteps: [],
    brandNameSet: false,
    logoUploaded: false,
    brandingConfigured: false,
    teamInvited: false,
    templatesSelected: false,
    previewed: false,
    completed: false,
  };
}

export function completeOnboardingStep(state: TenantOnboardingState, step: string): TenantOnboardingState {
  return {
    ...state,
    completedSteps: [...state.completedSteps, step],
    currentStep: state.currentStep + 1,
  };
}

// ---------- Platform Administration ----------

export type TenantAdminAction = 'view' | 'suspend' | 'reactivate' | 'delete' | 'inspect';

export interface PlatformAdminLog {
  id: string;
  actorId: string;
  action: TenantAdminAction;
  tenantId: string;
  metadata: Record<string, unknown>;
  timestamp: string;
}

export function createAdminLog(
  actorId: string,
  action: TenantAdminAction,
  tenantId: string,
  metadata: Record<string, unknown>,
): PlatformAdminLog {
  return {
    id: `log-${Date.now()}`,
    actorId,
    action,
    tenantId,
    metadata,
    timestamp: new Date().toISOString(),
  };
}

// ---------- Audit Logging ----------

export type AuditAction =
  | 'tenant_created'
  | 'brand_updated'
  | 'member_invited'
  | 'role_changed'
  | 'template_published'
  | 'invitation_published'
  | 'domain_changed'
  | 'tenant_suspended'
  | 'settings_changed';

export interface AuditLogEntry {
  id: string;
  actorId: string;
  tenantId: string;
  action: AuditAction;
  resource: string;
  metadata: Record<string, unknown>;
  timestamp: string;
}

export function createAuditLogEntry(
  actorId: string,
  tenantId: string,
  action: AuditAction,
  resource: string,
  metadata: Record<string, unknown>,
): AuditLogEntry {
  return {
    id: `audit-${Date.now()}`,
    actorId,
    tenantId,
    action,
    resource,
    metadata,
    timestamp: new Date().toISOString(),
  };
}

// ---------- Migration ----------

export interface MigrationPlan {
  assignDefaultTenant: boolean;
  preserveExistingUrls: boolean;
  preserveTemplateIds: boolean;
  preserveMediaReferences: boolean;
  rollbackInstructions: string[];
}

export function createDefaultMigrationPlan(): MigrationPlan {
  return {
    assignDefaultTenant: true,
    preserveExistingUrls: true,
    preserveTemplateIds: true,
    preserveMediaReferences: true,
    rollbackInstructions: [
      'Restore database from backup.',
      'Revert migration files.',
      'Clear tenant-specific data.',
    ],
  };
}

// ---------- Documentation ----------

export function getMultiTenantDocumentation(): string {
  return `
# Multi-Tenant White-Label & Brand Customization System

## Architecture

### Tenant

Independent brand/studio/organization with:
- Unique ID, display name, brand name.
- Logo, description, brand colors, typography.
- Contact info, social links.
- Domain configuration.
- Active/inactive status.

### Roles

| Role | Permissions |
|------|-------------|
| owner | Full control |
| admin | Manage members, branding, templates, invitations, domains |
| designer | Create/edit templates, manage invitations, upload media |
| editor | Edit invitations, manage guests, manage RSVP |
| viewer | Read-only access |

### Brand Identity

- Logo, secondary logo.
- Brand name, description.
- Primary, secondary, accent, background, text colors.
- Typography (heading, body, accent fonts).
- Contact links, social links.

### White-Label

- Tenant logo, brand name, contact info, footer, social links.
- Configurable visibility.
- Template remains independent.

### Template Ownership

- Platform: owned by platform, read-only for tenants.
- Tenant: owned by tenant, editable by authorized members.
- Shared: shared between tenants.

### Domain Management

- Subdomain or custom domain.
- Verification token.
- Status tracking.

### Data Isolation

- All resources associated with tenant ID.
- Backend enforcement (RLS).
- Frontend membership validation.
- No cross-tenant access.

### Media Storage

- Tenant-specific organization.
- File type/size validation.
- Path traversal prevention.
- Tenant ownership enforcement.

### Feature Flags

- Advanced editor, video invitations, custom branding, team collaboration, analytics, advanced guest management, custom domain support.

### Onboarding

- Create brand workspace.
- Enter brand name.
- Upload logo.
- Configure branding.
- Invite team.
- Select templates.
- Preview.
- Complete.

### Audit Logging

- Tenant creation, brand updates, member invitations, role changes.
- Template publication, invitation publication.
- Domain changes, tenant suspension.
- No secrets in logs.

### Migration

- Preserve existing users, invitations, templates, media.
- Assign to default tenant.
- Maintain public URLs.
- Rollback instructions.
`;
}
