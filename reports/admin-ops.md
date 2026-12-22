# Admin Operations Report

Generated: 2026-12-22T20:16:48+00:00
Tool: `python tools/admin_ops.py report`

Local and static checks only. No cloud admin metric is shown because no live database was queried.

## Health checks

Summary: **10 ok**, **2 warn**, **0 fail**

| ID | Check | State | Detail |
|---|---|---|---|
| python | Python runtime | ok | Python 3.12.10 |
| node_tooling | Node tooling | ok | node and npm found |
| frontend_build | Frontend build output | ok | dist/index.html, dist/sitemap.xml, dist/sw.js exist |
| templates | Template registry and assets | ok | 211/211 valid, 0 missing assets |
| references | Asset references | ok | 38 unique refs, 0 broken, 3 unreferenced |
| admin_rpc_sql | Admin RPC definitions (static) | ok | 10 admin RPC calls in src/lib/admin.ts, 0 missing in migrations |
| admin_audit_sql | Server-side admin audit log | warn | no admin audit-log table or function found in supabase/migrations |
| supabase_env | Supabase client configuration | ok | VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY present (values not shown) |
| ai_env | AI proxy configuration | ok | Server AI key or AI endpoint variable present (values not shown) |
| pillow | Pillow (image optimization) | ok | installed in this Python environment |
| ffmpeg | ffmpeg (video processing) | warn | not found in PATH |
| media_report | Media factory report | ok | reports/media-report.json: 9 findings, 0 blocking |

## Template management data

- Status: **pass**
- Templates: **211** (unique: 211); categories: **11**
- Video assets: **8**; video templates: **26**; image-based: **185**
- Valid templates: **211**; invalid: **0**; missing assets: **0**

## Media management data

- Files: **41**; size: **64.0 MB**; corrupt: **0**; duplicate groups: **0**
- References: 38 unique, 0 broken, 3 unreferenced
- Quality findings: 9 total, 0 blocking (critical: 0, high: 0, medium: 1, low: 5, info: 3)

| Largest file | Size |
|---|---:|
| public/media/intro-desktop.mp4 | 11.4 MB |
| public/audio/uzbek-heritage.mp3 | 8.1 MB |
| public/media/intro-mobile.mp4 | 7.4 MB |
| public/audio/wind-leaves.mp3 | 6.2 MB |
| public/audio/old-letter.mp3 | 5.5 MB |
| public/audio/wedding-orchestra.mp3 | 4.5 MB |
| public/audio/wedding-harp.mp3 | 4.3 MB |
| public/audio/a-new-life.mp3 | 3.0 MB |
| public/media/intro-desktop.webm | 3.0 MB |
| public/media/phones/phone1.mp4 | 1.9 MB |

## Admin client / SQL consistency (static)

- Admin RPC calls in `src/lib/admin.ts`: **10**
- RPC names: `admin_archive_template`, `admin_daily_activity`, `admin_invitations`, `admin_migrate_template`, `admin_overview`, `admin_rsvp_feed`, `admin_update_template`, `admin_upsert_category`, `admin_users`, `invitation_analytics`
- Missing SQL definitions: **0**
- Server-side audit log SQL present: **no**

## Scope limits

- Live Supabase connectivity, RLS enforcement and cloud admin metrics were not checked.
- The local operator audit trail (`reports/admin-audit-log.jsonl`) is a file on this machine, not a server audit log.
