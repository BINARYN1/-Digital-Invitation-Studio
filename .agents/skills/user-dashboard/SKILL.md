---
name: user-dashboard
description: Validate and improve the Digital Invitation Studio user dashboard for personal workspace and invitation management.
---

# Customer Dashboard & Personal Workspace

## Purpose

Use this skill to verify and improve the user dashboard for Digital Invitation Studio.
The dashboard provides a personal workspace for managing invitations, with real data
and role-based access control.

## When to use

- Improving dashboard features or layout.
- Before a production release.
- When a bug is reported about dashboard behavior.
- When adding new dashboard capabilities.
- Before verifying user data isolation.

## User Journey

### From Registration to Invitation Management

1. **User signs in** via Supabase Auth.
2. **Dashboard loads** user's invitations from Supabase.
3. **User views** their invitations organized by status.
4. **User creates** a new invitation using template selection.
5. **User edits** invitation details and design.
6. **User previews** the invitation in a live view.
7. **User publishes** the invitation to share with guests.
8. **User manages** published invitations (unpublish, archive, delete).
9. **User copies** public links to share.
10. **User signs out**, dashboard state is cleared.

### Dashboard Sections

| Section | Content | Access |
|---------|---------|--------|
| **Welcome** | Personalized greeting, account status, quick stats | All authenticated users |
| **Recent Invitations** | Grid of latest invitations (published + draft) | All authenticated users |
| **Draft Invitations** | List of drafts needing completion | All authenticated users |
| **Published Invitations** | List of live invitations shared with guests | All authenticated users |
| **Invitation Creation** | Shortcut to template gallery | All authenticated users |
| **Recent Activity** | Timeline of invitation changes and actions | All authenticated users |
| **Account Information** | Email, connection status, settings link | All authenticated users |

## Dashboard Features

### Invitation Management

| Feature | Status | Implementation |
|---------|--------|----------------|
| Create invitations | Implemented | `createInvitation(template)` + navigate to editor |
| Edit invitations | Implemented | `updateInvitation(invitationId, updates)` |
| Preview invitations | Implemented | Live preview in `PublicInvitationPage` |
| Duplicate invitations | Implemented | `duplicateInvitation(invitationId)` |
| Publish invitations | Implemented | `publish(invitation)` + `setStatus(id, 'published')` + `pushToCloud` |
| Unpublish invitations | Implemented | `setStatus(invitation.id, 'draft')` (where supported) |
| Delete invitations | Implemented | Confirmation + `deleteInvitation(invitationId)` |
| Copy public links | Implemented | `copyText(url)` + native share API |

### Organization and Filters

| Feature | Status | Notes |
|---------|--------|-------|
| Search | Implemented | `query` state filters by title/name |
| Category filters | Implemented | `categoryFilter` state |
| Status filters | Implemented | `filter` state: all/draft/published/archived/favorites |
| Sorting | Implemented | `sort` state: updated/created/name/event |
| Empty states | Implemented | Skeleton placeholders when no data |

### Data and Security

| Rule | Enforcement |
|------|-------------|
| Users see only own invitations | RLS on `invitations` table: `auth.uid() = user_id` |
| Drafts distinguished from published | `status` field check |
| Ownership checks | Enforced at backend (RLS), not UI only |
| Cross-user data exposure | Prevented by Supabase RLS |
| Draft auto-save | LocalStorage + cloud sync |

### Responsive Design

| Device | Layout |
|--------|--------|
| **Desktop** (1280px+) | Full grid, sidebar, multiple sections |
| **Tablet** (768px-1279px) | Collapsed sidebar, single-column grid |
| **Mobile** (320px-767px) | Single column, bottom actions, touch targets |

### QA Checklist

- [ ] Users see only their own invitations (RLS verified).
- [ ] Drafts are distinguishable from published.
- [ ] Status labels are correct for each invitation.
- [ ] Quick actions work: edit, preview, publish, unpublish, delete, duplicate.
- [ ] Search and filter function correctly.
- [ ] No cross-user data exposure (tested with multiple accounts).
- [ ] Loading states shown for async operations.
- [ ] Error states have actionable messages.
- [ ] Confirmation before destructive actions (delete, archive).
- [ ] Empty states show helpful messages.
- [ ] Responsive layout on mobile, tablet, desktop.
- [ ] Account information displays correctly.
- [ ] Welcome section greets user by name/email.

## Project Rules

- Dashboard must use real data, not simulated.
- Ownership checks enforced at backend (Supabase RLS), not UI alone.
- Dangerous actions (delete, archive) require confirmation.
- If authentication is not configured, document the required setup.
- Do not expose invitations belonging to other users.
- Do not weaken security to make features work.

## Related Skills

- `admin-dashboard`: Admin access control and management.
- `security-authentication`: Authentication and authorization.
- `supabase-backend-security`: Backend security details.
- `supabase-data-security`: Data model security.
- `responsive-quality-assurance`: Mobile and responsive testing.
- `production-product-qa`: Final verification gate.
- `production-release-engineering`: Build and release.

## Implementation Details

### Data Flow

1. **On mount**: `useStudio()` fetches invitations from Supabase.
2. **Filters**: Client-side filtering on `invitations` array.
3. **Sorting**: Client-side sorting on `invitations` array.
4. **Actions**: API calls to Supabase (publish, delete, duplicate, update).
5. **State**: `useStudio()` updates global state, re-renders dashboard.

### Security

- **RLS policies**: Supabase enforces `auth.uid() = user_id` on `invitations`.
- **No client trust**: Backend always validates ownership.
- **Delete confirmation**: Modal before permanent removal.
- **Publish flow**: Client sets local status, then pushes to cloud.

### State Management

- **StudioContext**: Single source of truth for all dashboard data.
- **Local state**: Filter, query, category, sort, pending delete.
- **Refs**: `pulledOnce`, `hadLocalOnMount` for mount optimization.
- **Notices**: `notice` + `cloudNote` for user feedback.

## Release Checklist

- [ ] TypeScript compiles with 0 errors.
- [ ] Production build succeeds.
- [ ] All dashboard actions tested (create, edit, preview, duplicate, publish, unpublish, delete).
- [ ] Search and filter function tested.
- [ ] Loading and error states verified.
- [ ] Confirmation dialogs for destructive actions.
- [ ] Responsive layout tested on mobile, tablet, desktop.
- [ ] RLS policies verified (users see only own data).
- [ ] Account information displays correctly.
- [ ] No cross-user data exposure.
