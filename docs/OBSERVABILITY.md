# Error Monitoring, Logging & System Observability

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Monitoring Architecture

- Client-side observability module in `src/lib/observability.ts`.
- Structured logger with redaction.
- Error tracker with categories and severity.
- Alert manager with deduplication.
- Retry helper with exponential backoff.
- Service health check wrapper.
- Monitoring provider abstraction (none, console, sentry, opentelemetry).

## 2. Error Categories

`react_render`, `unhandled_exception`, `network`, `api`, `auth`, `database`, `media_upload`, `media_playback`, `invitation_editor`, `public_invitation`, `rsvp`, `publish`, `payment`, `build`.

## 3. Logging Conventions

- Levels: DEBUG(10), INFO(20), WARN(30), ERROR(40), FATAL(50).
- Required fields: timestamp, environment, category, operation, correlationId, component, data.
- Always redact: passwords, tokens, keys, cookies, sessions, JWTs, emails.
- Buffer cap: 500 entries.

## 4. Error Boundaries

| Area | Fallback actions |
|------|------------------|
| app | Reload, Go home |
| gallery | Retry, Reload |
| editor | Reload, Recover draft |
| publicInvitation | Retry, Contact host |
| mediaPreview | Retry, Use fallback |
| admin | Reload, Back |

## 5. Performance Metrics

LCP, INP, CLS, FCP, TTFB, API_RESPONSE, MEDIA_LOAD. Use real measurements.

## 6. Alert Thresholds

| Rule | Condition | Threshold | Window | Severity |
|------|-----------|-----------|--------|----------|
| crash-loop | error_count | 10 | 5m | critical |
| db-down | db_errors | 3 | 1m | critical |
| auth-failure | auth_errors | 5 | 1m | critical |
| storage-failure | storage_errors | 5 | 1m | warning |
| publish-failure | publish_errors | 5 | 1m | warning |
| api-error-rate | api_error_rate | 0.1 | 5m | warning |

Cooldown deduplication: 15 min.

## 7. Error Recovery

- `retryWithBackoff` with exponential backoff (max 3 attempts, 200ms base, 5s cap).
- `isTransientError` and `isPermanentError` helpers.
- Do not retry destructive or payment operations.

## 8. Environment Variables (manual)

- `VITE_SENTRY_DSN` — only if using Sentry.
- Never expose service-role keys in frontend bundles.

## 9. Incident Investigation

1. Find the error by category and time in the error tracker.
2. Use the correlationId to trace related logs.
3. Check service health for affected dependency.
4. Check recent deployments for changes.
5. Reproduce in a safe environment.

## 10. Known Limitations

- Monitoring provider is not connected by default (provider = console).
- Admin monitoring UI is not built.
- Real performance data collection needs a browser hookup.
- Server-side logging is not wired yet.
- Alerts need a real channel to send to.

## 11. Implementation

Files: `src/lib/observability.ts`, `docs/OBSERVABILITY.md`, `.agents/skills/observability/SKILL.md`.

## 12. Server health endpoints (2026-12-23)

Public health endpoints now exist for external monitoring:

- `GET /health` -> 200 `{"status":"ok"}` (liveness, no details).
- `GET /health/ready` -> 200 `{"status":"ready"}` or 503 `{"status":"not_ready"}` (checks server Supabase config and reachability; never exposes URLs, keys or errors).

Implemented in `api/_health-core.ts`, `api/health.ts`, `api/health/ready.ts`, with Vercel rewrites in `vercel.json` and local Vite dev/preview middleware in `vite.config.ts`. Monitors and alert setup are described in `docs/OPERATIONS_RUNBOOK.md`. No fake dashboard or fake metrics were added.