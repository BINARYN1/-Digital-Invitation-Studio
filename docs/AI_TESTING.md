# AI Testing

Date: 2026-12-24. This separates mocked automated checks from real-provider verification.

## What is tested automatically

`tests/security.test.ts` (mocked provider and environment):
- Rate limits per IP per minute and per IP per day.
- Per-account daily limits for verified accounts.
- Config defaults and bounded environment overrides.
- Client IP extraction from the first forwarded hop.
- `handleAiPost` returns HTTP 429 with `Retry-After` before calling the provider.
- Supabase account verification rejects invalid tokens.

`tests/infra.test.ts` and `tests/templates.test.ts`:
- Env validation and deployment checks.
- Template registry, recommendation inputs and preview invariants.

Source-level behavior in `api/_ai-core.ts` (code inspection, no dedicated live test in this pass):
- Rejects non-POST methods with 405.
- Allows only the configured origin (403 otherwise).
- Rejects malformed JSON (400), bodies over 32 KB (413), empty or long fields via truncation and validation.
- Returns safe errors for provider 401/403 (502), 429 (429), other HTTP errors (502), empty content (502), timeout (504), network failure (502).
- Never forwards provider response bodies or keys.

## What is NOT VERIFIED

- Real provider integration with a valid key, model and URL.
- Real Uzbek/Russian/English text quality from a live model.
- Live timeout behavior against the configured provider.
- Production rate limiting across serverless instances.
- Live prompt-injection resistance of a specific model.

## How to test with a real provider

1. Set server-only `AI_API_KEY`, `AI_MODEL` and `AI_API_URL` in the host or local server environment. Never use `VITE_` variables.
2. Check `GET /api/ai` returns `configured: true` without the key.
3. Run `npm run typecheck`, `bun test tests`, `npm run build` and `npm run security:scan`.
4. In the editor, generate text for a wedding and a corporate event. Confirm no invented names, dates or venues.
5. Rewrite a paragraph with a real name, date and address. Confirm facts stay unchanged and nothing changes until Apply.
6. Translate to each language and check names, apostrophes and punctuation.
7. Temporarily set an invalid key and confirm a safe error with manual editing still usable.

## Test honesty rule

Mocked tests prove input and error handling logic. They do not prove provider quality or availability. Report them separately.
