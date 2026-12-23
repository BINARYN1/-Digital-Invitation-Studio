import { test, expect, type Page } from '@playwright/test';

/**
 * Universal device / responsive / cross-browser checks.
 *
 * Media requests are blocked on purpose in these tests: a guest must still
 * read and use the invitation when video or audio cannot load, and it keeps the
 * suite fast. Reduced motion is enabled globally in playwright.config.ts.
 */

const VIEWPORTS = [320, 360, 375, 390, 414, 430, 480, 600, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920, 2560];
const MEDIA_PATTERN = '**/*.{mp4,webm,mp3,wav,m4a,ogg}';

const ROUTES = [
  '/',
  '/shablonlar',
  '/kategoriya/nikoh',
  '/shablon/video-wedding-1-garden',
  '/boshqaruv',
  '/maxfiylik',
  '/shartlar',
];

async function blockMedia(page: Page) {
  await page.route(MEDIA_PATTERN, (route) => route.abort());
}

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`PAGEERROR: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    // Aborted media requests are expected in this suite.
    if (text.includes('ERR_FAILED') || text.includes('net::ERR_ABORTED')) return;
    errors.push(`CONSOLE: ${text}`);
  });
  return errors;
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const doc = document.documentElement;
    const offenders: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const style = getComputedStyle(el);
      if (style.position === 'fixed' || style.visibility === 'hidden' || style.display === 'none') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right <= vw + 1 && rect.left >= -1) continue;
      let parent = el.parentElement;
      let clipped = false;
      while (parent && parent !== document.body) {
        const parentStyle = getComputedStyle(parent);
        if (['auto', 'scroll', 'hidden', 'clip'].includes(parentStyle.overflowX)) {
          clipped = true;
          break;
        }
        parent = parent.parentElement;
      }
      if (!clipped) {
        offenders.push(
          `${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 2).join('.')} [${Math.round(rect.left)}..${Math.round(rect.right)}]`,
        );
      }
      if (offenders.length >= 5) break;
    }
    return {
      viewport: vw,
      scrollWidth: doc.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      offenders,
    };
  });
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const data = await horizontalOverflow(page);
  expect(
    data.scrollWidth,
    `${label}: document scrollWidth ${data.scrollWidth} > viewport ${data.viewport}; offenders: ${data.offenders.join(', ')}`,
  ).toBeLessThanOrEqual(data.viewport + 1);
  expect(
    data.offenders,
    `${label}: elements outside viewport (${data.viewport}px)`,
  ).toEqual([]);
}

async function waitForPage(page: Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.locator('.nav').waitFor({ state: 'visible', timeout: 20_000 });
  await page.waitForTimeout(450);
}

/** Catalog -> first template -> editor -> publish -> returns the local invitation. */
async function publishFirstInvitation(page: Page, title?: string) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/shablonlar');
  await waitForPage(page);
  const firstCard = page.locator('.tcard').first();
  await expect(firstCard).toBeVisible();
  await firstCard.locator('.tcard__btn--use').click();
  await expect(page).toHaveURL(/\/editor\//);
  await page.locator('.editor__bar').waitFor({ state: 'visible' });
  await page.waitForTimeout(500);

  if (title) {
    await page.locator('#invitation-title').fill(title);
    await page.waitForTimeout(700);
    await page.reload();
    await expect(page.locator('#invitation-title')).toHaveValue(title);
  }

  await page.locator('.editor__bar button').filter({ hasText: /Nashr etish/i }).first().click();
  const dialog = page.locator('.modal, [role="dialog"]').first();
  await expect(dialog).toBeVisible();
  await dialog.locator('button').filter({ hasText: /^Nashr etish$/ }).click();
  await expect(page.locator('.editor__bar')).toContainText(/Nashr etilgan/i, { timeout: 10_000 });

  // Autosave is debounced by 450 ms; wait for the published state to reach storage.
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const state = JSON.parse(localStorage.getItem('taklifnoma-studio.v1') || '{}');
        const invitations = state.invitations ?? state.state?.invitations ?? [];
        const invitation = invitations.find((item: { status: string }) => item.status === 'published');
        return invitation?.status ?? null;
      }),
    )
    .toBe('published');

  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('taklifnoma-studio.v1') || '{}'));
  const invitations = state.invitations ?? state.state?.invitations ?? [];
  const invitation = invitations.find((item: { status: string }) => item.status === 'published');
  expect(invitation, 'published invitation in local state').toBeTruthy();
  expect(invitation.slug).toBeTruthy();
  expect(invitation.publishedSnapshot).toBeTruthy();
  return invitation as { id: string; slug: string; title: string; status: string; rsvps: unknown[]; views: unknown[] };
}

test.beforeEach(async ({ page }) => {
  await blockMedia(page);
});

test('required viewport widths have no horizontal overflow on key pages', async ({ page }) => {
  const errors = trackErrors(page);
  test.setTimeout(150_000);
  for (const route of ROUTES) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await waitForPage(page);
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: width <= 480 ? 800 : 900 });
      await page.waitForTimeout(90);
      await expectNoHorizontalOverflow(page, `${route} @ ${width}px`);
    }
  }
  expect(errors, `console/page errors:\n${errors.join('\n')}`).toEqual([]);
});

test('navigation switches cleanly between desktop links and burger menu', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await waitForPage(page);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(150);
  await expect(page.locator('.nav__links')).toBeVisible();
  await expect(page.locator('.nav__burger')).toBeHidden();

  // 1024px landscape tablet: the full menu does not fit, so the burger shows.
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(150);
  await expect(page.locator('.nav__links')).toBeHidden();
  await expect(page.locator('.nav__burger')).toBeVisible();
  await expectNoHorizontalOverflow(page, 'home @ 1024px');

  await page.locator('.nav__burger').click();
  const mobileMenu = page.locator('.nav__mobile');
  await expect(mobileMenu).toBeVisible();
  const firstLink = mobileMenu.locator('.nav__mobile-link').first();
  const box = await firstLink.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Escape');
  await expect(mobileMenu).toBeHidden();

  // 320px small phone.
  await page.setViewportSize({ width: 320, height: 640 });
  await page.waitForTimeout(150);
  await expect(page.locator('.nav__burger')).toBeVisible();
  await expectNoHorizontalOverflow(page, 'home @ 320px');
  expect(errors).toEqual([]);
});

test('catalog search, preview modal and template selection work on a narrow viewport', async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/shablonlar');
  await waitForPage(page);
  await expect(page.locator('.tcard').first()).toBeVisible();

  const search = page.locator('.mk-search input');
  const totalBefore = await page.locator('.tcard').count();
  await search.fill('Oqshom');
  await expect(page).toHaveURL(/[?&]q=Oqshom/);
  await expect.poll(async () => page.locator('.tcard').count()).toBeLessThan(totalBefore);
  const filteredCount = await page.locator('.tcard').count();
  expect(filteredCount).toBeGreaterThan(0);
  expect(filteredCount).toBeLessThan(totalBefore);

  // Preview dialog must fit inside the 390px viewport.
  await page.locator('.tcard').first().locator('.tcard__btn:not(.tcard__btn--use)').click();
  const dialog = page.locator('[role="dialog"]').first();
  await expect(dialog).toBeVisible();
  const dialogBox = await dialog.boundingBox();
  expect(dialogBox).not.toBeNull();
  expect((dialogBox?.x ?? 0)).toBeGreaterThanOrEqual(0);
  expect((dialogBox?.x ?? 0) + (dialogBox?.width ?? 0)).toBeLessThanOrEqual(391);
  await expectNoHorizontalOverflow(page, 'template preview dialog @ 390px');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  // Start from the filtered template.
  await page.locator('.tcard').first().locator('.tcard__btn--use').click();
  await expect(page).toHaveURL(/\/editor\//);
  await expect(page.locator('.editor__bar')).toBeVisible();

  // Editor works without horizontal overflow on phone widths.
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: width <= 480 ? 800 : 900 });
    await page.waitForTimeout(200);
    await expectNoHorizontalOverflow(page, `editor @ ${width}px`);
  }
  expect(errors).toEqual([]);
});

test('mobile editor saves, publishes, and the public invitation accepts RSVP', async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const customTitle = 'Aziza va Sardor — Mobil sinov';
  const invitation = await publishFirstInvitation(page, customTitle);
  expect(invitation.title).toBe(customTitle);

  // Open the published invitation directly (no preview flag, no sign-in).
  await page.goto(`/i/${invitation.slug}`);
  await page.waitForLoadState('domcontentloaded');
  const openButton = page.locator('.intro__open');
  await openButton.waitFor({ state: 'visible', timeout: 20_000 });
  await expectNoHorizontalOverflow(page, 'public invitation cover @ 390px');
  await openButton.click();

  // Reduced motion + blocked media still reach the invitation content.
  const main = page.locator('.public-page main, .xp main').first();
  await expect(main).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('body')).toContainText(/Aziza/i);
  await page.waitForTimeout(400);
  await expect(page.locator('button')).not.toHaveCount(0);

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: width <= 480 ? 800 : 900 });
    await page.waitForTimeout(180);
    await expectNoHorizontalOverflow(page, `public invitation @ ${width}px`);
  }

  // RSVP: empty submit is blocked and announced, valid submit is stored.
  await page.setViewportSize({ width: 390, height: 844 });
  const rsvp = page.locator('[class*="rsvp"]').first();
  await rsvp.scrollIntoViewIfNeeded();
  const submit = rsvp.locator('button[type="submit"]');
  await submit.click();
  await expect(page.locator('[role="alert"]').first()).toContainText(/Ismingizni kiriting/i);
  await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();

  await rsvp.locator('input[type="text"], input:not([type])').first().fill('Test Mehmon');
  await submit.click();
  await expect(rsvp).toContainText(/JAVOB SAQLANDI/i, { timeout: 10_000 });
  await expect(rsvp).toContainText(/Test Mehmon/);

  // The success screen renders before the 450 ms autosave; wait for storage.
  await expect
    .poll(async () =>
      page.evaluate((slug) => {
        const saved = JSON.parse(localStorage.getItem('taklifnoma-studio.v1') || '{}');
        const invitations = saved.invitations ?? saved.state?.invitations ?? [];
        const local = invitations.find((item: { slug: string }) => item.slug === slug);
        return local?.rsvps?.length ?? 0;
      }, invitation.slug),
    )
    .toBe(1);

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('taklifnoma-studio.v1') || '{}'));
  const invitations = saved.invitations ?? saved.state?.invitations ?? [];
  const local = invitations.find((item: { slug: string }) => item.slug === invitation.slug);
  expect(local?.rsvps?.length).toBe(1);
  expect(local.rsvps[0]).toMatchObject({ name: 'Test Mehmon', answer: 'yes', seats: 1 });
  expect(local?.views?.length).toBeGreaterThanOrEqual(1);
  expect(errors).toEqual([]);
});

test('public invitation renders content with media blocked and reduced motion', async ({ page }) => {
  const errors = trackErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 800 });
  const invitation = await publishFirstInvitation(page);

  await page.goto(`/i/${invitation.slug}`);
  await page.waitForLoadState('domcontentloaded');
  await page.locator('.intro__open').waitFor({ state: 'visible', timeout: 20_000 });

  // Publish created a snapshot; the public page must not show a broken canvas.
  await page.locator('.intro__open').click();
  await expect(page.locator('.public-page main, .xp main').first()).toBeVisible({ timeout: 10_000 });
  const bodyText = await page.locator('body').innerText();
  expect(bodyText.length).toBeGreaterThan(120);
  expect(bodyText).toMatch(/RSVP/i);
  expect(bodyText).toMatch(/NIKOH|To‘y|Nikoh/i);
  for (const width of [320, 360, 768]) {
    await page.setViewportSize({ width, height: width <= 480 ? 800 : 900 });
    await page.waitForTimeout(160);
    await expectNoHorizontalOverflow(page, `media-blocked invitation @ ${width}px`);
  }
  expect(errors).toEqual([]);
});

test('main pages have usable touch targets on a 390px phone viewport', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const pages: Array<{ path: string; ready?: string }> = [
    { path: '/', ready: '.nav' },
    { path: '/shablonlar', ready: '.tcard' },
    { path: '/shablon/video-wedding-1-garden', ready: '.nav' },
    { path: '/boshqaruv', ready: '.nav' },
  ];
  for (const entry of pages) {
    await page.goto(entry.path);
    await waitForPage(page);
    if (entry.ready) await page.locator(entry.ready).first().waitFor({ state: 'visible' });
    const smallTargets = await page.evaluate(() => {
      const small: string[] = [];
      const selector =
        'a[href], button, input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea, summary, [role="button"]';
      for (const el of document.querySelectorAll<HTMLElement>(selector)) {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        if (el.closest('.visually-hidden')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        // Inline text links inside prose are exempt from target sizing.
        if (el.tagName === 'A' && style.display === 'inline') continue;
        if (rect.height < 24 || rect.width < 24) {
          small.push(
            `${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 2).join('.')} ${Math.round(rect.width)}x${Math.round(rect.height)} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24)}"`,
          );
        }
      }
      return small;
    });
    expect(
      smallTargets,
      `touch targets under 24px on ${entry.path} at 390px:\n${smallTargets.join('\n')}`,
    ).toEqual([]);
  }
});

test('key layouts hold at 200% zoom proxy widths (640px and 320px)', async ({ page }) => {
  // Browser zoom at 200% halves the CSS viewport. 640px and 320px exercise the
  // same layout constraints without changing devicePixelRatio.
  for (const width of [640, 320]) {
    await page.setViewportSize({ width, height: 480 });
    await page.goto('/');
    await waitForPage(page);
    await expectNoHorizontalOverflow(page, `home zoom proxy @ ${width}px`);
    await page.goto('/shablonlar');
    await waitForPage(page);
    await expectNoHorizontalOverflow(page, `catalog zoom proxy @ ${width}px`);
  }
});
