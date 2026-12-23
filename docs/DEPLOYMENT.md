# Deployment Guide

Date: 2026-12-24. This describes the repository as it exists. No deployment was performed from this environment.

## Platform and flow

- Hosting target: Vercel (`vercel.json`) with Vite static output in `dist/` and Vercel functions in `api/`.
- CI: `.github/workflows/ci.yml` runs on `push` and `pull_request` to `main`.
- Build command: `npm run build` (`tsc -b`, `vite build`, service-worker stamp, sitemap generation).
- Node version in CI: 22. Package manager: npm with `package-lock.json`.
- Production branch: `main`. Do not deploy unverified commits.
- Preview deployments: Vercel can create previews from pull requests, but preview-to-environment variable mapping is NOT VERIFIED.

## Static routes and API

`vercel.json` rewrites:

- `/i/:slug` and `/i/:slug/g/:token` to `/api/og` only for crawler user agents; normal visitors get the SPA.
- `/sitemap.xml` to `/api/sitemap`.
- `/health` to `/api/health` (liveness, no secrets).
- `/health/ready` to `/api/health/ready` (checks server Supabase config and reachability).
- Other non-API/static paths to `/index.html` for SPA nested routes.

Security headers: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `Strict-Transport-Security`. A Content-Security-Policy is not configured yet.

Cache headers: hashed `/assets/*` are immutable for one year; `/media/*`, `/audio/*`, `/posters/*`, `/images/*`, `/icons/*` have explicit bounded caching; `/sw.js` is not long-cached; `/manifest.webmanifest` caches for one hour.

## Environment

Copy variable names from `.env.example`. Public browser variables use `VITE_*`. Server-only values (`AI_API_KEY`, `OPENAI_API_KEY`, `AI_API_URL`, `AI_MODEL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SITE_URL`) must be set in the host settings, never in tracked files. See `docs/ENVIRONMENT_VARIABLES.md`.

## Pre-deployment verification

```bash
npm ci
npm run check:env -- --production
npm run security:scan
npm run lint
npm run typecheck
npm run build
npm run deploy:check
bun test tests
npx playwright test --project=chromium
```

## Post-deployment checks

1. `GET https://<site>/health` returns 200 `{"status":"ok"}`.
2. `GET https://<site>/health/ready` returns 200 `{"status":"ready"}` when server Supabase variables are set.
3. Open `/`, `/shablonlar`, a template detail page and a nested invitation URL directly and refresh.
4. Publish a draft and open `/i/<slug>` in a private window; submit an RSVP.
5. Check crawler preview with a real Telegram link only after a real deployment.
6. Confirm no server-only secret appears in `dist/` (`grep` for key names, not values).

## Known limits

- `.env` values in this workspace are local only; production values were NOT VERIFIED.
- API function timeouts, upload limits and CORS rules are controlled by the hosting provider or code and were NOT verified live.
- Supabase storage bucket remains public in `0001_init.sql`; do not publish private customer media until it is fixed.
