# Rollback Procedure

Date: 2026-12-24. Use the smallest reversible step. Never force-push.

## Application code

- On Vercel: use the deployment dashboard to promote the last known-good deployment (Instant Rollback), or redeploy the previous commit SHA from `main`.
- In Git: revert the faulty commit with `git revert <sha>` on `main`, run CI, then push normally. Do not reset or force-push shared history.
- After rollback, verify `/health`, `/health/ready`, homepage, catalog, editor save and a public invitation in a private window.

## Configuration and environment

- Revert changed environment variables in hosting provider settings to the last known-good values.
- Never paste secret values into tickets or docs. Rotate any credential that may have been exposed.
- Redeploy after environment changes; edge functions read new values only on a new deployment.

## Service worker / PWA cache

- Hashed assets are immutable. `sw.js` is served with revalidation, so a new build updates it.
- For a bad cached client, publish a fixed build (the service-worker stamp changes) or instruct users to hard-reload. Do not ship a destructive "clear all caches" fix without testing.

## Database migrations

- Migrations `0001` through `0005` are history files. Never edit an applied migration; write a new forward migration to correct it.
- For a failed migration: stop writes if integrity is at risk, inspect the exact error, and follow `docs/SUPABASE-SAFE-MIGRATION-PLAN.md`.
- Destructive changes require a verified backup and written approval. No live backup restore has been tested here (NOT VERIFIED).
- If a migration changed data incorrectly, restore from a verified provider backup or apply a reviewed corrective migration. Do not assume point-in-time recovery exists; confirm it in the Supabase dashboard.

## Storage rollback

- Deleted files cannot be restored unless a verified storage backup exists.
- Current `invitation-media` bucket is public; before changing it to private, test signed URL access in staging and keep a rollback plan for published invitation image links.

## Rollback verification checklist

- [ ] `/health` = 200 and `/health/ready` = 200.
- [ ] `/`, `/shablonlar`, template preview and editor open.
- [ ] Existing invitations and guests still load.
- [ ] Published invitation opens without login.
- [ ] New RSVP appears for the owner.
- [ ] No new console errors or failed deploy assets.
