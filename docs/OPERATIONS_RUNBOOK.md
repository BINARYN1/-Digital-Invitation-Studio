# Production Operations Runbook

Date: 2026-12-23
Project: Digital Invitation Studio

This runbook covers monitoring, incident response, backup/recovery, security operations and performance for the current architecture (Vite SPA on Vercel + serverless functions + Supabase + local Python CLI tools).

## 1. Monitoring

No fake dashboard is added. Use the hosting provider and an external uptime monitor.

### Health endpoints

| Endpoint | Purpose | Success | Failure | Exposes |
|---|---|---|---|---|
| `GET /health` | Liveness: function is running | 200 `{"status":"ok"}` | Non-200 | Nothing else |
| `GET /health/ready` | Readiness: server Supabase config exists and Supabase Auth health endpoint answers within 3 s | 200 `{"status":"ready"}` | 503 `{"status":"not_ready"}` | Only the status string; no URL, key, host or error text |

Both return `Cache-Control: no-store`. `POST`/`PUT` return 405 with `Allow: GET, HEAD`. Readiness accepts server `SUPABASE_URL`/`SUPABASE_ANON_KEY` or `VITE_` fallbacks, and refuses a service-role/secret key. Optional AI provider configuration does not affect readiness.

Local verification done: `/health` 200, `POST /health` 405, `/health/ready` 503 because the configured Supabase hostname could not resolve (`ENOTFOUND`). The readiness code path is covered by unit tests with mocked fetch for ready, upstream error, network error and bad URL.

### Recommended external checks

Configure an uptime monitor (provider or free external monitor) with these checks:

1. **Frontend availability:** `GET https://<domain>/` — alert when non-200 or TLS fails for 2 consecutive checks.
2. **Liveness:** `GET https://<domain>/health` — body must contain `"status":"ok"`.
3. **Readiness:** `GET https://<domain>/health/ready` — alert when 503 for 3 consecutive checks (may be 503 during a Supabase outage).
4. **Published invitation link (sample):** `GET https://<domain>/i/<known-published-slug>` — expect 200 HTML. Replace with a real published slug when available.
5. **Share preview endpoint:** `GET https://<domain>/api/og?slug=<slug>` — expect 200 HTML with Open Graph tags.
6. **AI proxy status (optional):** `GET https://<domain>/api/ai` — expect 200 JSON; `configured:false` is expected without a key.

Provider logs/metrics to watch (in Vercel/Supabase dashboards, not in this repo):

- Function error rate and 5xx responses for `/api/*`.
- Function duration (check AI timeout ~20 s and readiness 3 s probe).
- Bandwidth and requests for `/media/*`, `/audio/*` (large media files).
- Unexpected traffic spikes or 4xx spikes (possible abuse or broken links).
- Supabase project health, database connections, storage quota, auth errors.
- Deploy status and build failures.

The client-side observability helpers in `src/lib/observability.ts` remain local (in-memory/console) and are not wired to an external provider. No server-side logging service exists; use hosting logs.

## 2. Incident response

1. Confirm the failing layer with `/health`, `/health/ready`, and the browser network tab.
2. If the latest deployment is bad, use Vercel Instant Rollback to the previous healthy deployment. Do not force-push.
3. For a database incident, stop writes if needed, preserve evidence, and restore only from a verified backup with administrator access.
4. If credentials may be exposed: rotate the key at the provider, update Vercel/Supabase/GitHub secrets, redeploy. Never paste key values into tickets or logs.
5. Record time, impact, cause, fix and follow-up.

## 3. Security operations

- **Secrets:** only `.env.example` and `.env.*.example` profiles are tracked; real `.env` files are ignored. CI fails if `.env` is tracked. `VITE_*` variables are public; `src/lib/env.ts` and `scripts/check-env.mjs` refuse service-role/secret keys there. Never prefix server keys with `VITE_`.
- **API boundaries:** `api/ai` allows only same-origin browser requests (checked in `api/_ai-core.ts`) and caps body size at 32 KB and text at 2000 chars. Provider error bodies are not forwarded. `/api/og` and `/api/sitemap` use the anon key and only published invitations; slug format is validated. Health endpoints expose only a status string.
- **Rate limiting:** no per-user rate limiter is implemented in code. Serverless instances scale horizontally, so a reliable limit needs Vercel Firewall/WAF or an external rate-limit store; configure it there if abuse occurs. The AI provider also has its own quotas.
- **Dependencies:** CI runs `npm audit --audit-level=high`; this audit now reports 0 vulnerabilities after React Router 7.18.8 and Vite 7.3.8 upgrades. Python dev tooling is pinned in `tools/requirements-dev.txt`; runtime Python tools use the standard library (plus optional Pillow for media conversion).
- **RLS and storage policies:** migrations `0001`–`0005` enable RLS on all app tables and restrict the `invitation-media` bucket (5 MB, jpeg/png/webp, owner-folder upload). No rule was weakened. Live RLS verification was not possible here due to no reachable database.
- **Headers:** see `vercel.json` (nosniff, referrer policy, frame options same-origin, permissions policy, HSTS). No CSP yet; add only after testing against inline styles, Google Fonts, Supabase and WebGL/video.

## 4. Backup and recovery

### Current verified status

- **No backup has been created or verified in this environment.** No database or storage credentials are reachable.
- The earlier `docs/BACKUP-RECOVERY.md` describes data classes and target procedures; its "provider-native daily/weekly" table is a target, not a confirmed configuration. The client module `src/lib/backup-recovery.ts` is a data model/helper and is not connected to a provider API.
- No destructive database or storage operation was run.

### What needs protection and where it lives

| Data | Location | Backed up now? | Recovery path |
|---|---|---|---|
| Template metadata and IDs | Git repository (`src/lib/templates/`) + `reports/template-catalog.json` snapshot | Yes, in Git history | `git checkout` or regenerate with `bun tools/export_template_catalog.mjs` |
| App code, migrations, docs, static media (`public/`) | Git repository | Yes, in Git history + remote | Clone or restore commit; hosted build from Git |
| User accounts | Supabase Auth (`auth.users`) | Not verified / not configured here | Supabase dashboard backup/PITR (admin) |
| Invitations, guests, RSVPs, views | Supabase Postgres tables | Not verified / not configured here | Supabase database backup/PITR restore (admin) |
| Uploaded user media | Supabase Storage bucket `invitation-media` | Not verified / not configured here | Supabase Storage backup/restore (admin) |
| Hosting environment variables | Vercel project settings | Not verified | Re-enter from secure password manager; `.env.example` lists names only |
| Supabase RLS/storage policies | `supabase/migrations/*.sql` in Git | Yes, in Git | Re-apply migrations on a fresh project |

### Required actions by an administrator

These actions need Supabase/Vercel dashboard access and were not performed:

1. In Supabase, confirm the plan's backup and point-in-time recovery (PITR) settings; enable database backups if available; record the retention period.
2. Plan storage object backups or versioning for `invitation-media` (Supabase plan-dependent or external scheduled copy).
3. Export or store environment variable names/values in a secure vault, not in the repository.
4. Document the Supabase project ref and Vercel project in the internal runbook.
5. Schedule a restore drill in a safe environment before relying on backups.

### Recovery procedure (manual, admin only)

1. Identify the incident and stop writes if data is being corrupted.
2. Select a backup taken before the incident; confirm its timestamp and scope.
3. Restore the database backup or PITR snapshot in Supabase (dashboard/CLI with admin access). For a full reset on a new project, apply migrations `0001`–`0005` in order.
4. Restore storage objects and check that `invitation-media` object paths still match rows (owner UUID folder).
5. Verify with the app: sign in, open an existing invitation, load a published `/i/<slug>`, submit a test RSVP in a safe test invitation, check `/health/ready`.
6. Reconcile any rows newer than the backup if they exist in logs/exports.
7. Document the restored backup id/time and data loss window.

### Check a backup before relying on it

- Confirm checksum or provider restore report succeeds.
- Restore to a separate/non-production project where possible.
- Run `python tools/admin_ops.py health` and key checks against the restored project; open a published invitation and verify media loads.
- Do not call a backup verified until a restore test succeeds.

### What cannot currently be recovered

- Data lost from Supabase before any provider backup is enabled/verified.
- Supabase Auth password hashes or sessions by the app itself.
- Uploaded media if storage backup is not enabled.
- Vercel environment variables if lost and not stored in a vault.
- Secrets present only in a developer's local `.env`.
- Point-in-time recovery is not verified.

## 5. Performance and resource management

Measured in this environment:

- Vue build output: `three` chunk 815.41 kB (gzip 219.12 kB), app entry 466.49 kB (gzip 140.06 kB), editor lazy chunk 98.51 kB; 42 asset files after build. Vite warns about chunks > 500 kB; the heavy 3D library is lazy/split already.
- Public media totals: `public/media` 10 files / 30.01 MB; `public/audio` 7 files / 31.67 MB; `public/posters` 9 files / 0.80 MB; `public/images` 12 files / 1.47 MB. Largest: `intro-desktop.mp4` 11.98 MB, `uzbek-heritage.mp3` 8.52 MB, `intro-mobile.mp4` 7.79 MB, `intro-desktop.webm` 3.09 MB.
- Video elements in the codebase already use `preload="metadata"` in the main cinematic components; local preview served a Range request for `intro-desktop.mp4` with HTTP 206 (1 KB chunk), so range delivery works.
- Service worker: assets cache-first; media/audio/video/range/API/auth requests are network-only and never cached; images/posters/icons stale-while-revalidate with bounded cache.

Improvements made:

- Explicit immutable cache for hashed `/assets/*`, long cache with stale-while-revalidate for large `/media/*` and `/audio/*`, revalidation for `/sw.js`.
- Single Vite config (removed duplicate `vite.config.js` that actually took precedence), so build behavior is predictable.
- API files are now typechecked.

Not done and why:

- Media files were not re-encoded. `ffmpeg`/`ffprobe` and ImageMagick are not available in this environment, so quality-safe compression could not be verified. Do not re-encode blindly; test quality and mobile playback before replacing assets.
- Fonts still load from Google Fonts with preconnect; self-hosting is a possible future optimization but would change font delivery and must preserve appearance.
- No CDN/cache layer was added beyond Vercel's built-in edge caching; there is no measured need for Redis.
- No CSP or client monitoring provider was added (see security and monitoring sections).

## 6. Remaining limitations

- No live Vercel deployment, domain verification, HTTPS certificate check, or GitHub Actions remote run was performed.
- No reachable Supabase project in this environment: auth, RLS, storage policies, `/api/og` published rows, `/api/sitemap` published rows, and `/health/ready` success path remain unverified live. The readiness endpoint returned 503 due to DNS failure here.
- No mobile browser visual pass was run; responsive layouts and template media were not modified by this work, but UI behavior after the React Router 7 upgrade was not checked in a browser here (typecheck, tests and local preview HTML/media checks passed).
- 13 ESLint `react-hooks/exhaustive-deps` warnings remain in existing components; they are warnings, not lint errors, and were not changed to avoid behavior drift.
- Rate limiting and CSP need hosting-provider configuration.
- Backup/PITR configuration and restore testing require administrator access.
