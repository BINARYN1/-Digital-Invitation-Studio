# Backup and Recovery

Date: 2026-12-24. This replaces no existing runbook; see also `docs/BACKUP-RECOVERY.md`, `docs/OPERATIONS_RUNBOOK.md` and `docs/SUPABASE-SAFE-MIGRATION-PLAN.md`.

## Current verified status

**No database or storage backup has been created, restored or verified in this environment.** No reachable Supabase or Vercel credentials exist here. Provider backup availability (daily backups, point-in-time recovery, storage backups) is NOT VERIFIED and must be checked in the Supabase project dashboard before production use.

## Data to protect

| Data | Where | Loss risk | Recovery source |
|---|---|---|---|
| User profiles and accounts | Supabase `auth.users`, `public.profiles` | Permanent if not backed up | Supabase backup / export |
| Invitations, guests, RSVPs, views | Supabase Postgres tables | Permanent | Logical export / provider backup |
| Uploaded images, video, audio | Supabase Storage `invitation-media` | Permanent unless protected | Storage backup or owner copies |
| Template catalog and code | Git repository | Recoverable from Git | GitHub remote |
| Local-only browser drafts | User browser `localStorage` | Lost if browser data is cleared | No server backup; user exports/duplicates while in browser |

Do not assume localStorage drafts are a backup.

## Migration history

Present in `supabase/migrations/`: `0001_init.sql`, `0002_admin_analytics.sql`, `0003_security_hardening.sql`, `0004_security_final.sql`, `0005_account_settings.sql`. They are forward-only. A migration has not been applied or tested against a live database in this environment (NOT VERIFIED).

## Recovery procedure (when a live project exists)

1. Stop writes or put the app in maintenance if corruption is ongoing.
2. Record the incident time, affected tables and latest known-good point.
3. Create or confirm a fresh provider backup before any restore.
4. Restore to an isolated staging project first; never test restore on production.
5. Verify row counts for profiles, invitations, guests, RSVPs and views; verify sample storage files open.
6. Check RLS policies and public storage access after restore.
7. Switch production only after staging verification and approval.
8. Verify `/health/ready`, owner login, published invitation, RSVP and upload.

## Restore rehearsal checklist

- [ ] Backup timestamp and retention confirmed in provider dashboard.
- [ ] Restore performed in staging, not production.
- [ ] Row counts and key foreign keys checked.
- [ ] Storage files and policies checked.
- [ ] Time to recover measured and recorded.
- [ ] No secrets written into logs or tickets.
