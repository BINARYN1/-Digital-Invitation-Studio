# Incident Response

Date: 2026-12-24. No on-call rotation or external alert channel is configured (NOT VERIFIED).

## Severity

- **SEV1 (critical):** public data exposure, data loss, site down, auth/RLS bypass, secret leak.
- **SEV2 (high):** publishing, RSVP, uploads or AI broken for many users; readiness failing.
- **SEV3 (medium):** degraded feature with a workaround.
- **SEV4 (low):** cosmetic or isolated issue.

## First response

1. Record time, reporter, affected URL/feature and observed behavior. Do not include guest names, invitation content, tokens or credentials.
2. Classify severity.
3. For SEV1/SEV2: stop data changes or roll back the last deployment if it correlates with the outage (`docs/ROLLBACK.md`).
4. Check `/health`, `/health/ready`, Vercel deployment/function logs and Supabase logs.
5. Preserve evidence safely: status codes, timestamps, request IDs; never copy secrets into tickets.
6. If a credential may be exposed: rotate it immediately in the provider, update host env vars, redeploy, then review logs for misuse.
7. Communicate facts only; mark unknown items as unknown.

## Common scenarios

| Scenario | Check | Immediate action |
|---|---|---|
| Bad deployment | Last deploy time, assets 404, console errors | Vercel Instant Rollback or revert commit |
| Supabase down | `/health/ready` = 503, Supabase status | Keep local drafts working; show clear error; wait/retry; do not fake cloud success |
| Database migration failed | Migration logs, locking, constraint errors | Stop writes if needed, follow migration plan; restore only from verified backup |
| Public media exposure | Storage bucket public setting | Make bucket private only with a tested signed-URL/published-media design; rotate any leaked sensitive files |
| AI provider outage | `/api/ai` errors/timeouts | AI panel reports failure; editor and publishing must still work |
| Upload failure | Storage logs, bucket size/MIME policy | Keep existing media intact; show error; never report success |
| Auth/session expired | 401/JWT errors | Ask user to sign in again; local drafts stay recoverable |

## Post-incident

- Write a timeline with timestamps and decisions.
- Root cause and contributing factors.
- User/data impact; delete unnecessary collected incident data.
- Fix with a regression test, then verify health checks and core journeys.
- Update this document and runbooks with lessons learned.
