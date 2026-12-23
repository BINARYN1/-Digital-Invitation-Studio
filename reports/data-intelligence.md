# Data Intelligence Report

Generated: 2026-12-23T17:33:55+00:00
Tool: `python tools/data_intel.py report`

This report uses real local data only. No cloud metric is shown because no live database was queried.

## Data availability

- Template catalog: available (reports/template-catalog.json)
- Cloud database: not connected in this environment (no live Supabase credentials)
- Tables defined in migrations: profiles, categories, templates, invitations, guests, rsvps, invitation_views
- Server product-event table: absent
- Product event storage: browser localStorage 'taklifnoma.analytics.v1'; optional VITE_ANALYTICS_URL beacon
- Events export supplied: no

## Template catalog data

- Source: **catalog-export**; parsed: **211** / registered: **211**
- Video templates: **26**; image-based: **185**; featured: **98**

| Category | Templates |
|---|---:|
| nikoh | 126 |
| fotiha | 28 |
| qiz-uzatish | 9 |
| sunnat | 9 |
| nahor-oshi | 7 |
| yubiley | 7 |
| bitiruv | 6 |
| korporativ | 6 |
| tugilgan-kun | 5 |
| beshik | 4 |
| boshqa | 4 |

## Template data quality

- Status: **pass**
- Missing metadata ids: **0**
- Unregistered parsed ids: **0**
- Unknown categories: **0**

## Product events analysis

Not run: no product events export was supplied. Use `python tools/data_intel.py events --file <export.json>`.
## Forecast

Not run: no events export was supplied.

## Recommendation example (real catalog, category=nikoh)

| Template | Score | Reasons |
|---|---:|---|
| A Journey Together (`story-a-journey-together`) | 40 | Matches the selected event category (nikoh).; Curated featured template. |
| Architectural Illustration (`hand-painted-architectural`) | 40 | Matches the selected event category (nikoh).; Curated featured template. |
| Asymmetric Editorial (`shapes-asymmetric-editorial`) | 40 | Matches the selected event category (nikoh).; Curated featured template. |
| Asymmetric Typography (`typo-asymmetric-typography`) | 40 | Matches the selected event category (nikoh).; Curated featured template. |
| Autumn Leaves (`season-autumn-leaves`) | 40 | Matches the selected event category (nikoh).; Curated featured template. |

## Missing data

- No product funnel event table exists on the server; funnel analysis needs an exported events file.
- Search phrases, empty-result searches and misspellings cannot be analyzed because typed words are not stored.
- Template selections/previews are not stored on the server; cloud usage must come from invitations.template_id and invitation_views.
- Storage growth and RSVP trend forecasts need real historical data.
