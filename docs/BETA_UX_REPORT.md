# Real-User Beta and Customer Experience Report

Date: 2026-12-24. Baseline: `a910242`.

**Evidence honesty:** This is automated Chromium testing plus code inspection. No real customers, interviews or human usability sessions were run. Persona observations are simulated.

## Customer journey status

| Step | Status | Evidence |
|---|---|---|
| Open homepage and understand offer | PASS | Headline, sample, 3-step process and FAQ present; Chromium home test passes. |
| Browse categories / search / preview / select | PASS | Existing mobile catalog/search/preview/selection E2E passes. |
| Create invitation and edit details | PASS | Editor creation, undo/redo, Unicode text, reload persistence tests pass. |
| Upload media | PARTIAL | Image pipeline exists; real upload and large/corrupt files not tested in this pass. NOT VERIFIED. |
| Date, venue, location | PASS | Editor fields and validation present; long venue overflow test passes. |
| Preview equals published result | PASS (unit invariants) | All 211 template snapshot invariants pass; visual comparison not done. |
| Save draft and reload | PASS | Regression test passes. |
| Publish and update live invitation | PASS | Publish/republish test passes; slug stays stable. |
| Open public invitation and share link | PASS | Public page and personal link tests pass. Telegram live crawl NOT VERIFIED. |
| Submit RSVP and review answers | PASS (local) | Chromium RSVP test passes; live Supabase path NOT VERIFIED. |
| Help / feedback | FIXED | The old Support button never opened a form. New local feedback form saves tickets and survives reload. |

## Critical defect found and fixed

**Support button did nothing and text was broken.**
- Impact: A confused or blocked customer could not report a problem or suggestion. Some labels were garbled machine translations ("Majmuva", "Bosim", "Qo‘nunai ma’lumotlar").
- Fix: `src/components/editor/SupportPanel.tsx` now opens a real modal form with category, subject, message, validation and saved history in `localStorage` (`taklifnoma.support-tickets.v1`, max 20 tickets). The panel says clearly that messages are saved in this browser only.
- Localization: added proper Uzbek/Russian/English labels in `src/lib/i18n-pages.ts`.
- Test: `e2e/regression.spec.ts` — form validation, save, reload persistence. Chromium passes.
- Limitation: no support server or email provider is configured. No message leaves the browser, no administrator receives it, and the UI does not claim otherwise. Live support delivery is NOT VERIFIED.

## Persona observations (simulated)

- **Wedding / Fotiha / Sunnat / birthday / graduation / corporate creator:** template discovery, editing, publishing and sharing work on Chromium. Categories are real, counts come from the registry. No fake reviews or urgency added.
- **First-time user:** homepage explains the 3 steps and free start. Editor has onboarding hint and field hints. Some advanced controls still assume design vocabulary; not user-tested.
- **Small mobile user:** Chromium tests pass at 320–1440px for key pages and flows. Real low-end Android/iPhone tests NOT VERIFIED.
- **Returning customer:** dashboard, republish and guest links work in tests. Two-tab edit conflict is still not handled.

## Analytics review

Existing privacy-conscious events in `src/lib/product-analytics.ts` cover homepage/catalog visits, category/search/filter, template preview/selection, editor opened, edit started, preview, publish attempted/completed, share action and RSVP interaction. Events store only whitelisted small values and do not send invitation text, names, emails or tokens. No third-party analytics provider was added. Save-completed events and actual RSVP completion are not separately tracked; this remains a recommendation.

## Remaining problems

- Public `invitation-media` bucket exposes draft media (critical, needs live Supabase).
- No email/contact channel or remote support delivery configured.
- Other garbled labels may exist outside the support block; full i18n proofreading not done.
- No human usability testing, screen-reader testing or physical device testing.
- Existing gradient debt violates the no-gradient rule.

## Customer-experience assessment

The core create → edit → publish → share → RSVP path is proven by automated Chromium tests. Customer trust is still blocked by media privacy and unverified cloud backup. Feedback collection is now usable locally, not remotely delivered. Final customer-experience score: **not rated numerically**; core journey PASS in Chromium, trust/privacy FAIL, human validation NOT VERIFIED.
