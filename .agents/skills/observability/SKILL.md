---
name: observability
description: Error monitoring, logging and system observability for Digital Invitation Studio. Covers structured logging, error tracking, redaction, error boundaries, performance metrics, alerting with deduplication, retry with backoff, service health checks, monitoring provider config.
---

# Error Monitoring, Logging & System Observability

## Purpose

Use this skill to understand and maintain the observability system for Digital Invitation Studio.

## When to use

- Adding error handling.
- Investigating production errors.
- Adding monitoring or alerts.
- Before production release.

## Structured Logging

- Levels: DEBUG, INFO, WARN, ERROR, FATAL.
- Fields: timestamp, environment, category, operation, correlationId, component, data.
- Redact sensitive data before logging.
- Never log passwords, tokens, keys, or private URLs.

## Error Tracking

- Categories: react_render, unhandled_exception, network, api, auth, database, media_upload, media_playback, invitation_editor, public_invitation, rsvp, publish, payment, build.
- Capture with component, area, severity, correlationId.

## Error Boundaries

- Areas: app, gallery, editor, publicInvitation, mediaPreview, admin.
- Fallback UI with recovery actions.
- Never show raw stack traces to users.

## Performance

- Metrics: LCP, INP, CLS, FCP, TTFB, API_RESPONSE, MEDIA_LOAD.
- Use real measurements.

## Alerting

- Rules with threshold and window.
- Deduplicate with cooldown.
- Only fire on configured channel.

## Error Recovery

- Retry transient errors with exponential backoff.
- Do not auto-retry destructive or payment operations.

## Service Health

- Services: database, auth, storage, email, payment, maps, media.
- Health check wrapper with latency.

## Monitoring Provider

- Providers: none, console, sentry, opentelemetry.
- DSN required for sentry/opentelemetry.
- Session replay must mask inputs.

## Common Mistakes

- Logging secrets.
- Fake metrics or sample incidents.
- Exposing stack traces.
- Infinite retry loops.
- Repeated alerts for one incident.

## Validation Checklist

- [ ] Logger levels and fields correct.
- [ ] Sensitive data redacted.
- [ ] Error categories and severity used.
- [ ] Error boundaries defined.
- [ ] Performance metrics recorded.
- [ ] Alerts deduplicated.
- [ ] Retry uses backoff and distinguishes errors.
- [ ] Service health checks work.
- [ ] Provider config validated.
- [ ] Docs updated.

## Related Files

- `src/lib/observability.ts`
- `docs/OBSERVABILITY.md`