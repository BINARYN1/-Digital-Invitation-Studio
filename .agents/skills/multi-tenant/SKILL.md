---
name: multi-tenant
description: Multi-tenant white-label and brand customization system for Digital Invitation Studio. Covers tenant foundation, membership, brand identity, white-label, template management, dashboard, domains, settings, data isolation, media storage, features, onboarding, platform admin, audit logging, and migration.
---

# Multi-Tenant White-Label & Brand Customization System

## Purpose

Use this skill to understand and maintain the multi-tenant system for Digital Invitation Studio. Covers tenant foundation, membership, brand identity, white-label, template management, dashboard, domains, settings, data isolation, media storage, features, onboarding, platform admin, audit logging, and migration.

## When to use

- Adding multi-tenant features.
- Debugging tenant isolation.
- Improving brand customization.
- Before production release.

## Tenant Foundation

### Tenant Fields

- ID, display name, brand name, logo, secondary logo, description.
- Brand colors, typography, contact info, social links.
- Domain config, status, timestamps.

### Statuses

- active, inactive, suspended.

## Membership and Roles

### Roles

| Role | Permissions |
|------|-------------|
| owner | Full control |
| admin | Manage members, branding, templates, invitations, domains |
| designer | Create/edit templates, manage invitations, upload media |
| editor | Edit invitations, manage guests, manage RSVP |
| viewer | Read-only access |

### Validation

- Backend enforcement.
- No frontend-only checks.
- Active membership required.

## Brand Identity

### Colors

- Primary, secondary, accent, background, text, neutral.
- Hex validation.
- No gradients.

### Typography

- Heading, body, accent fonts.
- Font validation.

## White-Label

### Configurable Elements

- Logo, brand name, contact info, footer, social links.
- Visibility toggles.
- Template remains independent.

## Template Ownership

- Platform: read-only for tenants.
- Tenant: editable by authorized members.
- Shared: shared between tenants.

## Domain Management

- Subdomain or custom domain.
- Verification token.
- Status tracking.
- No impersonation.

## Data Isolation

- All resources associated with tenant ID.
- Backend enforcement (RLS).
- Frontend membership validation.
- No cross-tenant access.

## Media Storage

- Tenant-specific organization.
- File type/size validation.
- Path traversal prevention.
- Tenant ownership enforcement.

## Feature Flags

- Advanced editor, video invitations, custom branding, team collaboration, analytics, advanced guest management, custom domain support.

## Onboarding

- Create brand workspace.
- Enter brand name.
- Upload logo.
- Configure branding.
- Invite team.
- Select templates.
- Preview.
- Complete.

## Platform Administration

- View/suspend/reactivate tenants.
- Inspect metadata.
- Manage platform templates.
- Review usage.
- Manage features.
- Review security events.

## Audit Logging

- Tenant creation, brand updates, member invitations, role changes.
- Template publication, invitation publication.
- Domain changes, tenant suspension.
- No secrets in logs.

## Migration

- Preserve existing users, invitations, templates, media.
- Assign to default tenant.
- Maintain public URLs.
- Rollback instructions.

## Common Mistakes

- Frontend-only security.
- Cross-tenant data leaks.
- Fake domain support.
- Breaking existing URLs.
- Gradient usage.

## Validation Checklist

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

## Related Files

- `src/lib/multi-tenant.ts`
- `src/lib/db-architecture.ts`