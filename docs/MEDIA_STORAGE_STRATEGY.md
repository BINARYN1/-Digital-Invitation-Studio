# Media Storage Strategy — Digital Invitation Studio

Date: 2026-12-22
Scope: review of current media storage and a comparison of options. No storage migration was done.

## 1. Current storage (verified)

### Shipped public media

`public/` holds 41 media files, 64.0 MB total:

| Category | Files | Size |
|---|---:|---:|
| video | 10 | 30.0 MB |
| audio | 6 | 31.7 MB |
| image | 21 | 2.3 MB |
| icon | 4 | 22.8 KB |

These are served as static files from the site origin. `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html` and generated files also live there.

Source facts about caching (from `src/lib/pwa-audit.ts`):

- `/images/*` and `/posters/*` use stale-while-revalidate
- `/media/*` is marked as private media
- `/audio/*` is listed separately

### User uploads and cloud media

From the existing project docs (`docs/FILE-UPLOAD-STORAGE.md`):

- local blobs in IndexedDB with `media:<id>` references
- Supabase Storage bucket `invitation-media`
- path pattern `${userId}/${safeFilename}`

The Supabase bucket, RLS policies and live upload behavior were not verified here (no live credentials). Treat those as documented, not re-tested in this phase.

## 2. Options compared

| Option | Fit | Strengths | Limits |
|---|---|---|---|
| Keep shipped media in `public/` | Good for current shipped assets | simple, same-origin, no new service, works with the existing service worker | bundle deploy size grows; no per-file image transformation without extra work |
| Supabase Storage | Good for user uploads and private media | already part of the stack; owner paths; signed/private access concepts documented | not for large public catalog media; live behavior not verified here |
| Separate object storage | only if media volume or delivery needs grow | scalable delivery and storage | adds a provider, credentials and migration work |
| CDN in front of static media | only with measured need | can reduce latency for large files | no CDN configuration was verified in this repo; questions of cache invalidation and cost must be settled first |

No cost figures or CDN settings are stated here because none were verified.

## 3. Decision for this phase

No storage migration. Reasons:

- local assets already work and no observed failure requires a move
- 64 MB of shipped media is manageable, and 61.7 MB of it is video and audio that load on demand
- user media already has a documented Supabase Storage plan
- moving storage without measurements would add risk and complexity

## 4. Practical improvements before any migration

1. Use the WebP copies from the image optimizer after visual review.
2. Keep large video and audio lazy where the UI already does so; do not preload them.
3. Review the 11.4 MB desktop intro video and the three 5 MB+ audio tracks before considering new hosting.
4. Remove or relocate the three unreferenced images only after checking for dynamic use.
5. Confirm cache headers on the host for `/media/` and `/audio/`.

## 5. Security and privacy rules

- public shipped assets stay public
- private user uploads must remain behind Supabase ownership and access rules
- never expose private uploads or guest information through public paths
- never add a second storage system without a migration plan and a clear benefit

## 6. Migration rule

If a move is needed later:

1. measure the real problem first (size, load time, cost, or limits)
2. write a migration plan covering paths, references and rollback
3. copy files without deleting originals until verification passes
4. re-run `python tools/media.py report` after the move
5. do not bypass existing Supabase policies
