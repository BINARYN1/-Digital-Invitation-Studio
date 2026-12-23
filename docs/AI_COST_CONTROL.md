# AI Cost and Performance Control

Date: 2026-12-24. Costs are estimates from code, not provider invoices.

## Existing controls

- **One provider call per user action.** No automatic background calls, retries or polling. `getAiStatus` only alerts the editor if the provider is unavailable.
- **Small default model:** `gpt-4o-mini` unless `AI_MODEL` overrides it.
- **Output caps:** `max_tokens` depends on length and editing task; editing tasks get at least 700 tokens.
- **Input caps:** request body is limited to 32 KB at the proxy; fields are trimmed to fixed maximum lengths in `api/_ai-core.ts`.
- **Short prompts:** system prompt is assembled from a shared instruction set, one category brief and one task brief. Context fields are optional and bounded.
- **Rate limiting:** per-IP per-minute, per-IP per-day and authenticated-account per-day limits use `AI_RATE_LIMIT_IP_PER_MINUTE`, `AI_RATE_LIMIT_IP_PER_DAY` and `AI_RATE_LIMIT_ACCOUNT_PER_DAY`.
- **Timeout:** provider requests abort after the configured timeout, so a slow provider cannot hold a request open.
- **No personal-data enrichment:** only the fields the user is editing plus optional draft context are sent. No email, auth token, guest list, RSVP answers, analytics profile or IP is sent to the provider.
- **No caching of personal text:** responses use `Cache-Control: no-store`. Template recommendations are deterministic and local, so they cost nothing.

## Cost expectations

Each click sends a short prompt and at most a few hundred output tokens. At a small-model price this is a fraction of a cent per action. Exact cost is NOT VERIFIED because no live provider usage was measured.

## Recommendations before launch

1. Set daily limits below the planned monthly budget.
2. Use a small model for `fix`, `translate` and `rewrite`; use a stronger model only if quality tests justify it.
3. Review provider usage monthly and lower limits if abuse appears.
4. Keep rate limiting provider-side or shared across instances; the current in-memory limiter is per server instance (see limitations).

## Limitations

- In-memory rate-limit state resets on cold start and is not shared across serverless instances. Determined abuse can exceed limits. NOT VERIFIED in production.
- No token accounting or per-user billing quota exists in this repository.
- AI must stay optional; core editing, saving and publishing work without it.
