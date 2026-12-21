---
name: admin-dashboard
description: Validate and improve the Digital Invitation Studio admin dashboard with real data and role-based access.
---

# Admin Dashboard & Template Management

## Purpose

Use this skill to validate and improve the admin dashboard with real data, role-based
access, template management, media management, and reliable error handling.

## When to use

- Improving admin features or layout.
- Adding new admin capabilities.
- Before a production release.
- When a bug is reported about admin behavior.

## Dashboard Overview

### Statistics (Real Data Only)

| Metric | Source | Display |
|--------|--------|---------|
| Total templates | `TEMPLATES.length` | Number |
| Total invitations | `fetchInvitations()` | Number |
| Total users | `fetchUsers()` | Number |
| Total RSVPs | `fetchRsvpFeed()` | Number |
| Published invitations | Filter `status === 'published'` | Number |
| Draft invitations | Filter `status === 'draft'` | Number |
| Template usage | `fetchTemplateUsage()` | Table |
| Activity feed | `fetchActivity()` | Timeline |

### Template Management

| Feature | Status | Implementation |
|---------|--------|----------------|
| Add templates | Supported | `updateTemplate()` |
| Edit metadata | Supported | `updateTemplate()` |
| Activate/deactivate | Supported | `setTemplateArchived()` |
| Category management | Supported | `upsertCategory()` |
| Preview templates | Supported | `TemplatePreview` component |
| Media assignment | Supported | `mediaId` field |

### Media Management

- Media associations stored in `design.photos` and `design.film`.
- Broken references detected by `useMediaSrc` hook.
- Fallback to poster if media missing.
- Media library: `src/components/MediaLibrary.tsx`.
- Upload validation: size limits, format checks.

### Access Control

- Routes protected by `readAccess()` function.
- Role-based: `admin`, `editor`, `viewer`.
- Backend enforcement via Supabase RLS policies.
- Frontend hides admin buttons but backend enforces permissions.
- `AdminError` with `unauthorised` kind for unauthorized access.

### Database Integration

- Supabase configured via `isSupabaseConfigured()`.
- Admin functions in `supabase/migrations/0002_admin_analytics.sql`.
- Missing migration detected: `missing-schema` error kind.
- No invented operations: all data from database or throws error.

### Reliability

- Validation: Required fields, duplicate IDs, invalid configs.
- Loading states: `busy` flag, spinner indicators.
- Error states: `error` with `AdminError` kinds.
- Confirmation: Before destructive operations (delete, archive).
- Notice: Success messages with auto-clear.

### Error Handling

| Error Kind | User Message |
|------------|-------------|
| unconfigured | "Supabase is not configured." |
| signed-out | "You are signed out." |
| unauthorised | "You do not have admin permission." |
| missing-schema | "Admin functions not found. Run migration 0002." |
| network | "Network error. Check connection." |
| failed | "Operation failed. Try again." |

## Validation Checklist

- [ ] Admin routes are protected.
- [ ] Role-based authorization enforced at backend.
- [ ] Real data used in statistics (no fake numbers).
- [ ] No fake charts or analytics.
- [ ] Backend permissions verified.
- [ ] Sensitive data not exposed.
- [ ] Dangerous actions require confirmation.
- [ ] Loading states shown for async operations.
- [ ] Error states have actionable messages.
- [ ] Success confirmations shown.
- [ ] Template management works (add, edit, archive, category).
- [ ] Media management prevents broken references.
- [ ] Health checks probe all services.
- [ ] Migration status detected correctly.

## Related Skills

- `production-product-qa`: Final verification gate.
- `supabase-data-security`: Database security.
- `react-editor-engineering`: Editor architecture.
- `production-release-engineering`: Build and release.
