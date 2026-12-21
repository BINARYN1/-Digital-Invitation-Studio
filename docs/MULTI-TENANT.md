# Multi-Tenant White-Label & Brand Customization System

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Architecture

### Tenant

Independent brand/studio/organization with:
- Unique ID, display name, brand name.
- Logo, description, brand colors, typography.
- Contact info, social links.
- Domain configuration.
- Active/inactive/suspended status.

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
- No gradients.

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
- No impersonation.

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

### Platform Administration

- View/suspend/reactivate tenants.
- Inspect metadata.
- Manage platform templates.
- Review usage.
- Manage features.
- Review security events.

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

## 2. Implementation

### Files

- `src/lib/multi-tenant.ts` — Multi-tenant engine.
- `docs/MULTI-TENANT.md` — Documentation.
- `.agents/skills/multi-tenant/SKILL.md` — Agent skill.

### API

```typescript
// Tenant
createTenant(displayName, brandName): Tenant

// Membership
hasPermission(role, permission): boolean
validateMembership(membership, requiredPermission): { valid: boolean; error?: string }

// Brand
validateBrandColors(colors): { valid: boolean; errors: string[] }
validateBrandTypography(typography): { valid: boolean; errors: string[] }

// White-label
createDefaultWhiteLabelConfig(tenantId): WhiteLabelConfig

// Template
canModifyTemplate(template, membership, isPlatformAdmin): { valid: boolean; error?: string }

// Dashboard
getTenantDashboardData(tenant, members, invitations, templates): TenantDashboardData

// Domain
createDomainVerification(domain, tenantId): DomainVerification

// Settings
createDefaultTenantSettings(tenantId): TenantSettings

// Isolation
validateTenantAccess(userId, tenantId, membership): { valid: boolean; error?: string }
filterByTenant(items, tenantId): T[]

// Media
validateMediaUpload(file, maxSize, allowedTypes): { valid: boolean; errors: string[] }

// Features
createDefaultFeatureFlags(tenantId): FeatureFlags
isFeatureEnabled(flags, feature): boolean

// Onboarding
createInitialOnboardingState(tenantId): TenantOnboardingState
completeOnboardingStep(state, step): TenantOnboardingState

// Platform admin
createAdminLog(actorId, action, tenantId, metadata): PlatformAdminLog

// Audit
createAuditLogEntry(actorId, tenantId, action, resource, metadata): AuditLogEntry

// Migration
createDefaultMigrationPlan(): MigrationPlan

// Documentation
getMultiTenantDocumentation(): string
```

## 3. Important Notes

- **Do not rely on frontend-only security.** Validate on backend.
- **Do not break existing URLs.** Preserve public URLs.
- **Do not use gradients.** Flat colors only.
- **Do not fake domain support.** Provide clear instructions.
- **Do not leak data between tenants.** Enforce isolation.

## 4. Release Checklist

- [ ] Tenant creation works.
- [ ] Membership works.
- [ ] Roles enforced.
- [ ] Brand identity works.
- [ ] White-label works.
- [ ] Template ownership correct.
- [ ] Domain management works.
- [ ] Data isolation enforced.
- [ ] Media storage works.
- [ ] Feature flags work.
- [ ] Onboarding works.
- [ ] Platform admin works.
- [ ] Audit logging works.
- [ ] Migration works.
- [ ] All test cases pass.