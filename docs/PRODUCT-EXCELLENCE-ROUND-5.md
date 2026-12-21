# Product Excellence & Customer-Experience Forensics — Round 5

Date: 2026-12-21
Scope: full repository inspection, running app in Chromium at 320 px and 1440 px, catalogue and editor checks, template/media/editor audit scripts, production build.

Honesty note: this environment has no live Supabase credentials. Cloud auth, cloud publish, storage uploads, RLS, admin roles, personal guest links and `/api/og` could not be verified. The preview browser tab reported `document.hidden = true`, which pauses `requestAnimationFrame`; multi-step opening animations and audio playback could not be watched or heard. Items that were only inspected in code are marked as such.

---

## 1. What was fixed in this round (all verified unless noted)

### 1.1 False music claim on the homepage (confirmed, fixed)

The homepage said: “Oltita original ambient trek” and “Barcha treklar brauzerda sintezlanadi” (six original ambient tracks, all synthesised in the browser). The real catalogue has **12 tracks**: six licensed MP3 recordings (`/audio/*.mp3`) and six browser-synthesised tracks. The copy now states the real numbers and that each track shows its licence and credit.

Verified in the browser: homepage contains “Twelve tracks: six licensed recordings and six compositions synthesised in the browser.”; the old claim is gone.

### 1.2 “Featured composition of the month” claim was static (confirmed, fixed)

The homepage featured section said a template is hand-picked **every month** and the title said “Composition of the month”. The code selects one fixed template. The title is now “Featured composition” and the note says it is one hand-picked template, presented in detail.

### 1.3 Catalogue search ignored English and Russian event names (confirmed, fixed)

The search placeholder promises “Name, event or style”. The filter only matched the raw Uzbek category name, so an English visitor searching “Wedding” or a Russian visitor searching “Свадьба” did not get category matches, even though template names/descriptions were mostly English. Search now includes the category name in Uzbek, Russian and English.

Verified: `/shablonlar?q=Wedding` → 129 templates; `/shablonlar?q=Свадьба` → 126 templates; input value and count are correct; 0 overflow.

### 1.4 Category page “Clear” / “Show all” did not clear the category (confirmed, fixed)

On `/kategoriya/:id` the category is part of the path. “Clear” only reset query filters, so on `/kategoriya/nikoh?tone=dark` the button cleared the tone but left the category; in an empty category+query state, “Show all” still kept the category. `clearFilters` now navigates to `/shablonlar` when the page is a locked category.

Verified: before 43 templates at `/kategoriya/nikoh?tone=dark`; after clicking Clear → `/shablonlar`, 211 templates.

### 1.5 Editor “Project not found” page was Uzbek-only (confirmed, fixed)

`Editor.tsx` rendered hardcoded Uzbek text (`Loyiha topilmadi`, `Loyihalarim`, `Shablonlar`) even when English or Russian was selected. It now uses the existing localized strings plus two new keys (`edNotFoundDesc`, `edProjectEyebrow`).

Verified in English UI at 320 px: “Project not found… This project was deleted or the link is wrong. Choose a new one from your projects.”, buttons “My projects” and “Templates”.

### 1.6 Guests page statistics were hardcoded Uzbek while translations existed (confirmed, fixed)

The Guests page displayed `Mehmonlar`, `Tasdiqlagan`, `Kirganlar`, `Kela olmaydi`, `Ko‘rishlar`, `o‘rindiq`, `noaniq`, `unikal tashrif` and `Check-in boshlanmagan` as literals, even though matching keys (`guestsStatGuests`, `guestsStatConfirmed`, …) already existed. The stats block now uses the translated keys and `fill()`.

Verified in English UI at 320 px: “Guests / Personal links”, “Confirmed / 0 / 0 seats”, “Arrived / Check-in has not started”, “Cannot attend / 0 undecided”, “Views / 0 unique visits”; 0 overflow.

### 1.7 Guests check-in error was hardcoded while a key existed (confirmed by code, fixed)

The “guest code not found” message now uses the existing `guestsCodeNotFound` key instead of a literal. Not exercised with a door code in the browser.

### 1.8 Global error boundary fallback was Uzbek-only (confirmed by code, fixed)

The top-level and page error fallbacks showed `Xatolik`, `Nimadir noto‘g‘ri ketdi`, `Qayta urinish`, `Bosh sahifa` in every language. `ErrorBoundary` now reads the current language and uses translated keys for eyebrow, title, description, retry and home. A simulated render crash was not triggered in the browser; verified by typecheck/build and code review.

### 1.9 Offline / storage notices were Uzbek-only (confirmed by code, fixed)

`SystemNotices` showed hardcoded Uzbek for offline, restored, dismiss and storage errors. It now uses `tr()` for offline/restored/dismiss and maps storage error kinds (`quota`, `corrupt`, `unavailable`) to localized recovery messages. Not simulated live offline in this run.

### 1.10 Music player chrome and category labels were Uzbek-only (confirmed, fixed)

The guest music panel used hardcoded `Musiqa`, `Musiqa yoqish`, `Tanlanmagan`, `Yozuv`, `Sintez`, notes and Uzbek category labels. All chrome strings and the six category labels are now in Uzbek, Russian and English. The trigger button’s aria label was also misleading (“Play music” while it only opens the panel); it is now “Music”.

Verified in English UI on `/shablon/lux-editorial-1` → Experience: bar button aria-label `Music`; panel aria-label `Music`; category `Luxury celebration`; meta `Recording · 2:26`; note “Music plays only after you start it.”; 0 overflow.

### 1.11 Editor personalisation panel was hardcoded Uzbek/English mix (confirmed, fixed)

Background modes, title position, image focus, scale, angle, decoration names, lock/layer/remove labels, “Save as template”, “Template name”, reset note and default custom-template name/description are now translated in uz/ru/en.

Verified in English editor Design tab at 320 px: the `.personalization-panel` text contains “Background / Template / Colour / Image / Title position / Main photo focus / Horizontal / Vertical / Scale / Decorative elements / Flower… / Save as template / Save”; no Uzbek labels found; panel width 253 px; 0 overflow.

### 1.12 MediaLibrary crop/delete dialogs had hardcoded Uzbek controls (partly fixed)

The delete dialog title/eyebrow, crop dialog eyebrow, asset card pick/delete labels, Cloud/Local badges, Cancel and Delete/Deleting buttons now use translations and `fill()`. Several other strings inside the media library (for example the crop dialog title “Suratni kadrlash” and library loading line) are still hardcoded Uzbek and remain a known limitation.

### 1.13 Settings Save button and nav label were hardcoded Uzbek (confirmed, fixed)

Settings now uses `commonSave` for the Save button and a localized aria label for the settings navigation.

Verified in English UI at 320 px: Save button reads “Save”, nav aria-label “Settings sections”, 0 overflow.

---

## 2. Confirmed / Likely / Unknown

### Confirmed (evidence in code or browser this round or already fixed in the repository)

1. Homepage falsely claimed six tracks, all synthesised; real: 12 tracks, six licensed recordings.
2. Homepage claimed a monthly hand-picked template; selection is static.
3. Catalogue search did not match localized event names despite its placeholder.
4. Category-page Clear/Show all did not clear the category in the path.
5. Editor not-found page was Uzbek-only in English/Russian UI.
6. Guests statistics and check-in error were Uzbek-only despite existing translations.
7. ErrorBoundary defaults and SystemNotices were Uzbek-only.
8. Music panel chrome/categories were Uzbek-only; trigger aria label did not match its action.
9. Personalisation panel and parts of MediaLibrary/Settings controls were hardcoded.
10. Template detail preview previously showed fake RSVP and dead share (fixed earlier in round 3).
11. Home live-samples list previously pointed to removed template IDs and relied on a silent fallback (fixed earlier in round 3).
12. Preview dialog “Open in editor” previously created duplicate drafts on repeated clicks and failed silently when popups were blocked (fixed in round 3).
13. Embedding the Experience preview showed a sample RSVP that appeared to save and a share button that did nothing (fixed in round 3; verified again in prior round).
14. 13 near-twin layout/palette pairs are flagged by `scripts/audit-templates.mjs`.
15. `src/components/experience/CinematicInvitation.tsx` is unused legacy code (no imports found).
16. Legacy CSS gradients remain in older stylesheets; the homepage itself avoids obvious gradients.

### Likely (supported by observed interface, no visitor data)

- The homepage is long and repeats the same “eyebrow + large serif heading + side note” rhythm; this may reduce scrolling to the catalogue.
- Text-only category rows do not communicate the mood of each event type as strongly as the invitation designs.
- 13 near-twin template pairs can make the catalogue feel repetitive.
- The editor is dense on a 320 px phone; while nothing overflows, first-time users may need more guidance.
- Some Uzbek layout/palette labels in the editor and the Uzbek-only Vintage TV copy lower confidence for English/Russian users.
- Slow connections may still struggle with the 32 MB audio set and 7.5–12 MB video files, although loading is deferred/skipped in data-saver mode.

### Unknown (requires real analytics, user testing or credentials)

- Actual abandonment and conversion rates at each funnel step.
- Real Core Web Vitals and mobile performance on ordinary phones/networks.
- Whether 3D envelope/book and public opening timelines feel smooth on real devices (hidden preview tab paused animation frames).
- Audio playback quality and autoplay behaviour in real browsers (headless tab could not produce sound).
- Cloud integration status: auth, RLS, publish, storage uploads, guest tokens, OG image endpoint.
- How users react to the editor wording in Russian and English beyond the screens tested.

---

## 3. Product quality map (weakest areas first)

| Area | Functionality | Visual | Ease of use | Performance | Accessibility | Trust | Mobile | Consistency | Weakest point |
|---|---|---|---|---|---|---|---|---|---|
| Music review (internal `/musiqa`) | Partial | Good | Good | Good | Basic | Internal tool | OK at 320 | Mixed | Category labels/notes remain Uzbek; internal-only page |
| Media library | Good | Good | Medium | Local/cloud | Partial | Needs upload test | OK | Mixed | Many internal Uzbek strings remain (crop title, loading, badges fixed partly) |
| Vintage TV public experience | Works | Distinct | Medium | Good | Partial | Good | OK | Weak | Entire experience text/default quiz is Uzbek-only; RsvpCard default is Uzbek |
| Editor | Strong | Good | Medium-dense | Good | Good | Good | Fit at 320 | Mixed | Layout/palette names in Uzbek; dense mobile controls; AI/cloud/upload paths untested |
| Checkout/payment | Not implemented | n/a | n/a | n/a | n/a | Honest | n/a | n/a | Feature gates are architecture only; no payment provider; homepage FAQ says so |
| Authentication/cloud | Present | Good | Clear | Untested | Partial | Untested | Untested | Good | No live Supabase credentials; honest “missing env” notices |
| Guests page | Good | Good | Good | Good | Good | Good | 0 overflow | Improved | Stats fixed; deeper check-in flow not tested with code |
| Admin | Present | Internal | Medium | Untested | Basic | Role-gated | Basic | Mostly Uzbek | Internal page, entirely Uzbek wording; unconfigured state is honest |
| Settings | Strong | Good | Good | Good | Good | Good | 0 overflow | Good | Cloud/diagnostics not exercised |
| Template detail | Strong | Strong | Good | Lazy 3D | Good | Good | 0 overflow | Good | 3D view not visually verified; layout/palette names partly Uzbek |
| Template catalogue + search | Strong | Good | Good | Lazy previews | Good | Good | 0 overflow | Good | 13 near-twin concepts; palette names Uzbek |
| Homepage | Strong | Strong | Good | Lazy previews | Good | Improved | 0 overflow | Good | Long, repetitive rhythm; claims corrected |
| Public invitation + RSVP | Strong locally | Strong | Good | Video/audio heavy | Good | Good | 0 overflow | Mixed | Vintage TV localization; cloud/OG untested |

---

## 4. Issue register (selected findings with root cause and fix)

| # | File(s) | Problem | Root cause | Customer impact | Severity | Status / solution |
|---|---|---|---|---|---|---|
| 1 | `TemplateDetail.tsx`, `RsvpCard.tsx`, `InvitationExperience.tsx` | Sample RSVP showed “saved” and share icon did nothing | Empty handlers were passed as if real; RsvpCard trusted resolved promise | Strong trust damage at decision moment | P0 | Fixed in round 3: read-only sample, hidden share/floating CTA/links, explicit note |
| 2 | `Home.tsx` | Home “live samples” used three dead template IDs | Stale IDs dropped from catalogue; fallback hid it | Section silently showed wrong templates | P1 | Fixed in round 3: real IDs verified in browser |
| 3 | `i18n-pages.ts` | Home claimed six synth tracks; real 12 with six licensed recordings | Copy drifted from `music.ts` catalogue | Misleading promise | P1 | Fixed; browser verified |
| 4 | `Templates.tsx` | Search missed English/Russian event names | Haystack used raw Uzbek category name only | Visitors thought search was broken | P1 | Fixed; tested “Wedding” and “Свадьба” |
| 5 | `Templates.tsx` | Clear/Show all kept category filter | Category in path not reset by query reset | Button appeared broken | P1 | Fixed; tested navigation to `/shablonlar` |
| 6 | `TemplatePreviewDialog.tsx` | Repeated Open in editor created duplicate drafts; blocked popup silent | New invitation created on every click; no null check | Clutter and confusion | P1 | Fixed in round 3; +1 draft verified on double click |
| 7 | `Editor.tsx` | Project-not-found screen Uzbek-only | Hardcoded JSX strings | English/Russian visitor cannot read recovery page | P1 | Fixed with existing + new i18n keys; browser verified |
| 8 | `Guests.tsx` | Stats labels and one error hardcoded Uzbek | Strings not wired to existing i18n keys | Broken language consistency on key host page | P1 | Fixed; stats browser verified |
| 9 | `ErrorBoundary.tsx` | Crash fallback Uzbek-only | String literals in class component | Unreadable error recovery in en/ru | P1 | Fixed using `detectLanguage` and `t()`; compiled |
| 10 | `SystemNotices.tsx` | Offline/restore/storage notices Uzbek-only | Hardcoded JSX and storage error text | Network failure guidance unreadable in en/ru | P2 | Fixed; mapped error kinds; compiled |
| 11 | `MusicPlayer.tsx` | Player chrome/categories Uzbek-only; aria said “Play music” but opened panel | Hardcoded literals and unlocalized category list | Inconsistent guest page; misleading screen-reader label | P2 | Fixed; browser verified on template detail |
| 12 | `PersonalizationPanel.tsx` | Whole panel hardcoded Uzbek/English | Literal JSX not moved to i18n | English/Russian users could not confidently use fine tuning | P2 | Fixed; browser verified all panel strings in English; 0 overflow |
| 13 | `MediaLibrary.tsx` | Crop/delete dialogs and asset labels partly Uzbek | Literal JSX | Mixed language while replacing photos | P2 | Partly fixed (dialog chrome, badges, cancel/delete, aria); remaining strings noted |
| 14 | `Settings.tsx` | Save and nav aria Uzbek | Literal JSX | Inconsistent settings page | P2 | Fixed; browser verified |
| 15 | `Modal.tsx` | Close aria-label “Yopish” | Literal | Screen readers in en/ru heard Uzbek | P3 | Fixed in round 3 |
| 16 | `i18n-pages.ts` | Featured “of the month” claim | Copy promised monthly curation that code does not perform | False freshness claim | P2 | Fixed; browser verified |
| 17 | `VintageTvInvitation.tsx`, `experiences.ts` | Entire Vintage TV flow (labels and default quiz) is Uzbek-only; aria labels “Yopish”, “Ulashish” | No language plumbing for this experience | English/Russian guests get an Uzbek surprise | P1 | **Not fixed**; next priority |
| 18 | `catalog.ts`, editor design tab | Layout and palette names shown in Uzbek in English/Russian UI | Catalogue metadata not localized | Users cannot interpret colour/composition choices | P2 | **Not fixed**; metadata translation needed |
| 19 | `src/styles/*.css` | Legacy gradients remain in old stylesheets (cinematic/experience/families/heritage etc.) | Older family styling | Style-rule violation; inconsistent visual language | P3 | Not fixed; family CSS removal is risky without visual review |
| 20 | `CinematicInvitation.tsx`, `feature-gates.ts` | Unused legacy component; feature gates have TODO for payment lookup | Dead code / unimplemented payments | Maintenance noise; no paid feature advertised | P3 | Not changed; payment is not promised on home FAQ |

Other findings from earlier rounds already fixed: dead template preview film button, missing “With video” filter, eager home preview bundle, 12 MB hero MP4 without WebM, missing share funnel step/dashboard copy link, Uzbek Modal labels, home selection tracking.

---

## 5. Template and media findings

- `validate-templates`: 211 templates, 211 unique IDs, 0 errors, 0 warnings.
- `template-registry-audit` and `video-opening-audit`: registry, categories, layouts, palettes, media paths, openings and preview mappings valid; 26 video templates / 185 image templates; 8 video assets; no duplicate videos.
- `editor-state-audit`: 211 × 211 template switches preserve content, gallery, uploaded photos, film, sections, guests, RSVPs and views.
- `template-identity-audit`: 14 layout families; 16 component names in registry.
- `audit-templates`: 13 `nearTwins` (same layout + palette + tier) — examples: `royal-classic-2` / `typo-classic-monogram`, `botanical-1` / `story-the-garden-story`, `cinematic-1` / `story-the-wedding-film`, `boshqa-taklifnoma` / `season-snow-white`. Not deleted or renamed; this is a curation task that needs design judgement.
- Assets: 47 files in `public`; images 62–234 KB; posters 15–279 KB; audio 3.1–8.5 MB (six MP3, ~32 MB total); hero desktop WebM 3.0 MB, MP4 12 MB, mobile MP4 7.5 MB. Video belongs to the opening cover (`CinematicIntro`), not the page bottom.
- `public/audio/README.md` documents that two files (`uzbek-heritage.mp3` 8.5 MB, `wind-leaves.mp3` 6.6 MB) exceed the 6 MB guideline and four files exceed 192 kbps; they were not re-encoded.

---

## 6. Page-by-page independent notes

- **Homepage:** Purpose clear; CTA clear; video/scroll-scrub is atmospheric. Claims now match reality. Weakness: length and repeated section rhythm. 0 overflow at 320.
- **Catalogue:** Strong filtering and URL state. Search now multilingual. 24-card paging works; rails for featured/new/popular/recent. Weakness: few palette/style labels in Uzbek; 13 near-twins.
- **Category page:** Now clears to full catalogue; clear filters tested.
- **Template detail:** Card/3D/Experience views; embedded preview honest. Music panel localized. Weakness: 3D view not visually tested; palette/opening labels partly Uzbek.
- **Public invitation:** Opening cover plus guest experience; local RSVP verified in earlier session (rsvp count 0→1). Weakness: opening animation/audio not observable in hidden preview tab; Vintage TV is Uzbek-only; cloud untested.
- **Editor:** Autosave verified earlier; personalization now English; 0 overflow; not-found localized. Weakness: layout/palette names Uzbek, some MediaLibrary strings Uzbek, dense on phones.
- **Dashboard:** English, 0 overflow, copy-link feedback works honestly, new-invitation prompt clear.
- **Guests:** English stats verified, 0 overflow; check-in flow untested with real guest code.
- **Settings:** English, Save localized, 0 overflow; cloud/avatar/email need credentials.
- **Login:** Honest about missing Supabase env; form validation present; no fake sign-in.
- **Music review:** Internal page works; category labels/notes still Uzbek.
- **Admin:** Internal, mostly Uzbek; honest unconfigured state; not tested with server roles.
- **Legal / Terms:** Present from earlier round; legal review still needed by operator.
- **404:** Useful search, shortcuts, category chips.

---

## 7. Customer confidence and communications

- No fake reviews, customer counts or payment claims were found. FAQ states payments are not connected and local projects stay in the browser.
- Homepage claims that contradicted the data (track count/synthesis, monthly featured) are now corrected.
- Recovery pages for missing template/project, blocked popups, clipboard failures, offline/storage issues and embedded preview now speak the user's language (except noted TV/editor metadata gaps).
- Operator configuration still needed: real contact email in legal/FAQ, Supabase project, AI proxy key, OG endpoint, production analytics endpoint.

---

## 8. Analytics and research

Existing privacy-conscious funnel covers visit → catalogue → preview → select → editor → edit → preview → publish → share. No new analytics dependency was added. Real conversion/abandonment numbers are unavailable; all reasons listed under “Likely” are hypotheses. Recommended next step is a small moderated usability test (5–8 users: choose template, edit, publish, share on phone) plus production funnel monitoring.

---

## 9. Tests run this round

- `npm run typecheck` → exit 0.
- `bun test tests/product-audits.test.ts` → 9 pass, 0 fail, 684 expect calls.
- `npm run build` → exit 0, 42 assets, sitemap 226 URLs.
- Audit scripts run earlier: all registry/video/editor/template validations PASS; 13 near-twin curation warnings.
- Browser (Chromium, English UI, 320 px unless noted):
  - Search `Wedding` → 129 templates; search `Свадьба` → 126 templates; input correct; 0 overflow.
  - `/kategoriya/nikoh?tone=dark` Clear → `/shablonlar`, 211 templates.
  - Homepage: “Twelve tracks · six licensed recordings…”, “Featured composition”; old false claim gone; 0 overflow.
  - Template detail Experience music panel: `Music`, `Luxury celebration`, `Recording · 2:26`, localized note; 0 overflow.
  - Editor not-found: English title, description, buttons; no Uzbek left.
  - Editor Design → `.personalization-panel` fully English; visible; 0 overflow.
  - Guests page stats: English labels and notes; 0 overflow.
  - Settings: “Save”, “Settings sections”; 0 overflow.
  - Dashboard: English, 0 overflow.
  - `/musiqa`: 0 overflow; internal Uzbek category labels remain.
- Not verified: cloud/auth/RLS/uploads/OG, real device performance, reduced-motion across all pages, full keyboard traversal, audio playback, 3D/public opening timelines, native share sheet, offline queue.

---

## 10. Remaining problems and next priorities

1. Localize Vintage TV experience labels and default quiz; pass guest language to its RSVP card.
2. Localize catalog layout and palette display names and remaining MediaLibrary strings.
3. Curate the 13 near-twin template pairs; review image crops and mobile proportions of each family.
4. Verify cloud stack end to end with Supabase credentials (auth, RLS, publish, RSVP, uploads, guest token RPC, OG).
5. Test opening animations, 3D scenes, audio and sharing on real devices; run Lighthouse/Core Web Vitals and slow-network tests.
6. Consider tightening the homepage flow (merge repeated sections) and adding a visual mood layer to category discovery without adding gradients.
7. Re-encode oversized MP3 files before release (per `public/audio/README.md`).
8. Operator tasks: real contact email, legal review, production analytics endpoint, payment decision (currently honestly “not connected”).

---

## 11. Honest scores (out of 10)

| Area | Score | Why |
|---|---:|---|
| Homepage first impression | 7.5 | Clear value, strong art direction, corrected claims; long scroll rhythm remains. |
| Visual design / art direction | 6.5 | Distinct editorial identity; legacy gradients and repetitive section patterns hold it back. |
| Template quality & curation | 6.0 | 211 valid templates, but 13 near-twin pairs and some weak/unverified individual compositions. |
| Template discovery & search | 8.0 | Multilingual search, strong filters, URL state, fixed category clear; no side-by-side compare. |
| Preview accuracy | 8.0 | Real canvas, real film, honest sample mode; 3D opening preview unverified. |
| Editor usability | 7.0 | Autosave, undo/redo, localized personalization; dense mobile, metadata/remaining strings in Uzbek, cloud/AI/upload untested. |
| Mobile usability | 7.5 | No overflow at 320 on tested pages; real-device keyboard/performance untested. |
| Performance | 7.0 | Main JS ~406.6 kB / 131.4 kB gzip; lazy CSS/chunks; no field measurements; large audio/video remain. |
| Trust & communication | 8.0 | Claims now truthful, FAQ/legal/error states honest; cloud not verified and contact/legal operator setup pending. |
| Error handling & recovery | 7.5 | Localized boundaries/notices and honest clipboard/blocked-popup states; upload/cloud failure paths untested. |
| Accessibility | 7.0 | Focus traps/ARIA/translations improved; no full WCAG audit or screen-reader testing. |
| Security & data integrity | 7.5 | Code review shows sanitized public view, safe URLs, RLS/RPC references; policies not verifiable here. |
| Analytics readiness | 6.5 | Privacy-conscious funnel exists; no production backend or real visitor data. |
| **Overall product quality** | **7.3** | Coherent and honest product with real remaining gaps in localization, curation and cloud verification. |
