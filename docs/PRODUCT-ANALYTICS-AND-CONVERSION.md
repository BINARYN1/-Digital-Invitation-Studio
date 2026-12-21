# Product Analytics and Conversion Funnel

Date: 2026-12-21
Module: `src/lib/product-analytics.ts`
Tests: `tests/product-audits.test.ts` → `product analytics privacy and funnel`

## What is implemented

A privacy-conscious visitor funnel that records fixed, non-personal events:

| Event | Where it fires |
|-------|----------------|
| `home_visit` | Route analytics on `/` |
| `hero_cta_click` | Homepage hero buttons (`target`: `catalog` / `sample`) |
| `catalog_visit` | Route analytics on `/shablonlar` and `/kategoriya/:id` |
| `category_select` | Catalogue category chips (category id only) |
| `search_used` | Catalogue search after typing pauses (the words are never sent) |
| `filter_used` | Style, tone, font, sort and clear filters (`filter`, `value`) |
| `template_view` | Route analytics on `/shablon/:id` |
| `template_preview` | Preview dialog opened from a catalogue card |
| `template_selected` | "Use this template" from catalogue or detail page |
| `editor_opened` | Route analytics on `/editor/:id` |
| `edit_started` | First edit in the editor |
| `preview_generated` | Preview button in the editor |
| `publish_attempted` | Publish button pressed (including validation failures) |
| `publish_completed` | Publish succeeded locally (cloud state recorded in props) |
| `share_action` | Public page share, editor copy link, editor QR download |
| `rsvp_interaction` | Guest submits RSVP |
| `invitation_view` | Route analytics on `/i/:slug` |
| `error_encountered` | `reportError()` — only `area`, `action`, `kind` |

## Privacy rules enforced in code

- **Whitelisted properties only** (`ALLOWED_PROP_KEYS`). Keys such as `name`, `email`, `phone`, `message`, `token`, `password` or `slug` are dropped in `sanitizeAnalyticsProps`.
- **Value limits**: strings are trimmed and capped at 48 characters; max 8 properties per event.
- **No IP, no fingerprint, no cross-site id.** The session id is random bytes in `sessionStorage` (see `src/lib/visitor.ts`).
- **Do Not Track / Global Privacy Control** disable tracking completely (`privacyBlocked()`).
- **Local-first**: events are kept in `localStorage` (`taklifnoma.analytics.v1`), capped at 300 records (oldest dropped). Nothing leaves the browser by default.
- **Optional remote sink**: only when `VITE_ANALYTICS_URL` is set to an `http(s)` URL does the module send each sanitized record with `navigator.sendBeacon` (or `fetch(..., { keepalive: true, credentials: 'omit' })`).
- **Never blocks the UI**: every storage, beacon and fetch call is wrapped in `try/catch`.

## Funnel and abandonment segments

`computeFunnel(events)` groups records by session and counts:

1. Visited the site
2. Browsed the catalogue
3. Viewed or previewed a template
4. Selected a template
5. Opened the editor
6. Started editing
7. Generated a preview
8. Attempted to publish
9. Published successfully

Each row includes the number of sessions, the share of all sessions, and the sessions lost compared with the previous step.

`summarizeSegments(events)` places every session in one bucket:

- `left_immediately` — only visited
- `browsed_only` — browsed/previewed, no selection
- `selected_only` — selected a template, did not edit
- `edited_not_published` — opened/edited the editor, did not publish
- `published` — completed publishing

Both functions are pure and covered by unit tests.

## How to read the data

Today there is no analytics dashboard wired into the Admin page. The data lives in the visitor's browser only, which is useful for testing and for a future first-party endpoint:

```js
// In the browser console on the site
JSON.parse(localStorage.getItem('taklifnoma.analytics.v1') || '[]')
```

To collect events centrally, deploy a small first-party endpoint that accepts `POST` JSON `{ events: [record] }` and set `VITE_ANALYTICS_URL` in the hosting environment. No provider is connected in this repository.

A future Admin "Funnel" tab can call `readProductEvents()` / `computeFunnel()` (local) or fetch the endpoint and pass records to the same pure functions.

## Limitations (not tested / not available)

- No real visitor data exists yet; all funnel output comes from tests or local browsing.
- No external analytics provider or warehouse is configured.
- Events are per browser profile, so clearing storage resets local history.
- `localStorage` is capped at 300 events; long-running local tests drop older events.
- Product analytics does not replace the existing invitation view/RSVP analytics (`invitation_views`, Admin panel, `ViewsPanel`).

## Opting out

- Browser: enable "Do Not Track" or Global Privacy Control, or run `setAnalyticsOptOut(true)` from `src/lib/product-analytics.ts` in the console (writes `taklifnoma.analytics.optout = '1'`).
- There is no visible Settings toggle yet; see "Remaining problems" in the final audit report.

## Update — round 2

- Funnel now ends with `shared` (`share_action`) after `published`.
- Dashboard publish and copy-link are instrumented.
- `share_action` is recorded only after a successful share/copy (public page, editor, dashboard).
- A/B infrastructure is prepared in `src/lib/experiments.ts`: deterministic per-session assignment, disabled unless `VITE_EXPERIMENTS=1`. No experiment is active or claimed as tested.
- Unit tests cover the added funnel step and experiment determinism/balance.
