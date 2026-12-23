# DevOps, Deployment and Infrastructure

Date: 2026-12-23
Project: Digital Invitation Studio

This document describes the infrastructure that exists in the repository now. It matches the code, CI workflow, Vercel configuration and API handlers in this repository. Items that could not be verified from this environment are marked as not verified.

## 1. Architecture overview

```
Browser (React 18 SPA, Vite 7)
  ├── static assets / media / audio / posters  (same origin)
  ├── /api/ai        -> Vercel function api/ai.ts (or Vite dev/preview middleware)
  ├── /api/og        -> Vercel function api/og.ts (crawler share preview + redirect)
  ├── /api/sitemap   -> Vercel function api/sitemap.ts (sitemap.xml rewrite)
  ├── /health        -> Vercel function api/health.ts        (liveness)
  ├── /health/ready  -> Vercel function api/health/ready.ts  (readiness)
  └── Supabase (hosted Postgres, Auth, Storage) via publishable/anon key + RLS

Serverless functions (Node, Vercel-style api/ folder)
  ├── AI provider (OpenAI-compatible) via server-only AI_API_KEY
  └── Supabase REST (anon key, read-only for og/sitemap, health probe)

Local Python tools (not a server runtime)
  ├── tools/media.py          media inventory and validation
  ├── tools/admin_ops.py      admin RPC and catalog checks
  └── tools/data_intel.py     data intelligence reports
```

### Services that are actually active

| Service | State in this repository | Verified in this environment |
|---|---|---|
| Vite React SPA | Active; production build passes | Yes: build, local preview |
| Vercel serverless functions in `api/` | Active code; Vercel routes via `vercel.json` | Handler logic tested with Bun tests; live Vercel hosting not tested |
| Supabase client | Active when `VITE_SUPABASE_*` is set | No live request verified; DNS lookup for the configured host failed (`ENOTFOUND`) |
| Supabase SQL migrations (`0001`–`0005`) | Ready to apply; not auto-applied | Not verified against a live database |
| AI helper | Active only when server `AI_API_KEY` is set | Local preview reported `configured: false` (no key set); no AI request tested |
| Local Vite middleware for AI and health | Active in `npm run dev` and `npm run preview` | Yes: preview `/health`, `/api/ai` tested |
| GitHub Actions CI | Active workflow `.github/workflows/ci.yml` | Local equivalents run; remote Actions run not verified |
| Python tools | Local CLI tools only | Yes: tests pass |
| Docker / Compose | Not used (see section 9) | Not applicable |
| FastAPI backend | Not used (see section 9) | Not applicable |
| Custom domain automation | Not implemented | Not applicable |

## 2. Infrastructure dependency map

- **Frontend build depends on:** Node >= 20.19 (CI uses 22, `.github/workflows/ci.yml`), npm lockfile `package-lock.json`, Vite config `vite.config.ts`, React plugin, TypeScript configs (`tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`), and scripts `scripts/stamp-sw.mjs` + `scripts/generate-sitemap.mjs`.
- **Frontend runtime depends on:** static files in `dist/`, Google Fonts, service worker `sw.js`, and optionally Supabase (if configured) and `/api/ai` (if configured).
- **Public invitation links depend on:** Vercel rewrite `/i/:slug` -> `index.html` for normal visitors and `/api/og` for crawlers; the app then loads the published row from Supabase or local browser storage.
- **Sitemap and share cards depend on:** server env `SUPABASE_URL` / `SUPABASE_ANON_KEY` (fall back to `VITE_*` names) and `SITE_URL` (falls back to `VITE_SITE_URL` or request host).
- **AI assistant depends on:** `/api/ai` function and server-only `AI_API_KEY` (or `OPENAI_API_KEY`).
- **Running `og`, `sitemap` and readiness probes needs** Supabase to allow anon reads for published invitations (RLS in migrations), and migration `0001` and later must be applied for those tables/functions to exist.
- **CI depends on:** GitHub Actions runners, npm registry, PyPI (for Ruff + Pillow in the Python job), and Bun setup action for tests. CI uses no application secrets.

## 3. Environment variables

Frontend variables (`VITE_*`) are compiled into the browser bundle. They must contain only public values. Server variables are read only in Node code (serverless functions or Vite dev/preview middleware).

| Variable | Scope | Required | Used by | Notes |
|---|---|---|---|---|
| `VITE_SITE_URL` | Public | Recommended in production | `src/lib/site.ts`, canonical/share URLs | Full HTTPS URL; browser origin is used if empty |
| `VITE_SUPABASE_URL` | Public | Optional (local mode if absent) | `src/lib/supabase.ts` | Must be a full URL; paired with the next variable |
| `VITE_SUPABASE_ANON_KEY` | Public | Optional | `src/lib/supabase.ts` | Publishable / anon key only; service-role / secret keys are refused at startup |
| `VITE_AI_ENDPOINT` | Public | Optional | `src/lib/ai.ts` | Default is same-origin `/api/ai`; may be a path or full URL |
| `VITE_AI_MODEL` | Public | Optional | client hint only | Server model comes from `AI_MODEL` |
| `VITE_RSVP_ENDPOINT` | Public | Optional | RSVP delivery | Only if an external endpoint is used |
| `AI_API_KEY` | Server-only | Optional | `api/ai.ts`, Vite AI middleware | Leave empty to keep the AI panel visibly disabled |
| `OPENAI_API_KEY` | Server-only | Optional alias | `api/ai.ts` | Accepted alias for `AI_API_KEY` |
| `AI_MODEL` | Server-only | Optional | `api/ai.ts` | Default `gpt-4o-mini` |
| `AI_API_URL` | Server-only | Optional | `api/ai.ts` | Full chat-completions URL or base URL ending in `/v1` |
| `SUPABASE_URL` | Server-only | Optional | `api/og.ts`, `api/sitemap.ts`, readiness | Falls back to `VITE_SUPABASE_URL` inside those handlers |
| `SUPABASE_ANON_KEY` | Server-only | Optional | `api/og.ts`, `api/sitemap.ts`, readiness | Falls back to `VITE_SUPABASE_ANON_KEY`; never use service-role |
| `SITE_URL` | Server-only | Optional | `api/og.ts`, `api/sitemap.ts` | Falls back to `VITE_SITE_URL` or the request host |

Files:

- `.env.example` — all supported keys with empty or safe placeholder values.
- `.env.development.example` — local development profile hints.
- `.env.production.example` — production profile hints (placeholder Supabase values).
- `.env` — local only; gitignored; never commit. Only `.env.example` and `*.example` profiles are tracked.

Validation:

- `npm run check:env` prints set/missing status and errors without printing secret values. It reads `.env` plus process environment. Add `-- --production` for the production rules.
- `src/lib/env.ts` validates public values in the browser at startup. Errors show a readable message on the page and refuse to start; warnings are logged. Unsafe keys are blanked before any Supabase client is created.
- `api/health/ready` checks server configuration and Supabase reachability without exposing details.

## 4. Security headers, caching and routing

`vercel.json` now provides:

- **SPA refresh:** catch-all rewrite to `/index.html` for app routes, including `/i/:slug` and `/i/:slug/g/:token`, while excluding `/api/`, `/assets/`, `/media/`, `/audio/`, `/posters/`, `/images/`, `/icons/`, `/health`, `/health/ready`, `/robots.txt`, `/sitemap.xml`, `/sw.js`, `/manifest.webmanifest`, `/offline.html`.
- **Crawler sharing:** `/i/:slug` and `/i/:slug/g/:token` rewrite to `/api/og` for known social/search bots.
- **Health routes:** `/health` -> `/api/health`, `/health/ready` -> `/api/health/ready`.
- **Security headers (all paths):** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Strict-Transport-Security: max-age=31536000`.
- **Cache headers:** hashed `/assets/*` immutable for one year; `/media/*` and `/audio/*` for 7 days with stale-while-revalidate; `/posters/*`, `/images/*`, `/icons/*` for 1 day with stale-while-revalidate; `/sw.js` must revalidate (`max-age=0`); `/manifest.webmanifest` 1 hour.
- No CSP header is set. The app uses inline styles/scripts in generated HTML, Google Fonts, Supabase, and WebGL/video. A strict CSP needs a tested nonce/hash policy first. This is documented as a follow-up, not silently ignored.

## 5. Local development

Requirements: Node 20.19+ (tested on Node 24.21, CI on Node 22), npm, Git Bash or any shell. Python 3.12 is needed only for the Python tools.

```bash
npm ci
cp .env.example .env        # fill optional values
npm run check:env
npm run dev                 # http://127.0.0.1:5173
```

Local endpoints from the Vite middleware:

- `GET /api/ai` — status; returns configured=false when no server key.
- `GET /health` — `{"status":"ok"}`.
- `GET /health/ready` — checks Supabase config and reachability.

Production preview:

```bash
npm run build
npm run preview             # http://127.0.0.1:4173
```

Stop a dev/preview server with `Ctrl+C`.

Python tools (optional):

```bash
python -m venv .venv-media
.venv-media/Scripts/python.exe -m pip install -r tools/requirements-dev.txt
.venv-media/Scripts/python.exe tools/data_intel.py report
```

## 6. Production build

`npm run build` runs, in order:

1. `tsc -b` (typecheck of app, Vite config and `api/**/*.ts`)
2. `vite build` (output in `dist/`)
3. `node scripts/stamp-sw.mjs` (stamps build id and asset precache list into `dist/sw.js`)
4. `node scripts/generate-sitemap.mjs` (writes `public/sitemap.xml`, 226 URLs)

Then verify readiness:

```bash
npm run deploy:check
```

The check validates the Vercel rewrite/header rules, required API files, env example safety, and that `dist/index.html`, `dist/sw.js` (stamped), assets, robots and sitemap exist. It makes no network requests.

Measured in this environment (2026-12-23): build exit 0, Vite build 10.25s, 42 built asset files. Chunk-size warnings remain for `three` (815 kB) and the app entry (466 kB); both are lazy-split and not errors.

## 7. Deployment (Vercel)

1. Import the GitHub repository into Vercel (or link an existing project). Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
2. Set environment variables in Vercel Project Settings -> Environment Variables for Production (and Preview as needed): `VITE_SITE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and server values `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SITE_URL`, optional `AI_API_KEY` / `AI_MODEL` / `AI_API_URL`. Do not set a `VITE_` variable to a secret.
3. Apply Supabase migrations `0001`–`0005` to the real project using the Supabase CLI (`supabase db push`) or the SQL editor, in order. The app does not apply migrations automatically.
4. Add the production domain in Vercel and wait for its managed HTTPS certificate. `vercel.json` sets HSTS. No custom-domain automation exists.
5. Confirm:
   - `GET https://<domain>/health` returns 200 `{"status":"ok"}`.
   - `GET https://<domain>/health/ready` returns 200 `{"status":"ready"}` when Supabase is reachable.
   - Refreshing `/i/<published-slug>` and `/i/<slug>/g/<token>` returns the SPA (not 404).
   - `/sitemap.xml`, `/robots.txt`, `/api/og?slug=<published-slug>` and `/api/ai` respond as expected.

Rollback:

- **Frontend:** Vercel keeps immutable deployments. Use the dashboard to promote the previous healthy deployment (Instant Rollback), or revert the commit on `main` and push.
- **Database:** migrations are forward-only SQL files. Take a verified backup before applying a migration. Restoring data requires Supabase administrator access and is described in `docs/OPERATIONS_RUNBOOK.md`.
- **Not verified here:** no Vercel token/project exists in this environment, so no deployment was created or rolled back. The rewrite logic was validated by `scripts/deploy-check.mjs`, Bun tests, and local `vite preview` responses.

## 8. CI/CD

`.github/workflows/ci.yml` runs on pushes to `main`, pull requests to `main`, and manual dispatch.

| Job | Checks |
|---|---|
| `frontend` | `npm ci`, `npm run check:env -- --production`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run deploy:check`, uploads `dist` artifact (7 days) |
| `tests` | Node 22 + Bun; `npm ci`; `bun test tests` (product audit tests + infrastructure tests) |
| `python` | Python 3.12; installs `tools/requirements-dev.txt`; `ruff check tools`; data intelligence, media factory and admin ops tests |
| `security` | `npm ci`; `npm audit --audit-level=high`; refuses if `.env` is tracked |

Notes:

- No job deploys to production and no job creates Git tags. The old workflow called missing `npm run lint`, swallowed a missing test command, and pushed a fixed tag on every run; these were removed.
- Deployments happen through Vercel's Git integration if it is connected. CI results are not automatically required by Vercel unless branch protection or Vercel's deployment checks are configured; check the Vercel dashboard before enabling auto-deploy.
- No secrets are used in CI. Logs do not print values.

## 9. Docker and Python backend decisions

**Docker:** not added. The application is a static Vite build plus Vercel serverless functions, not a long-running server. A Docker image would not reproduce Vercel's routing, rewrites, headers, or function runtime, so it could give a false sense of parity. Local startup is already one command (`npm ci && npm run dev`) and does not need Docker.

**FastAPI / Python backend:** not added. The existing serverless functions (`ai`, `og`, `sitemap`, `health`) already cover the real server needs, and the Python tools are local CLI scripts for media, admin checks and data reports. There is no server-side job queue, media transcoding service, or database access requiring a Python service. `ffmpeg`/`ffprobe` are not available here, so a media worker could not be tested.

Reconsider Docker or FastAPI only when a real long-running responsibility exists (for example, server-side media transcoding or scheduled aggregation).

## 10. Common errors and troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `'tsc' is not recognized` or `'vite' is not recognized` | `node_modules` missing or installed with an incompatible linker | Run `npm ci` from the lockfile. Do not mix `bun install` with npm scripts on Windows. |
| Blank page with “Sozlamada xatolik” | Invalid or unsafe public env (`service_role` key, half Supabase config, bad URL) | Run `npm run check:env`; fix `.env`; never put server secrets in `VITE_*` |
| `/health/ready` returns 503 `{"status":"not_ready"}` | Server Supabase URL/key missing or service-role key, or Supabase unreachable | Check server env and Supabase status; response intentionally hides details |
| AI panel says server not configured (503) | `AI_API_KEY` absent on server | Set `AI_API_KEY` in Vercel and redeploy, or leave manual editing |
| `/i/<slug>` returns 404 on another host | Host has no SPA fallback rewrite | Use the Vercel config, or add a catch-all rewrite to `index.html` excluding `/api`, assets and media |
| Stale app after deploy | Service worker cache | Keep `/sw.js` uncached (already in `vercel.json`); the app shows an update prompt |
| `npm audit` reports a new advisory | Dependency update | Check whether the fix is a patch or major upgrade; test typecheck/build/tests before adopting |
| Build passes locally but fails in CI | Node version mismatch or missing lockfile entry | Use Node 22 in CI and commit `package-lock.json` after dependency changes |

## 11. Files changed for this infrastructure work

- Configuration: `vite.config.ts` (single config, added local health middleware), removed duplicate `vite.config.js`; `tsconfig.node.json` now checks `api/**/*.ts`; `vercel.json` rewrites/headers; `package.json` scripts/engines/lint dependencies; `eslint.config.js`; `pyproject.toml`.
- Environment: `src/lib/env.ts`; `src/lib/supabase.ts`, `src/lib/site.ts`, `src/lib/ai.ts`, `src/main.tsx` use validated env; `.env.example`, `.env.development.example`, `.env.production.example`; `.gitignore` keeps lockfiles and allows env example profiles.
- API: `api/_health-core.ts`, `api/health.ts`, `api/health/ready.ts`.
- Scripts: `scripts/check-env.mjs`, `scripts/deploy-check.mjs`.
- CI: `.github/workflows/ci.yml`; `tools/requirements-dev.txt`.
- Tests: `tests/infra.test.ts`.
- Code quality fixes found by lint: conditional hooks moved above early returns in `src/pages/Editor.tsx` and `src/pages/TemplateDetail.tsx`; typed notification icons in `src/components/NotificationCenter.tsx`; `let` -> `const` in `src/lib/template-versioning.ts`; removed unused variable in `scripts/deploy-check.mjs`; Ruff import/unused fixes in Python tools.
- Dependencies: `react-router-dom` 7.18.8 (removed old `future` prop in `src/main.tsx`), `vite` 7.3.8, `@vitejs/plugin-react` 5.2.0; added ESLint tooling. `npm audit` reports 0 vulnerabilities after the upgrade.

See `docs/OPERATIONS_RUNBOOK.md` for monitoring, backup/recovery, security operations and performance details.
