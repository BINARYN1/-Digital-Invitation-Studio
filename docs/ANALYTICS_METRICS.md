# Analytics Metrics

This document defines what the platform can measure now, what the Python tools calculate, and what remains unavailable.

## Metric rules

- Popularity is not success. A template with many previews may have few publications.
- Report rates with their denominator. A funnel rate uses sessions as the denominator.
- Never present synthetic fixtures as platform metrics.
- Keep guest-level RSVP data private.

## Catalog metrics (available now)

Source: `reports/template-catalog.json` exported from the real catalog. Current values:

| Metric | Value |
|---|---:|
| Registered and parsed templates | 211 / 211 |
| Categories | 11 |
| Palettes | 80 |
| Video templates | 26 |
| Image-based templates | 185 |
| Featured templates | 98 |
| 3D mode: envelope / book / none | 59 / 34 / 118 |
| Complexity: simple / moderate / complex | 106 / 88 / 17 |
| Templates with no style value | 103 |

Category counts: nikoh 126, fotiha 28, qiz-uzatish 9, sunnat 9, nahor-oshi 7, yubiley 7, bitiruv 6, korporativ 6, tugilgan-kun 5, beshik 4, boshqa 4.

These are supply metrics. They describe what the catalog offers, not user demand.

## Product event metrics (need an export file)

The client event list in `src/lib/product-analytics.ts` is mirrored in `tools/data_intel/events.py`.

18 events:

`home_visit`, `hero_cta_click`, `catalog_visit`, `category_select`, `search_used`, `filter_used`, `template_view`, `template_preview`, `template_selected`, `editor_opened`, `edit_started`, `preview_generated`, `publish_attempted`, `publish_completed`, `share_action`, `rsvp_interaction`, `invitation_view`, `error_encountered`.

17 allowed property keys:

`category`, `style`, `tone`, `font`, `sort`, `filter`, `value`, `target`, `templateId`, `area`, `kind`, `action`, `result`, `device`, `queued`, `route`, `source`.

### Computed aggregates

| Metric | Definition |
|---|---|
| Active sessions | Distinct `session` values in valid events |
| Event counts | Number of valid events by event name |
| Top template selections | Count of `template_selected` by `props.templateId` |
| Top template views | Count of `template_view` and `template_preview` by `props.templateId` |
| Filter usage | Count of `filter_used` grouped by `filter=value` |
| Search usage | Count of `search_used` events only |
| Publish results | Count of `publish_completed` by `props.result` |

### Funnel steps

The 10-step funnel uses session-level "reached at least one event" logic, matching `computeFunnel()`:

1. visited: `home_visit`, `catalog_visit`, `template_view`, `invitation_view`
2. browsed_catalog: `catalog_visit`, `category_select`, `search_used`, `filter_used`, `template_view`
3. previewed_template: `template_view`, `template_preview`
4. selected_template: `template_selected`
5. opened_editor: `editor_opened`
6. started_editing: `edit_started`
7. generated_preview: `preview_generated`
8. attempted_publish: `publish_attempted`
9. published: `publish_completed`
10. shared: `share_action`

Each step reports sessions, rate (sessions / total sessions), and dropped (previous step minus current, minimum 0).

### Session segments

Matching `segmentSession()`, evaluated in this order:

1. `published`: has `publish_completed`
2. `edited_not_published`: has `edit_started` or `editor_opened`
3. `selected_only`: has `template_selected`
4. `browsed_only`: has catalog browse events
5. `left_immediately`: none of the above

Funnel drop-off is measured. The reason for leaving is not known and must not be guessed.

### Popularity versus conversion

- Selection count shows interest. Preview count shows attention. Neither proves success.
- Publication is a stronger signal: a session is `published` only after `publish_completed`.
- To compare templates on conversion in the future, divide sessions that selected a template and reached `publish_completed` by sessions that selected that template. Current event props do not carry `templateId` on `publish_completed`, so this link is not measurable from client events alone. The server tables `invitations.template_id` and `invitations.status` can support it after an export.

## Server-side metrics defined in SQL (not queried here)

From `supabase/migrations/0001_init.sql`:

- `invitations`: `template_id`, `status` (`draft` / `published`), `published_at`.
- `rsvps`: `answer` (yes/no/maybe), `seats`.
- `invitation_views`: `invitation_id`, `guest_id` (nullable), `device`, `viewed_at`. No IP address and no user agent.

From `0002_admin_analytics.sql`: admin RPCs such as `admin_overview`, `admin_daily_activity`, `admin_invitations`, `admin_rsvp_feed`, and `invitation_analytics`. These are live admin data sources, not Python inputs.

These tables can support published invitation counts, RSVP summaries, and view counts. They were not queried because no live database credentials are available in this environment.

## Search intelligence limits (Phase 06)

The client records `search_used` but does not store typed words. Therefore Python cannot analyze:

- Common search phrases
- Empty-result searches
- Misspellings
- Language differences in queries
- Category mismatches between query and selected category

What can be analyzed today: how often search is used, on which route, and how many sessions use search and then select a template. Filter usage (`filter_used`) is available.

Safe future improvements, if the product chooses to collect search insights:

- Store only a normalized, case-folded short query and a result count, never guest or invitation data.
- Prefer client-side aggregation (for example top N normalized terms per day) over storing raw queries.
- Add an opt-in analytics description to the privacy page before collecting anything new.
- Keep query retention short and document it.

## Unavailable metrics in this environment

- Real template selections, previews, and editor starts (no event export exists).
- Published invitation counts, RSVP counts, and view counts (no cloud connection).
- Media storage growth history (only current local media inventory exists in `reports/media-inventory.json`).
- Recommendation click-through or conversion (no such events exist).
- Search phrases and zero-result searches (not stored).
