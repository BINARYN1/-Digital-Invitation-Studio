# Independent Quality Audit Report — Digital Invitation Studio

Date: 2026-12-23
Starting commit: `2edd8e2`
Method: source inspection, adversarial Playwright scripts, automated Chromium tests, static checks.
Not a certification. No physical devices, live Supabase, Vercel or AI provider were available.

## Issue summary

| Severity | Found | Fixed in this pass | Open |
|---|---:|---:|---:|
| Critical | 2 | 0 | 2 |
| High | 6 | 3 | 3 |
| Medium | 7 | 3 | 4 |
| Low | 4 | 1 | 3 |

### Critical (open)
1. **Public media bucket**: `supabase/migrations/0001_init.sql` creates
   `invitation-media` with `public = true` and a public read policy on every
   object. Draft images and videos are readable by URL if known. Requires a
   private bucket, signed/published access and migration of stored public URLs;
   cannot be applied safely without a reachable Supabase project.
2. **Cloud synchronization conflict handling** (`src/state/StudioContext.tsx`,
   `src/lib/remote.ts`): no per-record version/updated-at conflict check. Offline
   edits from two devices can overwrite each other. Requires live Supabase tests
   and a version or merge policy.

### High
1. **Published invitations had no republish action** (fixed). The toolbar
   replaced Publish with Unpublish after first publication; `hasUnpublishedChanges`
   existed but was unused. Added changed-content indicator and "Update published"
   in the toolbar, Share tab and readiness dialog, with uz/ru/en labels and a
   regression test. Republish increments snapshot version while keeping the slug.
2. **Undo/redo hidden on phones** (fixed). `app.css` hid `.editor__history` below
   900px with no touch alternative. Restored visible 40px touch buttons on mobile,
   allowed toolbar wrapping, and tested undo/redo, reload persistence and 320px
   overflow.
3. **Open redirect risk in `/api/og`** (fixed). Browser redirect used the absolute
   canonical URL built from `x-forwarded-host` when `SITE_URL` was missing.
   Redirect is now always same-origin (`/i/<slug>`), host headers are shape-checked,
   and 7 unit tests cover escaping, noindex caching, 404/502 and spoofed hosts.
4. **Public storage architecture** — see Critical #1.
5. **Upload security gap** (open): `src/lib/file-upload.ts` is unused and has
   RIFF/MP4 magic-byte bugs; Editor video upload checks only browser MIME/size.
   Storage bucket allows 5 MB images only, which conflicts with the 60 MB video UI.
6. **Existing gradients violate the no-gradient rule** (open, high visual/design
   debt): 126 matching lines across 20 stylesheets (including `vintage-tv.css`,
   `unusual-shapes.css`, `immersive.css`, `families.css`, `heritage.css`,
   `home.css`, `cinematic*.css`, `experience.css`). Some are decorative textures
   or masks in template stylesheets. They were not bulk-replaced without
   per-template visual QA. No new gradients were added.

### Medium
1. **Dashboard/editor share links used draft slug** (fixed): `publicUrl`,
   Share-tab slug and dashboard copy/open-live links now use `publishedSlugOf`.
2. **Hardcoded Uzbek in Guests page and editor** (open): guest form labels,
   placeholders, check-in labels, QR delete labels and ICS flash messages bypass
   `tr()` and stay Uzbek in RU/EN. `i18n-pages.ts` has the tuple structure needed
   to localize them.
3. **Template quality matrix not built** (open): registry tests confirm 211 unique
   IDs/opening mapping, but no per-template visual/duplication audit was done in
   this pass. Do not treat all 211 as visually verified.
4. **Cloud/RLS/RSVP security unverified live** (open): SQL policies reviewed in
   source only; no database instance was reachable.
5. **Social preview not live-verified** (open): `/api/og` and Vercel crawler
   rewrite exist and are unit-tested, but a real Telegram/WhatsApp crawl could not
   be performed. Client-side meta tags alone are not proof of crawler support.
6. **Telegram/social preview uses `/api/og` only on Vercel** (limitation):
   local preview serves generic SPA HTML.
7. **Important pages not fully screen-reader tested** (open): a custom audit found
   0 unnamed buttons/links, 0 unlabeled inputs, 0 missing alt attributes and 0
   duplicate IDs on 8 public pages plus the editor, but no axe or screen reader run.

### Low
1. Unused `file-upload.ts` module remains (related to upload gap above).
2. Dead `hasUnpublishedChanges` helper is now wired into the editor.
3. Some UI copy mixes hardcoded Uzbek and translated labels.
4. No Lighthouse/field performance measurement was executed in this pass.

## Verified checks after fixes

- `bun test tests`: **41 passed, 0 failed** (4 files, 883 expects), including 7 new `/api/og` tests.
- `npm run typecheck`: exit 0.
- `npm run lint`: exit 0, 0 errors, 13 existing hook warnings.
- `npm run build`: exit 0 (Vite 11.70s, 42 assets, sitemap 226 URLs).
- Chromium Playwright: **11 passed, 0 failed** (7 device + 4 new regression tests).
- `python tools/device_qa.py --self-test`: OK.
- Not run: full Firefox/WebKit projects (missing `nss3.dll` / WebKit download failure).

## Regression coverage added (`e2e/regression.spec.ts`)

1. Mobile undo/redo visibility, Unicode/emoji name persistence across reload,
   template switch preserving host content, 320/390/768 editor overflow.
2. Publish → edit draft stays hidden on live page → "Update published" increments
   snapshot version → public page shows new content with the same slug.
3. Very long Cyrillic/emoji names and venue do not overflow public invitation at
   320–1440px.
4. Guest add, duplicate rejection, persistence, publish and personal guest link
   (`/i/<slug>/g/<token>`) shows guest name.

## Remaining external dependencies / unverified

- Live Supabase: storage privacy fix, RLS policies, RSVP cloud path, cloud sync
  conflict recovery, database constraints.
- Vercel deployment: crawler rewrite and live Open Graph preview.
- Firefox (missing `nss3.dll`), WebKit (download failed on this machine), Edge,
  Safari, Samsung Internet, iOS/Android physical devices.
- Real video/audio codecs and autoplay behavior; tests block media intentionally.
- Lighthouse and physical low-end hardware performance.

## Phase 2 update — product, UX and access pass

- **Guest management localization (fixed):** All visible strings in
  `src/pages/Guests.tsx` now use `src/lib/i18n-pages.ts` in Uzbek, Russian and
  English: table headers, form labels/placeholders, door check-in, answer tags,
  device labels, public link, QR dialog and CSV headers. Relative times and
  check-in times now use the active language (`relativeTime(..., language)`,
  `formatClock(..., language)`) instead of fixed Uzbek formatting.
- **Editor localization (fixed):** Calendar export errors and success messages
  and the "Export ICS" label now use translations.
- **Editor accessibility (fixed):** The six editor tabs now expose
  `role=tablist`, `role=tab`, `aria-selected`, `aria-controls`, matching
  `role=tabpanel` and `aria-labelledby`. Arrow keys still move between tabs.
- **New regression test:** English guest page labels and editor tab keyboard
  semantics are covered in `e2e/regression.spec.ts`.
- **Gradients (still open):** Current scan finds **142 CSS lines containing
  `gradient` across 30 stylesheets**. They were not removed because each template
  needs visual review and a solid-colour replacement. No new gradients were
  added in this pass.
- **Verified after Phase 2:** typecheck exit 0; lint 0 errors / 13 existing hook
  warnings; build exit 0; `bun test tests` 41 passed; Chromium Playwright
  12 passed (7 device + 5 regression). No visual screenshot review was done.

## Phase 3 update — template factory pass

- **Validator summary bug (fixed):** `validateAllTemplates()` reported both
  `valid` and `invalid` as `results.size` (211/211). It now counts real results:
  211 valid, 0 invalid.
- **Automated template invariants (new):** `tests/templates.test.ts` checks all
  211 templates for unique ids and recipes, valid categories/fonts/layouts,
  existing local photos/posters/film sources, preview-to-published snapshot
  consistency, and preservation of host content/photos/music on every switch.
- **Inventory script and matrix (new):** `scripts/template-inventory.ts` writes
  `docs/TEMPLATE_QUALITY_MATRIX.md`. Current data: 211 templates, 11 categories,
  21 derived styles, 16 layouts, 3 fonts, 84 palettes, 26 video templates,
  0 exact duplicate signatures, 6 near-duplicate groups, 0 missing assets,
  0 recipe duplicate signatures. 103 older templates lack an explicit `style`
  field (derived by the catalogue).
- **Visual quality scoring (NOT DONE):** no template received a 1–10 visual
  score. All 211 rows are marked "Not reviewed" because no visual inspection
  of each template was performed.
- **Factory guide (new):** `docs/TEMPLATE_FACTORY_GUIDE.md` documents adding a
  template, required checks and test commands.

## Production readiness

Not ready for a 10/10 release claim. Functional flows covered by Chromium tests
work, but the public storage exposure, cloud sync conflicts, upload validation
gap and gradient rule debt must be resolved before production sign-off.
