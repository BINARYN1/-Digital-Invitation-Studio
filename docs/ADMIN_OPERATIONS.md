# Admin Operations — Digital Invitation Studio

Date: 2026-12-22
Scope: the Python admin operations tool, the media factory tie-in, and how to run these checks.

## 1. What was added

`tools/admin_ops.py` — local, read-only admin operations checks with JSON and Markdown output.

It does **not** connect to Supabase, does **not** require credentials, and does **not** print secret values.

## 2. Commands

```
python tools/admin_ops.py health
python tools/admin_ops.py templates
python tools/admin_ops.py media
python tools/admin_ops.py consistency
python tools/admin_ops.py report
python tools/admin_ops.py audit-log --list
python tools/admin_ops.py audit-log --actor ops --action template_update --target minimal-1 --result ok
```

With Pillow features or inside the venv, use `.venv-media/Scripts/python.exe` on Windows.

Exit codes: 0 ok, 1 a check returned `fail` (or a summary has broken references), 2 invalid input.

## 3. Health checks (every one actually runs)

`health` ran these checks on the real repository:

| Check | State | Real detail |
|---|---|---|
| Python runtime | ok | Python 3.12.10 |
| Node tooling | ok | node and npm found |
| Frontend build output | ok | `dist/index.html`, `dist/sitemap.xml`, `dist/sw.js` exist |
| Template registry and assets | ok | 211/211 valid, 0 missing |
| Asset references | ok | 38 unique refs, 0 broken, 3 unreferenced |
| Admin RPC definitions (static) | ok | 10 calls in `src/lib/admin.ts`, 0 missing in migrations |
| Server-side admin audit log | warn | no audit table or function found in `supabase/migrations` |
| Supabase client configuration | ok | keys present (values not shown) |
| AI proxy configuration | ok | key or endpoint variable present (values not shown) |
| Pillow | ok | installed in `.venv-media` |
| ffmpeg | warn | not found in PATH |
| Media factory report | ok | `reports/media-report.json`: 9 findings, 0 blocking |

Summary: **10 ok, 2 warn, 0 fail**.

The checks are local and static only. No live database, storage or provider call was made.

## 4. Template and media management data

- `templates` reuses `tools/media_factory/templates.py`: template ids, categories, video mapping, asset existence.
- `media` reuses the media factory inventory, reference scan and quality rules: inventory size, duplicate groups, broken references, findings, largest files.
- No media file is deleted or moved. No template data is rewritten.
- Thumbnail and optimization commands stay in `tools/media.py`; they write only to the gitignored `reports/media-factory/` folder.

## 5. Reports written

`python tools/admin_ops.py report` writes:

- `reports/admin-ops.json` — all local checks in machine-readable form
- `reports/admin-ops.md` — readable summary

## 6. Local operator audit trail

`audit-log` appends a JSON line to `reports/admin-audit-log.jsonl` (gitignored):

```json
{"id":"AUD-0001","at":"2026-12-22T…+00:00","actor":"ops","action":"template_update","target":"minimal-1","result":"ok"}
```

Rules enforced by the tool: required fields, max 200 characters, newlines/tabs removed, one JSON object per line.

**This is a local file, not a server audit log.** It has no role-based access control and does not record actions taken in the web admin. A server-side audit log is a gap (see `docs/ADMIN_SECURITY.md`).

## 7. Background services

No Celery, Redis or scheduler was added. The workload does not need it:

- the checks finish in about a second
- they run on demand or in CI
- the media factory's ~1.5 s test suite does not justify a queue

No FastAPI admin service was added. Admin data already goes through Supabase RPCs guarded in the database.

## 8. Operational procedure

1. Run `npm run build` if the frontend changed.
2. Run `python tools/media.py report` to refresh media data.
3. Run `python tools/admin_ops.py report`.
4. Review warn items (`admin_audit_sql`, `ffmpeg`) and the media findings table.
5. Apply SQL migrations only through the normal Supabase process; this tool never applies SQL and was not able to test SQL against a live database.

## 9. Not done

- no live admin dashboard check against Supabase
- no server-side audit log migration
- no role/status management UI
- no media management tab inside the React admin
- no scheduled background summarization
