# Product Experience Audit — Round 2

Date: 2026-12-21
Scope: first 30 seconds, template decision, preview accuracy, customer journey, sharing, retention, performance, accessibility.

This audit used the running app in a real browser (Chromium preview at 320, 390, 768 and desktop widths), the source code, and the existing automated checks.

## P0 / P1 findings fixed

### 1. Preview dialog had a dead "Play" button (P0)

**Evidence:** `TemplatePreviewDialog` stored `showFilm` state and changed the button label, but `showFilm` was never passed to any player. Clicking "Play" did nothing.

**Customer impact:** In the most important decision point (template preview), a visible control did nothing. Visitors doubt the preview and the product.

**Fix:** The dialog now resolves the real template film with `resolveInvitationVideo(previewInvitation(template))`:

- The film button appears **only** for the 26 templates that really have a film.
- Clicking loads the actual film (desktop or mobile rendition), muted, looping, `playsInline`, with a localized "Muted film preview" label.
- Clicking again returns to the invitation preview.
- A load error falls back to the invitation preview and shows a localized message.
- The dialog now traps keyboard focus (Tab/Shift+Tab) and still closes on Escape and restores focus.

Verified in the browser: video-template dialog showed the button, switched to a muted looping `<video>`, label changed to "Pause"; a still template showed no film button.

### 2. No way to filter templates by video (P1)

**Evidence:** Filters existed for 3D, interactive, tone, style, font, favorites, but not video, although 26 templates are film templates.

**Customer impact:** A visitor looking for a "film-like" invitation had to open templates one by one.

**Fix:** Added a "With video" filter using the same `resolveInvitationVideo` resolver as the guest page. Verified: results = 26 templates, URL keeps `?video=1`, reset/clear works.

### 3. Home page downloaded the full invitation renderer before first paint (P1)

**Evidence:** Before: home entry chunk `index-*.js` was 700.65 kB (191.92 kB gzip) because Home imported `TemplatePreview` → `InvitationCanvas` and every template family eagerly.

**Fix:** Added `LazyTemplatePreview` (React.lazy + palette-aware skeleton with the same 820/1180 ratio). Template previews on the home page now load after first paint; the catalogue/detail/editor already use their own chunks.

**Result:** `index-*.js` is now **404.32 kB (130.45 kB gzip)**; `InvitationCanvas-*.js` is **251.24 kB (46.71 kB gzip)** and loads on demand. Layout does not jump because the skeleton keeps the paper ratio and palette.

### 4. Home page loaded a 12 MB MP4 on desktop while a 3 MB WebM existed (P1)

**Evidence:** `public/media/intro-desktop.webm` (3.09 MB) existed, but `ScrollScrubVideo` always requested `intro-desktop.mp4` (11.98 MB).

**Fix:** `ScrollScrubVideo` now takes an optional `webm` prop, probes WebM support once before the first request, and renders `<source type="video/webm">` with the MP4 as automatic fallback. Mobile keeps its portrait MP4. Error/poster/reduced-motion/save-data fallbacks are unchanged.

Note: the test browser reported "data saver", so the video was intentionally skipped in that session; the WebM branch is covered by code review and fallback markup, not by a measured transfer in a normal network tab.

### 5. Publishing/share funnel gaps (P1)

**Evidence:** Dashboard publish did not record `publish_attempted` / `publish_completed`. The funnel had no share step. Public share and editor copy counted an attempt even if the copy failed.

**Fix:** Dashboard publish now records both events; `share_action` is recorded only after a successful copy/native share (public page, editor, dashboard); funnel adds a final **"Shared an invitation"** step; experiments infrastructure added (`src/lib/experiments.ts`, disabled unless `VITE_EXPERIMENTS=1`).

### 6. No quick share action on the dashboard (P1 retention/sharing)

**Evidence:** Published invitations had edit, guests, view, duplicate, archive, delete, but no one-click copy link.

**Fix:** Published cards now show a "Copy link" button with an `aria-live` success/failure notice and analytics event. In the headless browser test, clipboard permission was unavailable, so the failure message displayed correctly ("Could not copy the link."). A real user click uses the Clipboard API with an existing textarea fallback.

### 7. First 5 seconds: unclear cost/sign-up (P2)

**Evidence:** "No sign-up needed" appeared only in the process section below the fold.

**Fix:** Added a small line under the hero buttons: "Free to start · No sign-up needed" (uz/ru/en). Existing FAQ already answers payment, account and cloud questions honestly.

## Journey map (observed)

| Stage | Goal | Remaining friction |
|---|---|---|
| Home | Understand product in 5 s | Scroll-scrub hero is distinctive but slow to reveal the catalogue; CTA is clear. |
| Category | Pick by event type | Category rows are text-only; no per-category visual mood image. |
| Catalogue | Find suitable design | Good filters (now incl. video). 24 cards per page; previews load lazily. |
| Preview dialog | Compare, understand final look | Fixed: real film preview, focus trap, localized category. No side-by-side compare. |
| Editor | Edit content and design | Autosave, undo/redo, validation, preview exist. Editor is dense on phones and not fully tested on every tab. |
| Publish | Get a working link | Local vs cloud difference is stated clearly; cloud path needs Supabase credentials to verify. |
| Share | Send via Telegram/WhatsApp/QR | Public share, editor copy/QR, dashboard copy; dynamic OG image depends on `/api/og` deployment. |

## Priorities not done in this round

- P2: Per-category visual hero / richer emotional framing for each event type.
- P2: Side-by-side template compare.
- P2: Settings toggle for analytics opt-out (DNT/GPC and helper exist).
- P2: Remove legacy gradients and reduce CSS bundle (~510 kB raw / 93 kB gzip).
- P2: Full template quality audit of all 211 templates.
- P2: Live Supabase verification of auth, RLS, cloud publish, RSVP and OG endpoint.
- P3: Localize hardcoded "Yopish" aria labels in `Modal.tsx` and a few Ukrainian/Russian mixed strings.
