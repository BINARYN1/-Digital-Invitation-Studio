# Production Readiness

Date: 2026-12-24. Baseline: `0d86596`.

## Release decision

**NOT RELEASE-APPROVED yet.** Local build, CI, security headers, health endpoints and release guards exist. One critical data-exposure issue and one unverified backup position block sign-off.

## Evidence table

| Area | Status | Evidence |
|---|---|---|
| Dependency install | PASS | `npm ci` is used in CI; local lockfile present. |
| TypeScript | PASS | `npm run typecheck` exit 0. |
| Lint | PASS | `npm run lint` 0 errors, 13 existing hook warnings. |
| Unit tests | PASS | `bun test tests` 47 passed. |
| Production build | PASS | `npm run build` built 42 assets, stamped service worker, sitemap 226 URLs. |
| Browser tests | PASS (Chromium only) | Chromium Playwright 14 passed. Firefox/WebKit NOT VERIFIED. |
| Env validation | PASS with warnings | `npm run check:env -- --production` passed; server Supabase and AI keys were missing locally. |
| Deployment config check | PASS | `npm run deploy:check` passed all 10 checks. |
| Secret scan | PASS | `npm run security:scan` scans Git-tracked files. |
| Liveness | PASS | Local `/health` returned 200 `{"status":"ok"}`. |
| Readiness | NOT VERIFIED | Local `/health/ready` returned 503 because server-only `SUPABASE_URL` and `SUPABASE_ANON_KEY` were not set. |
| SPA fallback | PASS (config) | `vercel.json` excludes API/static paths and serves `index.html` for nested routes. |
| Security headers | PASS (config) | HSTS, nosniff, referrer policy, frame options and permissions policy configured. |
| CSP | NOT VERIFIED | No Content-Security-Policy is configured. |
| Media/storage privacy | FAIL | `supabase/migrations/0001_init.sql` creates the `invitation-media` bucket as public. |
| Cloud RLS/auth live tests | NOT VERIFIED | No reachable Supabase project. |
| Backups/restore | NOT VERIFIED | No backup or restore has been created or tested here. |
| Deployed site / Vercel | NOT VERIFIED | No deployment or credentials available. |
| Gradients rule | FAIL | Existing gradient debt remains in template CSS. |

## Release checklist

Mark each item PASS, FAIL or NOT VERIFIED before deploying.

- [ ] Build status: PASS (`npm run build`).
- [ ] TypeScript status: PASS (`npm run typecheck`).
- [ ] Test status: PASS (`bun test tests`, Chromium Playwright).
- [ ] Security status: FAIL until the public storage bucket is fixed and live RLS is tested.
- [ ] Secret scan: PASS (`npm run security:scan`).
- [ ] Dependency audit: run `npm audit --audit-level=high` on the release commit.
- [ ] Database migration status: NOT VERIFIED (no live database); migrations `0001`-`0005` present.
- [ ] Environment configuration: NOT VERIFIED for production (set server keys and `SITE_URL`; run `npm run check:env -- --production`).
- [ ] Media availability: PASS locally (`bun run scripts/template-inventory.ts`: 0 missing assets).
- [ ] Mobile verification: partial PASS in Chromium; physical devices NOT VERIFIED.
- [ ] Deployment status: NOT VERIFIED.
- [ ] Post-deployment health checks: verify `/health` = 200 and `/health/ready` = 200.
- [ ] Rollback readiness: procedure documented in `docs/ROLLBACK.md`; no live rehearsal yet.
