# Admin Security — Digital Invitation Studio

Date: 2026-12-22
Scope: security model of the existing admin implementation, static checks that ran, and limits.

This document is based on source review. No live attack, no live RLS test and no separate test account run was possible here.

## 1. Authentication

- Supabase Auth is the only login system. There is no custom admin password or second session store.
- `readAccess()` calls `supabase.auth.getSession()` and reads the signed-in user's own row from `profiles`.
- The role comes from `profiles.role` (`customer` or `admin`).

## 2. Authorization (server side)

Every admin function in `supabase/migrations/0002_admin_analytics.sql` is `SECURITY DEFINER` and starts with a `public.is_admin()` guard. `is_admin()` checks `profiles` for `id = auth.uid() and role = 'admin'`.

RLS policies in `0001_init.sql` and `0004_security_final.sql` restrict:

- profiles: own row or admin
- invitations: owner, admin, or public read of published rows only
- guests, RSVPs, views: owner or admin read
- templates and categories: admin write

The frontend gate only chooses which screen to show. Hiding a button is not the security control.

## 3. Privilege escalation protections

Reviewed in `supabase/migrations/0004_security_final.sql`:

- `guard_profile_privileges` trigger protects profile fields (role/status) from normal user updates.
- `admin_set_user_role` and `admin_set_user_status` refuse self-changes (`cannot_change_self`).
- Both refuse to remove or suspend the last active admin (`last_admin`).
- Both validate input values and check that the target profile exists.
- Execute permission is revoked from `public` and `anon` and granted only to `authenticated`.

## 4. Template protection

- `protect_template_delete` trigger blocks deletion of a template that is still used by an invitation (`23503`).
- The supported path is archive, not delete.
- `admin_migrate_template` moves invitations from one template to another before an old template can be removed.

## 5. Secrets and configuration

- `.env.example` says to use only the Supabase publishable/anon key in the browser; the service-role key must never reach the frontend.
- `.env*` is gitignored; `.env.example` is committed.
- `python tools/admin_ops.py health` reports only whether configuration keys are present. It never prints values; a unit test asserts this.
- Server-only AI keys are not prefixed with `VITE_`.

## 6. Input and data exposure

- Admin RPCs accept typed parameters; SQL functions bound ranges and limits (for example `p_days` is clamped in `admin_overview`).
- The admin page does not display passwords or auth tokens. The users tab states that passwords are not shown.
- `AdminUserRow` includes `phone` and `email` from `admin_users`; these are visible to admins only through the RPC guard.
- Invitation rows show owner, status, counts and timestamps; private invitation content is not shown in the list.
- `src/lib/admin.ts` maps Postgres errors to safe messages and does not forward provider bodies.

## 7. Audit log status

**Not implemented in the database.** `python tools/admin_ops.py consistency` and `health` both detect that no `admin_audit` or `audit_log` table/function exists in `supabase/migrations` (warn state).

A local operator audit trail exists for the Python tool only:

- file: `reports/admin-audit-log.jsonl` (gitignored)
- fields: id, UTC timestamp, actor, action, target, result
- newlines are stripped and fields are length-limited
- this is a local file on one machine; it is not access-controlled by roles and is not a server audit log

## 8. Static security checks that ran

| Check | Result |
|---|---|
| Admin RPC calls in `src/lib/admin.ts` defined in SQL | 10/10 present, 0 missing |
| Admin audit-log SQL present | no (warn) |
| Environment key presence (no values printed) | Supabase client keys present; AI key/endpoint present |
| Admin health checks failing | 0 fail, 10 ok, 2 warn |

## 9. Not verified

- live login as admin or customer
- live RLS behavior with separate test accounts
- session expiration and access revocation
- CSRF behavior of Supabase client calls
- SQL injection resistance of the RPC bodies (source review only)
- `guard_profile_privileges` behavior against a running database
- browser admin screen against a live server

These need a live Supabase project and dedicated test accounts.
