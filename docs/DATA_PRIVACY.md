# Data Privacy and Security

This document describes how the Python data intelligence layer handles data and how it relates to the platform's privacy model.

## Data minimization

- Template analytics use catalog metadata only.
- Event validation keeps only the 17 whitelisted property keys from `PRODUCT_EVENTS` in `src/lib/product-analytics.ts`.
- Any other property key (for example `email`, `phone`, `guestName`, `token`, `message`) is dropped and counted as `unexpected-prop-key`.
- Strings are whitespace-normalized and cut to 48 characters. Only strings, numbers, and booleans are kept.
- Search query text is never collected by the client and is never expected by Python. `search_used` carries only route-level context.
- The client stores product events in browser `localStorage` (`taklifnoma.analytics.v1`, max 300 records). Remote sending happens only if `VITE_ANALYTICS_URL` is configured.

## Aggregation

- Reports contain counts, rates, and template IDs only.
- Session IDs are used internally for funnel counting and are not written to `reports/data-intelligence.json` or `.md`.
- No individual guest record appears in any Python output.
- Event quality samples include only the record index, issue type, and a short detail for the event name or invalid field. Unexpected prop key names are counted as issue type only; their values are discarded.

## RSVP and guest privacy

- Guest and RSVP data live in Supabase tables (`guests`, `rsvps`) behind Row Level Security.
- This toolkit does not query Supabase and does not include RSVP guest data.
- Any future RSVP summary must be aggregate only (counts by answer or day), never per-guest rows.
- `invitation_views` rows intentionally exclude IP address and user agent.

## Access and security boundaries

- Python runs locally with read access to repository files and any export file the operator supplies.
- No cloud credentials are read, printed, or stored by this toolkit.
- The toolkit does not use a Supabase service role key and cannot bypass Row Level Security.
- The catalog export script `tools/export_template_catalog.mjs` reads only template metadata and video mapping from local TypeScript files. It makes no network requests.
- No secrets belong in event export files. If an export contains unexpected fields, the validator drops them, but best practice is to sanitize before sharing the file.

## Retention

- Generated reports in `reports/` describe one run. They contain no personal data.
- Event export files are not created or retained by the toolkit. If an operator saves one, it is their responsibility to delete it when no longer needed.
- Recommended retention for future server-side product events: keep only aggregates longer than needed for reporting; set a documented short retention for raw events, for example 90 days. This is a recommendation, not an implemented server policy.

## User consent

- The local event store and optional beacon are part of the existing product analytics design. Any change to event collection, including search terms, needs an updated privacy description before collection starts.
- No new collection was added in this work.

## Row Level Security

Row Level Security policies stay in Supabase migrations and are unchanged. Verification of live RLS was not possible here because no database credentials exist in this environment. See existing security reports for static SQL checks; `tools/admin_ops.py` also checks admin RPC consistency against migrations.

## Testing privacy behavior

Tests verify that:

- Unknown personal-looking props (`email`, `guestName`) are removed before analysis.
- Aggregate output does not contain session IDs or personal values.
- Unexpected prop keys cause the events CLI to exit with code 1, flagging a data-quality or privacy review need.
