# Device Compatibility, Cross-Browser and Responsive QA

Date: 2026-12-23

This document records what was tested for Prompt 23, the issues fixed, and the
limits of the verification. It does not claim physical-device or unrun browser
testing.

## Scope tested

- **Automated browser engine:** Chromium 1260 (Playwright 1.66.1), built app
  served with `vite preview` at `127.0.0.1:4317`.
- **Viewports:** 320, 360, 375, 390, 414, 430, 480, 600, 768, 820, 1024, 1280,
  1366, 1440, 1600, 1920 and 2560px.
- **Key pages:** `/`, `/shablonlar`, `/kategoriya/nikoh`,
  `/shablon/video-wedding-1-garden`, `/boshqaruv`, `/maxfiylik`, `/shartlar`.
- **Flows:** catalog search, template preview modal, template selection, editor
  edit/save/reload, publish, direct public invitation URL, invitation opening
  with reduced motion, media-blocked fallback, RSVP validation and submission.
- **Touch:** 390px phone viewport target-size audit across home, catalog,
  template detail, dashboard, editor and public invitation.
- **Zoom proxy:** 640px and 320px layouts as a proxy for 200% browser zoom.

## Issues found and fixed

1. **Desktop navigation overflow at 861–1101px** (including 1024px).
   - Cause: the full nav needs about 1116px; compact styles did not reduce it
     enough, and a later stylesheet still used the old 860px breakpoint for the
     burger.
   - Fix: moved the burger breakpoint to `1120px` consistently in `app.css`,
     `design-system.css`, `navigation.css` and `Layout.tsx` (menu auto-closes
     above 1120px). Verified no page overflow at 1024px and clean layout at
     861–1366px.
2. **Mobile menu height fallback.** Added `100vh` fallback before `100dvh` in
   `navigation.css` for browsers without dynamic viewport units.
3. **Small touch targets on phones.** Added `src/styles/mobile-compat.css`
   (loaded last) giving standalone footer links, breadcrumbs, section links,
   dashboard filter selects, search input, editor disclosures and filters at
   least a 32–36px tap height on narrow/coarse-pointer devices.
4. **Safe-area and notch handling.** Added `env(safe-area-inset-*)` padding to
   the mobile nav and footer base, and iOS Safari 16px form-control font size so
   focusing an input does not auto-zoom the page.
5. **Older browser fallbacks.** Added `@supports` fallbacks for
   `overflow-x: clip` (`hidden`) and viewport-height units (`100vh`).

## Automated suite

- `playwright.config.ts`: projects for `chromium`, `firefox`, `webkit`;
  reduced motion enabled; media requests blocked in tests; list, JSON and HTML
  reporters.
- `e2e/device-compat.spec.ts`: 7 tests covering overflow matrix,
  navigation breakpoint/menu, catalog + preview modal + editor, mobile
  edit/save/publish/public/RSVP, media-blocked reduced-motion fallback, touch
  targets and 200% zoom proxy.
- Scripts: `npm run test:e2e` (all installed browser projects),
  `npm run test:devices`.
- Python helper: `tools/device_qa.py` (standard library only):
  - `python tools/device_qa.py --self-test`
  - `python tools/device_qa.py --write-config`
  - `python tools/device_qa.py --report reports/device-qa/playwright-results.json`
  - writes `reports/device-qa/summary.json` and `summary.html`.

## Results (this machine)

- `npx playwright test --project=chromium`: **7 passed, 0 failed** (55.0s).
- Python QA summary: **7 passed, 0 failed, 0 skipped** for `chromium`.
- `bun test tests`: **34 passed, 0 failed** (3 unit test files).
- `npm run typecheck`: exit 0.
- `npm run lint`: exit 0, 0 errors, 13 pre-existing hook warnings.
- `npm run build`: exit 0 (Vite 8.37s, 42 assets, sitemap 226 URLs).

## Unverified / limitations

- **Physical devices:** no iPhone, Android phone/tablet, iPad, Windows/macOS/
  Linux desktop or Samsung Internet device was physically tested. All device
  checks are browser-engine and viewport emulation.
- **Firefox:** installed, but cannot launch on this machine because the system
  lacks `nss3.dll`. The `firefox` Playwright project is configured and will run
  where that library exists; it was not verified here.
- **WebKit:** browser download failed on this machine (`Failed to download
  WebKit 27.2`, Windows error code `3221225794`). The `webkit` project is
  configured but not verified.
- **Browsers not separately run:** Microsoft Edge, Safari, Samsung Internet,
  mobile Chrome and iOS Safari. Chromium/WebKit coverage would be partial only.
- **Video/audio compatibility:** tests intentionally block all media requests
  and confirm the invitation still opens and displays content. Real playback,
  autoplay policy, fullscreen and codec behavior were not tested here.
- **200% zoom:** tested through narrow CSS viewports (640px/320px), not OS/browser
  zoom controls or screen-reader tools.
- **Low-end hardware:** no physical 2GB/4GB RAM device or battery-saver test was
  performed. Reduced-motion and blocked-media paths were verified.
- **Physical performance:** no field network-throttling or device memory profile
  was measured.
