# Monitoring and Health Checks

Date: 2026-12-24. This describes what exists now. No external monitoring service is connected.

## Health endpoints

| Endpoint | Handler | Behavior | Verified |
|---|---|---|---|
| `GET /health` | `api/health.ts` via `vercel.json` rewrite | 200 `{"status":"ok"}`; `HEAD` supported; other methods 405; `Cache-Control: no-store` | PASS locally |
| `GET /health/ready` | `api/health/ready.ts` via rewrite | 200 `{"status":"ready"}` only when server Supabase URL/key exist and `/auth/v1/health` answers within 3 s; otherwise 503 `{"status":"not_ready"}` with no internal details | Local 503 because server-only Supabase env is missing; live 200 NOT VERIFIED |

Local Vite dev/preview middleware serves the same handlers through `vite.config.ts` (`healthProbePlugin`). The health responses never include URLs, keys or stack traces.

## Client-side error handling

- `src/lib/errors.ts` normalizes errors, sanitizes context and redacts tokens, keys, passwords, emails and similar fields before logs.
- `src/lib/observability.ts` provides structured logs, error categories, correlation IDs, health-check wrappers and an alert model. External provider configuration (for example Sentry) is not verified.
- React error boundaries show a recoverable error page instead of stack traces.

## Recommended lightweight monitors

1. Uptime check on `/health` every 1 minute, alert after 2 consecutive failures.
2. Readiness check on `/health/ready` every 5 minutes, alert when 503 for 3 checks.
3. Vercel function errors and 5xx rate for `/api/ai`, `/api/og`, `/api/sitemap`, `/health/ready`.
4. Supabase logs for auth failures, database errors, storage 4xx/5xx and rate-limit errors.
5. Client errors: count by category without guest names, invitation content, tokens, emails or IP addresses.
6. Publishing and RSVP failure counts from existing product events and logs.

These are recommendations; none of the external alerting destinations is configured in this repository (NOT VERIFIED).

## Privacy rules

Never log passwords, access tokens, API keys, guest names/messages, invitation private content, emails or full URLs containing guest tokens. Log timestamps, request IDs, route names, status codes and sanitized error categories instead.

## Incident checks

- Confirm whether `/health` or `/health/ready` failed and since when.
- Check the last deployment and environment changes.
- Check Supabase status and project logs.
- Look for secret exposure and rotate affected keys immediately.
- Follow `docs/INCIDENT_RESPONSE.md`.
