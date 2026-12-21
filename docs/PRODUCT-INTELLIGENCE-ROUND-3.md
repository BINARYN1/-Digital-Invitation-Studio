# Product Intelligence & UX Forensics — Round 3

Date: 2026-12-21
Method: source inspection, existing audit scripts, automated checks, and the running app in Chromium at 320 px and 1440 px.

> Honesty note: this environment has no live Supabase credentials, so cloud auth, cloud publish, RLS, uploads, team features and the dynamic OG endpoint were not verified end to end. The preview browser tab was also hidden (`document.hidden`), which pauses requestAnimationFrame; multi-step opening animations could therefore not be watched live. That limit is called out where it applies.

## 1. Feature reality matrix

| Feature | Exists | Actually works (verified how) | Customer value | Required action |
|---|---|---|---|---|
| Template catalogue (211 templates, 11 categories) | Yes | Yes — `validate-templates` and `template-registry-audit` PASS; home category counts match catalogue. | Core choice | Keep; curate the 13 near-twin layout/palette pairs flagged by `audit-templates`. |
| Catalogue filters + search | Yes | Yes — style/tone/category/video filters and URL state; video filter tested: 26 results, `?video=1`. | Fast discovery | Done. |
| Template preview dialog | Yes | Yes — real invitation, real muted film only for 26 film templates, focus trap, Esc close; still template shows no film button. | Decision confidence | Fixed duplicate drafts + popup-block message. |
| Template detail card / mobile device / fullscreen | Yes | Yes — card renders, mobile switch and fullscreen toggle exist; layout checked at 320 px, no overflow. | Inspection | Keep. |
| Template detail 3D / book / envelope view | Yes | Partly — chunks load only on demand; 3D canvas not visually verified in hidden preview tab. | Delight | Verify manually in a visible browser. |
| Template detail “Experience” embed | Yes | Yes — full experience scrolls in 900 ms frame; music button works; **was showing fake RSVP + fake share**. | Try before editing | Fixed: sample RSVP is now read-only and labelled; share, floating CTA and external links are removed in embed. |
| Homepage hero film | Yes | Partly — lazy chunk, WebM-first with MP4 fallback, data-saver/reduced-motion poster fallback; WebM request not measured in normal network because test browser reported data-saver. | First impression | Keep; measure Core Web Vitals in production. |
| Homepage “live samples” rail | Yes | **Was broken silently** — `LIVE_IDS` pointed to removed template IDs; fallback hid it. Now shows 3 real templates across 3 categories. | Trust / proof | Fixed. |
| Editor autosave | Yes | Yes — changed title in browser, status changed to “Saved · time”, localStorage stored the new title. | No lost work | Keep. |
| Editor template switching | Yes | Yes — `editor-state-audit`: 211×211 pairs preserve content, media, film, RSVPs. | Freedom to change mind | Keep. |
| Music selector / playback | Yes | Partly — tracks exist (6 MP3 + browser synthesis), selection/volume UI and persistence exist; audio start could not be heard/confirmed in hidden headless tab because autoplay needs a visible user gesture. | Emotion | Verify sound manually; localization of player chrome fixed. |
| Music review page (`/musiqa`) | Yes | Not deeply tested this round; page and styles exist. | Internal curation | Manual review. |
| Media upload / replacement | Yes | Not testable here (needs Supabase/auth); code paths exist for photos, gallery, film. | Personalization | Test with real credentials. |
| AI writing assistant | Yes | UI entry exists; requires configured provider; not tested. | Speed | Test with real provider key. |
| Guest RSVP (local) | Yes | Yes — submitted test RSVP on public page; stored in invitation (`rsvps` 0→1) and confirmation shown. | Core guest action | Keep. |
| Guest RSVP (cloud/personal link) | Yes | Not testable without Supabase; offline queue code exists. | Scale | Test with real project. |
| Views counting | Yes | Yes locally on public page open; cloud insert untested. | Host insight | Keep. |
| RSVP form inside catalogue preview | Existed | **Did not save anything** (returned resolved promise and showed fake success). | Trust | Fixed: preview mode is non-interactive with clear sample note. |
| Publish locally | Yes | Verified in earlier round; cloud publish needs Supabase. | Completion | Keep. |
| Dashboard copy link | Yes | Button exists; headless clipboard permission failed and honest failure notice appeared; success path uses Clipboard API + textarea fallback. | Sharing | Verified UI; success needs real browser gesture. |
| Share on public page | Yes | Code path uses Web Share or copy; event counted only after success. | Viral loop | Verify native share on phone. |
| Public opening sequence | Yes | Partly — cover renders, skip + reduced-motion logic exist. Hidden preview tab pauses the rAF timeline, so the full 6-second opening was not watched. | Wow moment | Manual test in visible browser. |
| Public invitation content | Yes | Yes — after skip marker, experience rendered at 320 px with 0 overflow, film video element, RSVP form, floating CTA and share. | Guest view | Keep. |
| Vintage TV experience | Yes | Partly — component supports quiz, replay, RSVP and share; text strings are Uzbek-only (see limitations). | Variety | Localize next round. |
| Auth / account / cloud sync | Yes | Not testable without credentials. | Hosting | Operator verification needed. |
| Admin panel | Yes | Not deeply tested; needs Supabase admin account and role. | Operations | Manual role test. |
| PWA / offline notices | Yes | Not re-tested this round; service worker stamp runs on build (`42 assets`). | Reliability | Keep. |
| Legal pages, FAQ, sitemap | Yes | Existing from earlier round; build regenerates 226 URLs. | Trust / SEO | Keep. |

## 2. Hidden UX problems found and fixed

### 2.1 Fake RSVP and fake share inside template “Experience” preview (P0)

**Cause:** `TemplateDetail` passed `onRsvp={async () => undefined}` and `onShare={() => undefined}` to `InvitationExperience` in embedded mode. `RsvpCard` treated a resolved promise as a saved answer, stored it in sessionStorage and showed “Answer saved… The hosts can see your answer.” A visitor could believe a real RSVP was delivered. The share icon did nothing.

**Human effect:** The product lied at the exact moment a visitor tests whether guests can reply. That breaks trust.

**Fix:**
- `RsvpCard` has `preview` mode: it shows the three response options as a static sample and a clear note that answers are not saved.
- `InvitationExperience` passes `preview={embedded}`, hides the share button, floating RSVP CTA, clickable monogram link to `#top` and footer link to `/` in embedded mode. The gift copy button remains real because it copies a sample number with feedback.
- `TemplateDetail` shows a visible note under the stage: the preview is a sample; RSVP and sharing are inactive there.

**Browser evidence at 320 px:** embedded experience had only one bar button (`Music`), `rsvpPreview: true`, `rsvpForm: false`, zero inputs/buttons in the sample RSVP, page note visible, floating CTA false, no share button, 0 horizontal overflow.

### 2.2 Home “live samples” used three dead template IDs (P1)

**Cause:** `HOME.tsx` had `LIVE_IDS = ['nikoh-zarafshon', 'fotiha-oqshomi', 'yubiley-60']`. Those IDs were dropped from the catalogue as duplicates of newer seeds, so none resolved. A fallback silently showed the first three templates, hiding the bug.

**Fix:** replaced with existing IDs `video-wedding-1-garden`, `royal-classic-2`, `gold-2`. Browser now shows “Swann Garden: Bog‘ yo‘li”, “Royal Classic: Fotiha”, “Luxury Gold: Yubiley” — three different event types.

### 2.3 Preview dialog created duplicate drafts and failed silently on popup block (P1)

**Cause:** every click on “Open in editor” called `createInvitation(template)` and `window.open`. A double click or second thought left duplicate drafts in the dashboard. A blocked popup did nothing visible.

**Fix:** the dialog remembers one draft per template while open and reuses it; if `window.open` returns null it shows a localized recovery message telling the user to allow popups or use “Start with this template”.

**Browser evidence:** clicked the button twice in one dialog session; only one new invitation was created (`inv_ab148d9d8c`, createdAt 21:06:47). The new tab opened the editor and autosave worked there (title change saved, status “Saved · time”).

### 2.4 Music player chrome was hardcoded Uzbek (P2)

**Cause:** `MusicPlayer` used literals such as `aria-label="Musiqa yoqish"`, `"Yopish"`, `"Tanlanmagan"`, `"Yozuv"`, `"Sintez"`, loading and autoplay notes. In English and Russian UI, screen readers and sighted users saw Uzbek.

**Fix:** moved all player chrome strings to `i18n-pages.ts` in uz/ru/en and wired `tr(...)`. Verified in English UI: bar button aria-label is now `Music`.

### 2.5 Modal close labels were hardcoded Uzbek (P2)

**Fix:** `Modal` now uses `tr('commonClose')` for the backdrop and close button instead of literal `"Yopish"`.

### 2.6 Home selection action was not instrumented (P3)

**Fix:** Home “use template” now records `template_selected { source: 'home' }`.

## 3. Visual review (under scrutiny)

**Strong:** editorial serif/sans pairing, clear hierarchy in the homepage hero, restrained colours in invitation previews, consistent focus styles, pale paper and ink palette on invitation cards. The homepage does have a recognizable visual signature (framed hero, chapter marks, crawling film section) and does not look like a generic SaaS template.

**Weak / not fixed:**
- Homepage is long: hero → film → manifest → categories → live samples → process → split → capability rows → FAQ → CTA. Several sections repeat the same “eyebrow + large serif heading + side note” rhythm. A tighter version could merge manifest and process.
- Category list is text-only. Each event type has no mood image or micro-art direction, so “Sunnat” and “Bitiruv” feel like rows, not worlds.
- 13 near-twin template pairs share layout + palette family (`audit-templates`): e.g. `classic-frame|sand|secondary` × 2, `floral-arch|sage|secondary` × 2, `night-gold|midnight|cover` × 2. They are valid, but a customer can feel repetition while scrolling. Not changed blindly because each has its own name/category intent.
- Some small label text uses uppercase letter-spacing at ~9.5–10 px on mobile (hero top line, free note); readable here but small for low-vision users.
- Invitation copy shows ASCII apostrophes in some places (`NIKOH TO'YI`, `Navro'z`) next to proper `‘` elsewhere. Minor typographic inconsistency.
- Three body/navigation styles and several legacy gradients remain in older CSS; the homepage itself no longer uses obvious gradients.
- No screenshots were saved to the repository; visual conclusions are from rendered checks and DOM/CSS inspection.

## 4. Media findings

- 26 film templates map to real video assets; 185 templates correctly resolve no video (`video-opening-audit` PASS).
- Posters exist for all mapped films: `public/posters/*.jpg` (9 files, 15–279 KB) and cinematic stills 98–176 KB; no oversized poster found.
- Images in `public/images` are 62–234 KB each; acceptable for lazy loading.
- Six MP3 tracks in `public/audio` total ~32 MB; they load only on play, not at page load. Tracks are original/licensed and documented in `docs`.
- Hero desktop: WebM 3.0 MB preferred over MP4 12 MB; mobile MP4 7.5 MB with poster fallback, reduced-motion and data-saver skip.
- No incorrect torrent/bottom placement found: video is used in the opening cover through `CinematicIntro` and mapped per template.

## 5. Mobile reality (320 px)

Checked at 320 px:
- Home: 0 horizontal overflow; hero copy and free note fit; 4 lazy previews render.
- Catalogue: 0 overflow; filters including “With video” reachable.
- Template detail embed: 0 overflow; Music button present; preview note readable; sample RSVP fits.
- Editor: 0 overflow; Save, Undo/Redo, Publish, 6 section tabs visible; inputs usable; autosave works.
- Public invitation: 0 overflow in final experience (with film video mounted).

Not checked: real iOS/Android keyboards, safe-area insets on notched phones, landscape orientation, pinch zoom, speed on low-end devices.

## 6. Performance findings

- Main entry JS after changes: **406.64 kB / 131.38 kB gzip**.
- CSS is already split: main `index` CSS 214 kB raw minified (~40 kB gzip likely); `InvitationCanvas` CSS 261 kB and `VintageTvInvitation` CSS 57 kB load with their lazy chunks.
- Largest lazy chunk remains `three` at 815.76 kB / 219.32 kB gzip — loaded only for 3D scenes.
- Home template previews are lazy with matched-ratio skeletons to prevent layout shift.
- Perceived speed risk: the home page’s scroll-driven film segment is tall and may feel like a delay before the catalogue; it is intentional art direction but worth measuring with real users.
- No Lighthouse/Core Web Vitals field or lab numbers were measured in a visible browser this round; do not treat build sizes as user-perceived latency.

## 7. Failure and error experience

- Offline banner and PWA update notices exist (`SystemNotices`, `PwaNotices`); not re-simulated this round.
- RSVP delivery failure shows a form error from `getErrorMessage` and keeps user input; local queue path exists for hosted invitations.
- Clipboard failure shows an explicit failure message on dashboard and public share (observed in headless browser).
- Missing template page renders an honest “Template not found” page with library and home links (observed at `/shablon/nikoh-zarafshon`).
- Popup-blocked editor link now shows a recovery message.
- Still weak: editor save failure and upload failure paths were not re-tested with injected network faults; cloud error copy is not fully exercised without Supabase.

## 8. Customer journey and conversion measurement plan

Stages instrumented: `home_visit`, `hero_cta_click`, `catalog_visit`, `category_select`, `search_used`, `filter_used`, `template_view`, `template_preview`, `template_selected`, `editor_opened`, `edit_started`, `preview_generated`, `publish_attempted`, `publish_completed`, `share_action`, `rsvp_interaction`, `invitation_view`, `error_encountered`; plus `shared` funnel step.

Recommended next measurement:
1. Funnel drop-offs by session from `catalog_visit → template_preview → template_selected → editor_opened → edit_started → preview_generated → publish_completed → share_action`.
2. Separate first-time vs returning sessions (already segmented helper).
3. Track template-level preview→select rate to prioritize curation.
4. Watch `error_encountered` areas (storage, upload, publish, rsvp) before adding features.

No conversion rates or visitor counts are claimed here; there is no production analytics backend in this workspace, and local test events are not real traffic.

## 9. Brand and positioning

The brand reads as a premium editorial invitation studio: “Taklifnoma Studio”, film/envelope/book openings, editorial typography, bilingual/trilingual UI. It is coherent on home, catalogue, template detail, editor and public invitation. The weakest brand consistency is in secondary experiences: Vintage TV copy is Uzbek-only, some editor/system microcopy is hardcoded Uzbek, and old pages keep slightly different button/card patterns.

## 10. Code quality notes

- Template registry, video mapping, opening mapping, editor switching and media paths are validated by scripts/tests; all pass.
- `CinematicInvitation.tsx` appears unused (no imports found) — dead legacy code, left untouched to avoid unnecessary refactor risk.
- `Home.tsx` had stale hardcoded template IDs (fixed); keep future hardcoded ID lists close to catalogue tests.
- `RsvpCard` assumes a resolved promise means saved; preview mode now prevents the sample misuse, but the API contract could be made stricter later.
- Several legacy CSS files and family-specific selectors are large; further splitting is possible but not required now.

## 11. Remaining limitations and next priorities

1. **P1:** localize Vintage TV copy and quiz UI into uz/ru/en.
2. **P1:** verify cloud auth, publish, RSVP, uploads, guest tokens and OG endpoint with real Supabase credentials.
3. **P1:** manually watch opening sequences (3D envelope/book, film scroll, public cover) in a visible browser/device.
4. **P2:** curate the 13 near-twin template pairs and check media crops on real phones.
5. **P2:** reduce homepage section repetition and give each category a visual mood layer.
6. **P2:** add an analytics opt-out/settings surface and a production analytics endpoint.
7. **P2:** consider a side-by-side compare sheet in the catalogue.
8. **P3:** normalize apostrophes and check legacy CSS gradients.

## 12. Checks run

- `npm run typecheck` → exit 0.
- `bun test tests/product-audits.test.ts` → 9 pass, 0 fail, 684 expect calls.
- `npm run build` → exit 0, 42 assets, sitemap 226 URLs.
- `validate-templates`, `audit-templates`, `template-registry-audit`, `template-identity-audit`, `video-opening-audit`, `editor-state-audit` → all completed; all validity checks PASS; only 13 “nearTwins” curation warnings.
- Browser: English UI, 320 px and 1440 px; embedded preview fix verified; home live samples verified; preview dialog duplicate-draft fix verified (+1 draft); editor autosave verified; public guest experience and RSVP verified (rsvps 0→1); fresh public page reload had no console errors.
