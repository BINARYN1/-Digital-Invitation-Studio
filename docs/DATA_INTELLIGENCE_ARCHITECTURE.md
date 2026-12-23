# Data Intelligence Architecture

This document describes the Python data intelligence layer for Digital Invitation Studio (prompt 21).

## Principles

1. Use only data that exists. If data is missing, say so. Do not fill gaps with sample metrics.
2. Keep analytics aggregate and non-personal. Never output guest records, emails, or session IDs in reports.
3. Start with reliable reporting and simple rules. Do not add machine learning without enough data.
4. Prefer standard-library Python. The toolkit needs no third-party Python package.
5. Do not bypass Supabase Row Level Security. The Python tools do not connect to Supabase at all today.

## Data sources inspected

| Source | Location | Available in this environment | Used by Python |
|---|---|---|---|
| Template catalog | `src/lib/templates/catalog.ts`, `families.ts` | Yes (211 templates) | Yes, through `reports/template-catalog.json` export |
| Registered template IDs | `src/lib/templates/sitemap-paths.json` | Yes (211 IDs, matches catalog export) | Yes, for consistency checks |
| Video template mapping | `src/lib/video-mapping.ts` | Yes (26 video templates) | Yes, in catalog export |
| Database schema | `supabase/migrations/0001`–`0005` | SQL files only; no live database | No direct query; table names checked statically |
| Invitations | table `invitations` (`template_id`, `status`, `published_at`) | Not connected | No; needs a cloud export |
| RSVP records | table `rsvps` (`answer`, `seats`) | Not connected; private | No; must stay private and aggregated |
| Invitation views | table `invitation_views` (`device`, `viewed_at`, no IP) | Not connected | No; needs a cloud export |
| Product events | browser `localStorage` key `taklifnoma.analytics.v1` (max 300 events) | No export file exists | Yes, when an export JSON file is supplied |
| Optional analytics beacon | `VITE_ANALYTICS_URL` | Not configured here | No |

Missing data is stated in the report. The migrations define no server table for product events. Search text is never stored by the client, so search phrase analysis cannot run.

## Module layout

```
tools/
  export_template_catalog.mjs     Bun export of the real TEMPLATES list
  data_intel.py                   CLI entry point
  data_intel/
    __init__.py
    catalog.py                    Load catalog, summaries, complexity rule
    events.py                     Validate events, funnel, segments, aggregates
    recommend.py                  Explainable rule-based recommender
    forecast.py                   Guarded linear-trend estimates
    report.py                     Combined report, availability, data quality
    cli.py                        Argument parser and commands
    tests/test_data_intel.py      27 isolated tests
reports/
  template-catalog.json           Generated real catalog snapshot (211 templates)
  data-intelligence.json/md       Generated report
```

The scripts `tools/admin_ops.py` and `tools/media.py` stay separate. They cover admin and media checks; this package covers data intelligence.

## Data flow

1. `bun tools/export_template_catalog.mjs` imports the real `TEMPLATES` array and writes `reports/template-catalog.json`.
2. `catalog.py` reads that export and `sitemap-paths.json`. If the export is absent, it falls back to regex parsing of TypeScript seed objects. The fallback cannot read template-literal-generated IDs, so the report states the source and lists missing IDs.
3. An optional product events JSON export goes to `events.py`. It validates records, removes duplicates, drops non-whitelisted props, then computes aggregate metrics.
4. `recommend.py` scores catalog metadata for given filters and returns reasons for each template.
5. `forecast.py` returns a linear estimate only when the data passes strict sufficiency rules. Otherwise it returns `insufficient-data` and no predictions.
6. `report.py` combines these pieces. Missing inputs become explicit "not run" or "absent" statements.

## Technology choices (Phase 02)

Investigated: Pandas, NumPy, Pydantic, SQLAlchemy, FastAPI, scheduled processing.

Decision today: use Python 3.12 standard library only (`json`, `re`, `datetime`, `collections`, `argparse`, `unittest`).

Reason:

- The template catalog has 211 records and the browser keeps at most 300 events per visitor. Loading them in memory is safe and fast.
- There is no server-side analytics store and no live database connection in this environment. SQLAlchemy and FastAPI would add infrastructure without real data behind it.
- No scheduled job exists. Running the CLI by hand or in CI is enough for now.

Reconsider when:

- Event volume reaches hundreds of thousands of rows: add streaming line-delimited input or chunked SQL reads, and move aggregation into SQL.
- The server starts storing analytics events: use SQLAlchemy against a read-only role, or psycopg with parameterized queries.
- Multiple consumers need live data: add a small FastAPI service with Pydantic response schemas and pagination.
- Scheduled summaries become useful: a cron or CI job can run `report` and compare trends over time.

Pandas and NumPy are not installed in `.venv-media`. That virtual environment exists for media work and only includes Pillow.

## Recommendation design

The Python recommender mirrors `src/lib/template-recommendation.ts`:

- Weights: category 30, style 20, video 15, 3D 15, photo 10, featured 10, color 10, complexity 10.
- Complexity rule: `len(traits) + 3 if threeD != none + 2 if video`; up to 4 simple, up to 7 moderate, else complex.
- Fallback returns featured templates when no preferences exist or nothing matches.
- Each result lists reasons with weights.

See `docs/RECOMMENDATION_ENGINE.md`.

## Forecast design

A linear trend estimate needs at least 14 days of range and at least 7 active days. Otherwise the tool refuses to predict. Results are labelled estimates with caveats. See `docs/PREDICTIVE_ANALYTICS.md`.

## Admin analytics integration (Phase 09)

The existing React admin dashboard (`src/pages/Admin.tsx`) already reads live server RPCs from `supabase/migrations/0002_admin_analytics.sql`. This work adds no new dashboard panels and no new RPCs. Reasons:

- No server product-event table exists, so search trends, funnels, and recommendation performance would be empty or fake.
- The Python layer has no cloud credentials here. Adding a UI that reads generated local reports would need a new data path and was not required to make the pipeline usable.
- Duplicate dashboard sections were explicitly discouraged.

Use the generated `reports/data-intelligence.md` for current catalog insights. When a server event table and export exist, an admin panel can read aggregated views built on them.

## What is not verified

- No live Supabase connection was made. Cloud auth, RLS, cloud admin queries, invitation counts, RSVP totals, and storage growth are unverified.
- No real product events export exists in this environment. Funnel output was tested only with synthetic test fixtures, not real user activity.
- The admin UI was not changed and was not reviewed in a browser.
