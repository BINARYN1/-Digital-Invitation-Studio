# Environment Variables

Date: 2026-12-24. Source of truth for names: `.env.example`, `.env.development.example`, `.env.production.example`. Never copy real values into this document.

## Public browser variables

These are compiled into the frontend bundle and visible to every visitor.

| Variable | Purpose | Required |
|---|---|---|
| `VITE_SITE_URL` | Canonical URL, sharing links, sitemap | Production recommended |
| `VITE_SUPABASE_URL` | Supabase project URL | Only for cloud mode |
| `VITE_SUPABASE_ANON_KEY` | Publishable/anon key | Only for cloud mode |
| `VITE_AI_ENDPOINT` | Optional AI proxy path or URL | No |
| `VITE_AI_MODEL` | Optional display model hint | No |
| `VITE_RSVP_ENDPOINT` | Optional external RSVP endpoint | No |

Never put a `service_role` key or `sb_secret_*` key in a `VITE_*` variable. The app rejects it, but it would already be public.

## Server-only variables

Set these in Vercel Project Settings or local `.env` for Vite dev/preview middleware. Never prefix with `VITE_`.

| Variable | Purpose | Required |
|---|---|---|
| `AI_API_KEY` / `OPENAI_API_KEY` | AI provider key | Only for AI assistant |
| `AI_MODEL` | Server model name | No (default `gpt-4o-mini`) |
| `AI_API_URL` | OpenAI-compatible base/full URL | No |
| `AI_RATE_LIMIT_IP_PER_MINUTE`, `AI_RATE_LIMIT_IP_PER_DAY`, `AI_RATE_LIMIT_ACCOUNT_PER_DAY` | In-memory rate limits | No |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Server-side Supabase access for OG/sitemap/health | Required for readiness |
| `SITE_URL` | Canonical server URL | Production recommended |

## Local, preview and production separation

- Local: `.env` is ignored by Git; only example files are tracked.
- Testing/CI: no production credentials are needed. Tests use synthetic keys and local browser storage.
- Preview: use a separate Supabase project or non-production keys. Do not point preview deployments at production data.
- Production: only production keys in the host environment. Rotate any key that ever appears in a commit, log or chat.

## Validation

```bash
npm run check:env -- --production   # validates names/URLs/key shape, prints only set/missing
npm run security:scan               # scans tracked files for secret patterns; never prints values
npm run deploy:check                # checks examples contain no real secrets
```

`check-env.mjs` rejects malformed URLs, half-configured Supabase settings, secret/service-role keys in public slots and unsafe server key shapes. It does not contact Supabase.

## Verified state

Running `npm run check:env -- --production` on this workspace passed. Missing values were reported as warnings for AI and server Supabase keys; no secret values were printed. Production host variables were NOT VERIFIED.
