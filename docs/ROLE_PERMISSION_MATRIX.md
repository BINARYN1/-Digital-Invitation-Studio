# Role Permission Matrix — Digital Invitation Studio

Date: 2026-12-22
Scope: roles and permissions found in the source and SQL migrations.

Enforcement column: **RLS** = row-level security policy, **RPC** = SECURITY DEFINER function with `is_admin()` guard, **UI** = screen gate only, **None** = not implemented.

## 1. Roles

| Role | How it is set | Notes |
|---|---|---|
| Anonymous visitor | no session | reads published public invitations only |
| Customer | default `profiles.role = 'customer'` | owns own invitations, guests, RSVPs, views |
| Suspended customer | `profiles.status = 'suspended'` | reads own data; write checks use `is_active_user()` |
| Admin | `profiles.role = 'admin'` | full admin RPC access; cannot change own role/status via admin functions |

## 2. Matrix

| Capability | Anonymous | Customer | Suspended | Admin | Enforced by | Verified live |
|---|---|---|---|---|---|---|
| Read a published public invitation | Yes | Yes | Yes | Yes | RLS (`status = 'published'`) | No |
| Read a draft invitation | No | Own only | Own only | Any | RLS (`owner_id = auth.uid() or is_admin()`) | No |
| Create / edit own invitation | No | Yes, if active | No | Yes as owner | RLS + `is_active_user()` | No |
| Write guests for own invitation | No | Yes, if active | No | Yes as owner | RLS | No |
| Submit RSVP on a published invitation | Yes | Yes | Yes | Yes | RLS insert policy (0003) | No |
| Read own RSVPs, guests, views | No | Own only | Own only | Any | RLS | No |
| Open `/admin` route | Gate screen | Gate screen | Gate screen | Data loads | UI gate + RPC guard | No |
| Read admin overview, daily activity | No | No | No | Yes | RPC `is_admin()` | No |
| Search users, invitations, RSVP feed | No | No | No | Yes | RPC `is_admin()` | No |
| Read per-invitation analytics | No | Own only (analytics owner policy) | Own only | Any | RPC + owner check | No |
| Edit template metadata | No | No | No | Yes | RPC `admin_update_template` | No |
| Archive / restore template | No | No | No | Yes | RPC `admin_archive_template` | No |
| Migrate invitations between templates | No | No | No | Yes | RPC `admin_migrate_template` | No |
| Create / update category | No | No | No | Yes | RPC `admin_upsert_category` | No |
| Change another user's role or status | No | No | No | Via SQL RPC only; no admin UI calls it | SQL functions `admin_set_user_role` / `admin_set_user_status` | No |
| Delete a template used by invitations | No | No | No | No (blocked by trigger) | `protect_template_delete` | No |
| Manage global platform settings | No | No | No | Local settings only in UI | Studio settings (local) | No |
| View server admin audit log | No | No | No | Not available | None — not implemented | No |
| Use browser-only local workspace tab | Local browser only | Local browser only | Local browser only | Local browser only | Labelled as device data; no server check | No |

## 3. Notes

- `admin_set_user_role` and `admin_set_user_status` exist in `supabase/migrations/0004_security_final.sql` but are not called from `src/`. The users tab tells admins that role changes are done through SQL.
- Admin RPCs do not return passwords or auth tokens. The users tab does not display them.
- No server-side audit log exists, so admin changes are not recorded centrally today.
- All "Verified live" values are **No** because no live Supabase database was available in this environment.
