---
name: visual-regression-testing
description: Capture and inspect real browser screenshots for Digital Invitation Studio — gallery, template detail, editor, public invitation, openings, mobile/desktop/tablet viewports — and report overflow, cropping, console errors and repeated designs honestly. Use before calling any UI or video change fixed.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Visual Regression Testing

A passing build is not visual proof. Open the real application, capture the
screens, look at them, and report what you saw and what you could not check.

## When to use

- After any change to templates, gallery, previews, editor layout, opening
  scenes, film composition, CSS or responsive rules.
- Before a commit or final report that claims a visual issue is fixed.
- When comparing before/after for a redesign or bug fix.
- When adding a new template, film mapping or opening experience.

## Test matrix

Viewports (required by project brief): **360, 375, 390, 430, 768, 1024, 1280,
1440, 1920**. At minimum check 360, 390, 430, 768, 1024, 1440 on every UI task.

Surfaces:
1. Home (`/`).
2. Template gallery (`/shablonlar`, optional filters/search).
3. Representative template detail (`/shablon/:id`) — card, 3D, experience tabs.
4. Editor (`/editor/:id`) — default and mobile layout, design/media tabs.
5. Public invitation cover, opener, hero, transition, first content section and
   page bottom (`/i/<slug>?preview=1`).
6. Representative templates:
   - one film-family per composition (`full`: `video-wedding-2`,
     `arch`: `video-wedding-1`, `envelope`: `video-wedding-4`,
     `portrait`: `video-wedding-3` or `6`, `editorial`: `cinematic-2`);
   - image-based templates with different openings (e.g. `royal-classic-1`,
     `botanical-1`, `minimal-1`, `vintage-1`, `lux-*`, `pack-*`);
   - one 3D book/envelope template and one 2D curtain/floral/garden template.

## Step-by-step workflow

1. Confirm the preview/dev server is running and serving the latest build:
   `npm run build` then use the server on `http://127.0.0.1:4173` (or `npm run preview`).
   Never test an old `dist`.
2. Create invitations through the real UI: open `/shablon/<id>`, click the use
   button, wait for `/editor/...`, read the preview link
   `a[href*="/i/"]` (`?preview=1`). Keep the same browser context so the local
   draft exists.
3. For each public invitation:
   - wait for `.intro`; screenshot the cover (film/poster visible, names readable);
   - click `.intro__open`; if `.opener__skip` or `.reveal__skip` appears, use it
     (or wait for the real animation); wait for `.co`;
   - screenshot the hero; inspect film/poster placement, composition, crop,
     overflow;
   - scroll through the hero and into the first content section; screenshot;
   - scroll to the bottom; confirm no duplicated video/film section and no
     broken/empty block;
   - record console errors, failed requests, `document.documentElement.scrollWidth - innerWidth`,
     count of `<video>` outside hero, poster `naturalWidth`, video `readyState`,
     `currentTime` before/after scroll for scrub.
4. Gallery/detail/editor:
   - gallery card badges/posters match detail and public opening;
   - detail experience tab shows film/poster (not disabled) and facts show
     opening experience/video;
   - editor preview link opens the saved draft; switching template keeps
     content/photos/film and updates visual identity.
5. State reset: navigate A → B → A in detail/editor/public; confirm no old
   film, poster, opening or animation state persists.
6. Reduced motion / save data: emulate preferences and confirm poster-only
   fallback and readable text.
7. Put temporary scripts and screenshots in the system temp folder (for
   example `%TEMP%/pwstudio2/...`), not in the repo. Do not commit them unless
   the task asks for QA artifacts.
8. View the screenshots with an image tool/read tool. If an image is too large
   to inspect, capture JPEG or downscale it first.
9. Report only what you actually observed. State limitations (headless GPU,
   network/auth state, unavailable tools).

## Code examples

### Playwright flow (temp folder, installed separately)

```js
import { chromium } from 'playwright-core';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'],
});
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
page.on('requestfailed', (r) => errors.push(`FAILED ${r.url()}`));

// Create draft via real UI and get preview link
await page.goto('http://127.0.0.1:4173/shablon/video-wedding-2', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.td__use');
await page.locator('.td__use').click();
await page.waitForURL(/\/editor\//);
const href = await page.locator('a[href*="/i/"]').first().getAttribute('href');

// Public preview flow
const pub = await context.newPage();
await pub.goto('http://127.0.0.1:4173' + href, { waitUntil: 'domcontentloaded' });
await pub.waitForSelector('.intro');
await pub.locator('.intro__open').click();
for (let i = 0; i < 12; i += 1) {
  await pub.waitForTimeout(400);
  if (await pub.locator('.opener__skip').count()) await pub.locator('.opener__skip').click().catch(() => {});
  if (await pub.locator('.reveal__skip').count()) await pub.locator('.reveal__skip').click().catch(() => {});
  if (await pub.locator('.co').count()) break;
}
await pub.waitForTimeout(900);
const state = await pub.evaluate(() => {
  const co = document.querySelector('.co');
  const video = co?.querySelector('video');
  return {
    hero: co ? { composition: co.dataset.composition, video: co.dataset.video, playback: co.dataset.playback } : null,
    videosInHero: co ? co.querySelectorAll('video').length : 0,
    videosOutsideHero: [...document.querySelectorAll('video')].filter((v) => !co?.contains(v)).length,
    overflowX: document.documentElement.scrollWidth - innerWidth,
    posterOk: co?.querySelector('.co__poster')?.naturalWidth > 0,
    videoReady: video?.readyState ?? null,
  };
});
await pub.screenshot({ path: 'shots/hero-390.jpg', type: 'jpeg', quality: 78 });
console.log({ href, state, errors: errors.slice(0, 10) });
```

### Scrub check

```js
await pub.evaluate(() => window.scrollTo(0, 600));
await pub.waitForTimeout(700);
const scrub = await pub.evaluate(() => {
  const co = document.querySelector('.co');
  return {
    progress: getComputedStyle(co).getPropertyValue('--co-p'),
    time: co.querySelector('video')?.currentTime,
    paused: co.querySelector('video')?.paused,
  };
});
```

## Common failure cases

| Failure | Why it misleads | Fix |
|---|---|---|
| Testing before rebuilding | Old `dist` screens | `npm run build` first; confirm stamped asset hash |
| Clicking `.intro__open` immediately without handling veil layering | Overlay intercepts pointer events | Fix stacking (`pointer-events: none` on veil/scrim; content above media) |
| Only screenshotting the cover | Does not prove hero/bottom | Capture cover, hero, transition, bottom |
| Assuming 3D scene opens automatically in headless | GPU/WebGL issues; opener skip needed | Click `.opener__skip` or test 2D templates; report 3D limitation |
| Looking at 1440 only | Mobile crop/overflow missed | Test 360/390/430/768/1024/1440 |
| Ignoring console errors | Three.js/media errors hidden | Record and separate pre-existing vs new errors |
| Committing temp QA scripts/screenshots | Repo dirt | Keep in temp folder |
| Saying "fixed" without viewing images | Violates verification rule | Read the screenshots; state what you saw and did not see |
| Not waiting for video `loadeddata` | Screenshot shows black/poster only | Wait for `.co__film.is-ready` or report actual ready state |

## Testing requirements

- Typecheck/build + registry/video/editor audits from `template-rendering-qa`.
- Screenshots of the required surfaces and viewports, inspected visually.
- State checks: overflow, poster naturalWidth, video count inside/outside hero,
  video readyState/paused/currentTime, console/page errors, failed requests.
- Reduced-motion and mobile checks.
- Before/after comparison when a previous screenshot exists; otherwise state
  that no before capture was available.

## Completion checklist

- [ ] Latest build served; real flows exercised through the UI.
- [ ] Screenshots captured for gallery, detail, editor, public cover/hero/bottom
      and mobile/desktop.
- [ ] All required widths checked; overflow measured.
- [ ] Video is in the opening/hero, not duplicated at bottom.
- [ ] Posters load; fallback visible; film plays or scrubs as configured.
- [ ] Console/network/media issues recorded and classified.
- [ ] Screenshots visually inspected; findings reported honestly.
- [ ] Temp files kept outside repo; only intended changes staged.

## References

- `scripts/video-opening-audit.mjs`, `scripts/template-registry-audit.mjs`,
  `scripts/editor-state-audit.mjs`
- `docs/VIDEO-ASSET-MAPPING.md`, `docs/VIDEO-DESIGN-MATRIX.md`
- `.agents/skills/template-rendering-qa/SKILL.md`
- `.agents/skills/accessibility/SKILL.md`
