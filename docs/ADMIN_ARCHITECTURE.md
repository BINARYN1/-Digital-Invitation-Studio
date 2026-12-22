# Admin Architecture — Digital Invitation Studio

Date: 2026-12-22
Scope: audit of the existing admin implementation and the architecture decision for this phase.

This document describes the admin code that exists in the repository. It separates source facts from live behavior that could not be verified.

## 1. Existing admin implementation (audited)

| Area | Real files | What exists |
|---|---|---|
| Route | `src/App.tsx` | Lazy route `/admin` loads `src/pages/Admin.tsx` |
| Admin page | `src/pages/Admin.tsx` (~1605 lines) | Gate states, ten tabs, tables, modals, health tab |
| Data layer | `src/lib/admin.ts` | Typed reads and mutations through Supabase RPCs, plus `probeHealth()` |
| Local workspace | `src/components/admin/LocalWorkspace.tsx` | Browser-only template archive, categories and local projects |
| Chart | `src/components/admin/AdminChart.tsx` | Small chart component used by the overview |
| Styles | `src/styles/admin-dashboard.css` | Existing admin styles (599 lines) |
| Labels | `src/lib/i18n-pages.ts` | `adm*` labels in Uzbek, Russian and English |

## 2. Admin tabs that exist

| Tab | Data source | Real behavior |
|---|---|---|
| Overview | `admin_overview(p_days)` | Totals, daily points, template usage, range 7/30/90 |
| Analytics | `admin_overview` + `admin_daily_activity` | Daily table and activity graph |
| Users | `admin_users(p_search, p_limit)` | Search, role, status, project counts, detail modal |
| Invitations | `admin_invitations(p_search, p_limit)` | Search, status, views, RSVPs, per-invitation analytics |
| RSVPs | `admin_rsvp_feed(p_limit)` | Recent RSVP rows |
| Templates | `listTemplateRow('templates')` + `admin_update_template`, `admin_archive_template`, `admin_migrate_template` | Edit metadata, archive, migrate invitations between templates |
| Categories | `listTemplateRow('categories')` + `admin_upsert_category` | List and create categories |
| Health | `probeHealth()` | Config, auth session, tables, admin RPC, storage bucket, AI proxy |
| Settings | `useStudio().updateSettings` | Local workspace settings |
| Local | `LocalWorkspace` | Browser-only data, clearly labelled as not server data |

## 3. Database and authentication

Existing Supabase files:

- `supabase/migrations/0001_init.sql` — tables, `is_admin()`, RLS policies
- `supabase/migrations/0002_admin_analytics.sql` — admin RPC functions and template protection
- `supabase/migrations/0003_security_hardening.sql` — RSVP/view insert policies, media owner policies, `is_active_user()`
- `supabase/migrations/0004_security_final.sql` — role/status RPCs, profile privilege guard, RLS review
- `supabase/migrations/0005_account_settings.sql` — account settings

Authentication is Supabase Auth only. Admin role is read from `public.profiles.role`; there is no second login system.

## 4. Architecture decision for this phase

The existing shape is kept:

- React + TypeScript admin frontend stays in `src/pages/Admin.tsx`
- Supabase Auth remains the identity system
- PostgreSQL stays the only database; no second database was added
- admin reads and writes go through Supabase RPCs that check `is_admin()` in the database

Python was added only as a local operations and diagnostics layer (`tools/admin_ops.py`):

- runs real local/static checks
- reuses the media factory for template and media data
- checks that admin RPC calls in `src/lib/admin.ts` exist in SQL migrations
- writes `reports/admin-ops.json` and `reports/admin-ops.md`

A FastAPI admin backend was **not** added. There is no live database or credential in this environment, and the existing Supabase RPC layer already provides server-side authorization. Adding a second API layer would duplicate it.

## 5. Separation between public and admin

- Public routes (`/`, `/shablonlar`, `/i/:slug`) never call admin RPCs.
- `/admin` is marked `noindex` through the `Seo` component.
- `readAccess()` first reads the signed-in profile through RLS; only the admin state loads admin data.
- The local tab is available without a server and is labelled as browser-only data.
- Server checks are not replaced by the UI gate: every admin RPC starts with `is_admin()`.

## 6. Admin RPC consistency (verified statically)

`src/lib/admin.ts` calls 10 RPCs:

`admin_archive_template`, `admin_daily_activity`, `admin_invitations`, `admin_migrate_template`, `admin_overview`, `admin_rsvp_feed`, `admin_update_template`, `admin_upsert_category`, `admin_users`, `invitation_analytics`

All 10 names are defined in the SQL migrations; 0 are missing.

Two more functions exist in SQL but are not called from `src/lib/admin.ts`:

- `admin_set_user_role`
- `admin_set_user_status`

The users tab tells admins that role changes are done through SQL. There is no UI that calls these two functions.

## 7. Known gaps (verified from source)

- No server-side admin audit-log table or function exists in `supabase/migrations`.
- No media management tab exists in the React admin. Media data is available through `python tools/media.py` and `python tools/admin_ops.py media`.
- Role and status change functions exist in SQL but have no UI.
- No live admin login, RLS or cloud data could be verified (no database tools or credentials here).

## 8. Not changed in this phase

- `src/pages/Admin.tsx`, `src/lib/admin.ts`, admin styles and SQL migrations were not modified.
- No duplicate dashboard was created.
- No fake metrics were added.
