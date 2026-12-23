# Digital Invitation Studio — Transformation Mission Checkpoint

Date: 2026-12-23
Branch: `main`
Base commit before this mission: `5d6e52a`

This is a checkpoint report, not a final 10/10 certification. The mission spans
security, data reliability, UX, performance, architecture and testing. Only work
that was actually implemented and checked is listed as done.

## Phase 0 — Baseline

- Git: branch `main`, clean working tree except pre-existing untracked `backup/`
  and `Digital-Invitation-Studio-source.zip` (not committed).
- Source size: 189 TS/TSX files, 50 CSS files. Largest files:
  `src/pages/Editor.tsx` (3027 lines), `src/state/StudioContext.tsx` (955),
  `src/lib/remote.ts` (502), `src/lib/file-upload.ts` (407),
  `src/lib/image.ts` (357).
- Existing tests before this phase: 28 pass (product audits + infrastructure).
- Build/typecheck/lint were green at baseline (`5d6e52a`).
- Template catalog: 211 templates, 26 video, 98 featured, 11 categories.
- No gradients were added. Existing gradient references are comments or a baked
  Three.js contact-shadow texture; the UI design remains solid colours.

### Baseline risks identified

1. **Critical — `/api/ai` had no rate limit.** Origin check, 32 KB body cap and
   20 s timeout existed, but a valid origin could call the provider repeatedly.
2. **Critical — `invitation-media` bucket is public (`public = true`) with a
   global public-read policy** (`supabase/migrations/0001_init.sql`). Any draft
   upload URL is publicly readable if known. Media URLs are stored as public
   URLs throughout invitation data.
3. **High — upload validation split and inconsistent.** `src/lib/image.ts`
   validates images (magic bytes, decode, dimensions, re-encode), but
   `src/lib/file-upload.ts` is unused, has RIFF/MP4 classification bugs, and is
   not wired into uploads. Editor video upload checks MIME/size only; the
   storage bucket policy allows only jpg/jpeg/png/webp and 5 MB, so video upload
   to `invitation-media` is rejected by storage (existing functional gap).
4. **High — cloud sync has weak conflict handling.** `pullFromCloud` replaces
   matching local invitations by slug while keeping local guests/RSVPs/views;
   last-write-wins can overwrite edits made offline on another device. No
   per-record version/updated-at conflict check exists.
5. **Medium — `Editor.tsx` remains oversized (3027 lines)** and `file-upload.ts`
   appears to be dead code; cleanup/refactor not started.
6. **Medium — media/performance items** (video size, responsive images, bundle
   splitting) are not re-measured in this checkpoint.
7. **Verification limits:** no reachable Supabase project, no Vercel deployment,
   no AI provider key, no ffmpeg/ImageMagick, no real-device testing.

## Phase 1 — Security (checkpoint scope)

### Implemented

- Added `api/_rate-limit.ts`:
  - Sliding-window limits per client IP (minute and day) and per verified
    Supabase account (day).
  - Defaults: 8 requests/minute/IP, 60/day/IP, 40/day/account; configurable via
    `AI_RATE_LIMIT_IP_PER_MINUTE`, `AI_RATE_LIMIT_IP_PER_DAY`,
    `AI_RATE_LIMIT_ACCOUNT_PER_DAY`.
  - Keys are truncated SHA-256 hashes; raw IPs/tokens are not stored.
  - Blocked requests return `429`, localised safe message, `Retry-After`, and
    `Cache-Control: no-store`; blocked requests do not consume quota.
  - Verified account id is resolved from a bearer token through Supabase
    `/auth/v1/user` with a 2 s timeout when Supabase env is configured; invalid
    or expired tokens fall back to per-IP limits.
  - In-memory counters are per serverless instance (best-effort). Strict global
    limits need Vercel Firewall/WAF or shared storage; documented in code and
    `.env.example`.
- Wired limits into `handleAiPost` in `api/_ai-core.ts`, used by both
  `api/ai.ts` (Vercel) and the local Vite middleware.
- `src/lib/ai.ts` now attaches the current Supabase session token when present
  so the per-account daily quota applies; anonymous use stays on per-IP limits.
- Added `tests/security.test.ts` (6 tests): per-minute/per-day IP windows,
  account window, config defaults/bounds, IP extraction, 429 before provider
  call with Retry-After, Supabase token verification fallback.
- Documented optional limits in `.env.example`.

### Verified in this checkpoint

- `npm run typecheck` — exit 0.
- `npm run lint` — exit 0, 0 errors, 13 pre-existing hook warnings.
- `npm run build` — exit 0 (Vite 7.11s; 42 assets; sitemap 226 URLs).
- `bun test tests` — 34 pass, 0 fail, 854 expects.
- Local preview (`vite preview`, 127.0.0.1:4319):
  - `/health` 200.
  - 9 POSTs to `/api/ai` from one IP: first 8 reached handler and returned 503
    (no live AI key locally; safe non-configured response), 9th returned 429
    with `Retry-After: 60` and `{"code":"rate-limited"}`.

### Not yet fixed (must remain open)

- **Storage privacy (critical):** bucket remains public. A correct fix requires
  private storage, signed/published media access and migration of existing
  stored public URLs; it was not applied without a reachable Supabase project
  to verify against.
- **Upload validation:** Editor video path and unused `file-upload.ts` not yet
  hardened or reconciled; video upload bucket policy/limit mismatch not fixed.
- **Other Phase 1 checks:** secrets/history scan report, full RLS review beyond
  source reading, and server-side upload validation not completed.
- **Phases 2–8:** sync conflict handling, editor/UI/UX redesign, template
  uniqueness audit, performance optimization, architecture refactor, browser/
  mobile/accessibility E2E testing and final QA remain open.

## Git

- This checkpoint commit: `security: add AI proxy rate limits and quotas`
- Push target: existing `origin main` (no force push).
