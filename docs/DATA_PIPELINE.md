# Data Pipeline

The pipeline turns local platform data into reports and recommendations with Python. It is offline and file-based today.

## Requirements

- Python 3.12 (stdlib only). `.venv-media/Scripts/python.exe` works and was used for verification.
- Bun, only to refresh the template catalog export from TypeScript.
- No database credentials are needed or used.

## Step 1: Export the real template catalog

```bash
bun tools/export_template_catalog.mjs
```

This imports `TEMPLATES` from `src/lib/templates/catalog.ts` and `VIDEO_TEMPLATE_IDS` from `src/lib/video-mapping.ts`, then writes `reports/template-catalog.json`.

Why an export is needed: some catalog seeds are built with template literals such as ``id: `arch-${i + 1}` ``. A regex parser cannot discover those IDs or their metadata. The export gives the true 211-template list. Run it again after any template catalog change.

Fields per template: `id`, `name`, `category`, `style`, `layout`, `palette`, `palette_name`, `font`, `photo`, `threeD`, `traits`, `featured`, `archived`, `video`.

## Step 2: Run commands

```bash
python tools/data_intel.py availability
python tools/data_intel.py catalog
python tools/data_intel.py recommend --category nikoh --video yes --limit 5
python tools/data_intel.py events --file path/to/events.json --from 2026-12-01 --to 2026-12-31
python tools/data_intel.py forecast --file path/to/events.json --metric template_selected --horizon 7
python tools/data_intel.py report
python tools/data_intel.py report --events path/to/events.json
```

Use `--json` on any command for machine-readable output. Use `--root <path>` to point at another repository root.

### Exit codes

| Code | Meaning |
|---|---|
| 0 | Success |
| 1 | Data-quality issue: invalid event records, unexpected prop key, or catalog mismatch |
| 2 | Usage or input error: missing file, invalid JSON |
| 3 | Forecast refused because data is insufficient |

## Event export format

The input is a JSON array, or an object `{ "events": [...] }`. Each record follows `ProductEventRecord` in `src/lib/product-analytics.ts`:

```json
{
  "event": "template_selected",
  "at": "2026-12-01T10:01:00+00:00",
  "session": "session-id",
  "props": { "templateId": "lux-editorial-1", "category": "nikoh" }
}
```

There is no built-in cloud export. Today product events live only in each browser's `localStorage` (`taklifnoma.analytics.v1`, maximum 300 records). An export file must be produced from that store or from a future server endpoint. Typed search text does not exist in the store.

## Validation rules (Step 3)

`validate_events()` applies these rules in order:

1. Record must be an object. Else issue `invalid-record`.
2. `event` must be in the 18 known `PRODUCT_EVENTS`. Else issue `unknown-event`.
3. `at` must parse as ISO 8601. Naive times are treated as UTC. Else issue `invalid-timestamp`.
4. `session` must be a non-empty string. Else issue `missing-session`.
5. `props` must be an object if present. Keys outside the 17 allowed keys are dropped and counted as `unexpected-prop-key`. Strings are whitespace-normalized and cut to 48 characters. Only string, number, and boolean values are kept.
6. Exact duplicates (same event, second-resolution UTC time, session, and clean props) are removed and counted as `duplicate-event`.
7. Optional day range (`--from`, `--to`, inclusive UTC) removes events outside the range. Excluded events are counted separately from invalid events.
8. Invalid records and duplicates are separated. Unusual but valid events are not rejected.

Valid records only are passed to analysis. Samples contain the record index, issue type, and a short detail. They do not repeat arbitrary prop values.

## Aggregation

`analyze_events()` computes:

- Event counts by name.
- Session count, first and last day, active days.
- 10-step funnel and 5 session segments (same rules as `computeFunnel()` and `segmentSession()` in TypeScript).
- Top template selections (`template_selected` props `templateId`), top template views/previews (`template_id` prop).
- Filter usage (`filter=value`), selected categories, hero CTA targets, share sources, publish results.
- Search usage: count of `search_used`; query text is marked unavailable.

`reports/data-intelligence.json` and `.md` are written by `report`.

## Memory and scale

- Current exports are small: the browser caps storage at 300 events per visitor, and the catalog has 211 rows. Holding them in Python lists is safe.
- Large future exports (hundreds of thousands of records) should not be loaded as one JSON array. Move aggregation into SQL views with pagination and incremental date filters, or add streaming JSON-lines parsing in `validate_events()`.
- `catalog.py` reads only the exported JSON snapshot and the sitemap ID list. It does not scan media files.
- No caching layer, Redis, or message queue is used. There is no measured need.

## Data quality checks

`report.py` checks the catalog for:

- Registered IDs missing metadata (`DQ-001`).
- Parsed IDs not present in `sitemap-paths.json` (`DQ-002`).
- Template categories absent from `CATEGORIES` (`DQ-003`).

Event quality counts come from validation. The report marks catalog quality as `pass` only when no issue exists. Current real result: `pass`, 211/211 templates, 0 issues.

## Refresh workflow

1. Change templates in `src/lib/templates/catalog.ts`.
2. Run `bun tools/export_template_catalog.mjs`.
3. Run `python tools/data_intel.py catalog` and `python tools/data_intel.py report`.
4. Run `.venv-media/Scripts/python.exe -m unittest discover -s tools/data_intel/tests`.

Do not edit `reports/template-catalog.json` by hand.
