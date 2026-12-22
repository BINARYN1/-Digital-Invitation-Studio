# Admin Analytics — Digital Invitation Studio

Date: 2026-12-22
Scope: real analytics metrics defined by the existing admin SQL functions, and what cannot be shown here.

All figures in this document describe **definitions from the SQL source**. No live metric value was read because no live Supabase database was available.

## 1. Where the numbers come from

| Function | Source tables | Output |
|---|---|---|
| `admin_overview(p_days)` | `profiles`, `invitations`, `guests`, `templates`, `categories`, `invitation_views`, `rsvps` | totals, daily points, template usage |
| `admin_daily_activity(p_days)` | `profiles`, `invitations`, `invitation_views`, `rsvps` | one row per day |
| `admin_users(p_search, p_limit)` | `profiles` + counts from invitations, views | user rows |
| `admin_invitations(p_search, p_limit)` | `invitations` + views, RSVPs | invitation rows |
| `admin_rsvp_feed(p_limit)` | `rsvps` + invitation title | recent responses |
| `invitation_analytics(p_id, p_days)` | `invitation_views`, `rsvps` | per-invitation daily metrics |

Date range in the UI: 7, 30 or 90 days (`p_days` is clamped in SQL between 1 and 365).

## 2. Metric definitions (kept distinct)

| Metric | Definition in SQL | Not to be confused with |
|---|---|---|
| Registered users | `count(*) from profiles` | page visitors |
| Admin accounts | `profiles where role = 'admin'` | active admins only? No — includes suspended admins |
| Suspended accounts | `profiles where status = 'suspended'` | deleted accounts (no deletion here) |
| Published invitations | `invitations where status = 'published'` | total invitations |
| Drafts | `invitations where status = 'draft'` | archived or private flag |
| Guests | `count(*) from guests` | RSVP responses |
| Page views | `count(*) from invitation_views where viewed_at >= from` | unique visitors |
| Unique visitors | `count(distinct coalesce(viewer_key, guest_id::text, id::text))` in range | registered users |
| RSVP submissions | `count(*) from rsvps where created_at >= from` | attending seats |
| Attending | `sum(seats)` for RSVPs with `answer = 'yes'` in range | RSVP submissions |
| New invitations | `invitations where created_at >= from` | total invitations |
| New published | `invitations where published_at >= from` | currently published total |
| Template usage | invitations grouped by `template_id`, per template | template count in catalog |

## 3. What the admin screens show

- **Overview:** totals cards, daily views chart, template usage list, range summary. Missing data shows an error or empty state, not a zero invented to fill space.
- **Analytics:** daily activity chart and a day-by-day table with new users, new invitations, published, views, unique views and RSVPs.
- **Users:** search and per-user invitation/published counts, views, last activity.
- **Invitations:** searchable row list with views, unique views, RSVPs, attending; per-invitation analytics modal.
- **RSVPs:** recent responses with name, answer, seats, message and time.

No growth percentages are generated in the code. The UI does not display fabricated comparisons.

## 4. Local catalog and media metrics (real, not customer analytics)

The Python tool `tools/admin_ops.py` produces local numbers from real project files:

- templates: 211 total, 211 unique, 211 valid, 11 categories, 26 video templates, 185 image-based
- video assets: 8; missing template assets: 0
- media: 41 files, 64.0 MB; 0 corrupt; 0 duplicate groups; 3 unreferenced image paths
- quality findings: 9 total, 0 blocking

These are catalog/media facts. They are not user, view or RSVP analytics.

## 5. Limits

- No cloud value (users, views, RSVPs, storage usage) is shown in this report because none could be queried.
- Storage usage per user is not defined in an admin RPC; the existing health check only verifies that the `invitation-media` bucket can be listed.
- Unique visitors depend on `viewer_key`, `guest_id` or row id fallback; this is a privacy-friendly approximation, not a cross-site identity.
- Historical trends, cohort retention and revenue analytics are not implemented.
- `admin_overview` aggregates all-time totals and range-scoped activity; the two are labelled separately in the UI.
