import { test, expect, type Page } from '@playwright/test';

/**
 * Core regression journeys added during the independent audit.
 * These are Chromium/Firefox/WebKit browser tests, not physical-device tests.
 */

async function blockMedia(page: Page) {
  await page.route('**/*.{mp4,webm,mp3,wav,m4a,ogg}', (route) => route.abort());
}

async function startFromCatalog(page: Page) {
  await page.goto('/shablonlar');
  await expect(page.locator('.tcard').first()).toBeVisible({ timeout: 20_000 });
  await page.locator('.tcard').first().locator('.tcard__btn--use').click();
  await expect(page).toHaveURL(/\/editor\//);
  await expect(page.locator('#firstName')).toBeVisible();
  await page.waitForTimeout(500);
  return page.url().split('/editor/')[1];
}

async function publishFromEditor(page: Page, label: RegExp = /Nashr etish/i) {
  await page.locator('.editor__bar button').filter({ hasText: label }).first().click();
  const dialog = page.locator('.modal, [role="dialog"]').first();
  await expect(dialog).toBeVisible();
  await dialog.locator('button').filter({ hasText: label }).first().click();
  await page.waitForTimeout(800);
}

async function readInvitation(page: Page, id: string) {
  return page.evaluate((invitationId) => {
    const saved = JSON.parse(localStorage.getItem('taklifnoma-studio.v1') || '{}');
    const items: Array<Record<string, unknown>> = saved.invitations ?? saved.state?.invitations ?? [];
    return items.find((item) => item.id === invitationId) ?? null;
  }, id);
}

async function openPublic(page: Page, slug: string) {
  await page.goto(`/i/${slug}`);
  await page.waitForLoadState('domcontentloaded');
  const open = page.locator('.intro__open');
  await page.waitForTimeout(600);
  if (await open.isVisible().catch(() => false)) await open.click();
  await expect(page.locator('.public-page main, .xp main').first()).toBeVisible({ timeout: 12_000 });
}

test.beforeEach(async ({ page }) => {
  await blockMedia(page);
});

test('mobile editor keeps undo/redo, persists Unicode text, and preserves content on template switch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await startFromCatalog(page);

  // Mobile toolbar must expose touch undo/redo controls.
  const history = page.locator('.editor__history');
  await expect(history).toBeVisible();
  const undoButton = history.locator('button').first();
  const redoButton = history.locator('button').nth(1);
  expect((await undoButton.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(40);

  const longName = 'Азиза-Меҳрибонумважудаёҳамжудаузун 🎉 O‘ktamova';
  await page.locator('#firstName').fill(longName);
  await page.locator('#secondName').fill('Sardor O‘ktamov-Маҳмудов');
  await page.waitForTimeout(650);

  await undoButton.click();
  await expect(page.locator('#firstName')).not.toHaveValue(longName);
  await redoButton.click();
  await expect(page.locator('#firstName')).toHaveValue(longName);

  await page.waitForTimeout(700);
  await page.reload();
  await expect(page.locator('#firstName')).toHaveValue(longName, { timeout: 10_000 });
  await expect(page.locator('#secondName')).toHaveValue('Sardor O‘ktamov-Маҳмудов');

  // Switching template keeps host-authored content and persists the switch.
  await page.locator('.ws-nav__item').nth(1).click();
  const select = page.locator('#template-switch');
  await expect(select).toBeVisible();
  const beforeTemplate = await select.inputValue();
  const options = await select.locator('option').evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value));
  const nextTemplate = options.find((value) => value !== beforeTemplate);
  expect(nextTemplate).toBeTruthy();
  await select.selectOption(nextTemplate as string);
  await expect(page.locator('.ws-nav__item').first()).toBeVisible();
  await page.locator('.ws-nav__item').first().click();
  await expect(page.locator('#firstName')).toHaveValue(longName);
  await page.waitForTimeout(700);

  const stored = await readInvitation(page, id);
  expect(stored?.templateId).toBe(nextTemplate);
  expect((stored?.content as { firstName?: string }).firstName).toBe(longName);

  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: width <= 480 ? 800 : 900 });
    await page.waitForTimeout(160);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `editor horizontal overflow at ${width}px`).toBeLessThanOrEqual(1);
  }
});

test('published invitation can be updated without unpublishing and stays frozen until republish', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await startFromCatalog(page);
  await page.locator('#firstName').fill('Aziza');
  await page.locator('#secondName').fill('Sardor');
  await page.locator('#venue').fill('«Navro‘z» to‘yxonasi');
  await page.waitForTimeout(650);
  await publishFromEditor(page);

  await expect
    .poll(async () => {
      const item = await readInvitation(page, id);
      return (item as { status?: string } | null)?.status;
    })
    .toBe('published');
  const published = await readInvitation(page, id);
  const slug = (published as { slug: string }).slug;
  expect((published as { publishedSnapshot: { version: number } }).publishedSnapshot.version).toBe(1);

  await openPublic(page, slug);
  await expect(page.locator('body')).toContainText('Aziza');

  // Edit the draft. Guests must still see the last published snapshot.
  await page.goto(`/editor/${id}`);
  await expect(page.locator('#firstName')).toBeVisible();
  await page.locator('#firstName').fill('Dilnoza');
  await page.waitForTimeout(700);
  await openPublic(page, slug);
  const liveBeforeUpdate = await page.locator('body').innerText();
  expect(liveBeforeUpdate).toContain('Aziza');
  expect(liveBeforeUpdate).not.toContain('Dilnoza');

  // The editor offers an explicit update action and increments the snapshot version.
  await page.goto(`/editor/${id}`);
  await expect(page.locator('.editor__bar button').filter({ hasText: /Yangilab nashr etish/i }).first()).toBeVisible();
  await publishFromEditor(page, /Yangilab nashr etish/i);

  await expect
    .poll(async () => {
      const item = await readInvitation(page, id);
      const snapshot = (item as { publishedSnapshot?: { content?: { firstName?: string }; version?: number } } | null)?.publishedSnapshot;
      return `${snapshot?.content?.firstName}:${snapshot?.version}`;
    })
    .toBe('Dilnoza:2');
  const stillPublished = await readInvitation(page, id);
  expect((stillPublished as { status: string }).status).toBe('published');
  expect((stillPublished as { slug: string }).slug).toBe(slug);

  await openPublic(page, slug);
  const liveAfterUpdate = await page.locator('body').innerText();
  expect(liveAfterUpdate).toContain('Dilnoza');
  expect(liveAfterUpdate).not.toContain('Aziza');
});

test('long Unicode content stays readable and does not overflow the public invitation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await startFromCatalog(page);
  const longName = 'Азиза-Меҳрибонумважудаёҳамжудаузун 🎉';
  await page.locator('#firstName').fill(longName);
  await page.locator('#secondName').fill('Sardor O‘ktamov-Маҳмудов');
  await page.locator('#venue').fill('«Navro‘z» to‘yxonasi, Toshkent shahri, Amir Temur shoh ko‘chasi 12');
  await page.waitForTimeout(700);
  await publishFromEditor(page);
  await expect
    .poll(async () => (await readInvitation(page, id) as { status?: string } | null)?.status)
    .toBe('published');
  const slug = (await readInvitation(page, id) as { slug: string }).slug;

  await openPublic(page, slug);
  await expect(page.locator('body')).toContainText('Азиза-Меҳрибонумважудаёҳамжудаузун');
  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width <= 480 ? 800 : 900 });
    await page.waitForTimeout(160);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `public invitation overflow with long names at ${width}px`).toBeLessThanOrEqual(1);
  }
});

test('reduced motion homepage does not request intro videos', async ({ page }) => {
  const mediaRequsts: string[] = [];
  page.on('request', (request) => {
    if (/\.(mp4|webm|mp3|wav|m4a)(\?|$)/.test(request.url())) mediaRequsts.push(request.url());
  });
  await page.goto('/');
  await expect(page.locator('h1').first()).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(900);
  expect(mediaRequsts).toEqual([]);
});

test('guest management is localized in English and editor tabs expose keyboard tab semantics', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('taklifnoma.language', 'en'));
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await startFromCatalog(page);

  await page.goto(`/boshqaruv/mehmonlar/${id}`);
  await expect(page.locator('#guest-name')).toBeVisible({ timeout: 15_000 });
  for (const label of ['Guest list', 'Door check-in', 'Answers', 'Devices', 'Public link']) {
    await expect(page.locator('body')).toContainText(label);
  }
  await expect(page.locator('#guest-name')).toHaveAttribute('placeholder', 'Guest name');
  await expect(page.locator('body')).not.toContainText('Mehmon ro‘yxati');

  await page.goto(`/editor/${id}`);
  await expect(page.locator('#firstName')).toBeVisible();
  const tabs = page.getByRole('tab');
  await expect(page.getByRole('tablist')).toBeVisible();
  await expect(tabs).toHaveCount(6);
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await tabs.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'false');
  await expect(page.locator('#editor-panel-design')).toHaveAttribute('role', 'tabpanel');
});

test('editor support feedback form validates and saves messages locally', async ({ page }) => {
  const id = await startFromCatalog(page);
  expect(id).toBeTruthy();
  await page.getByRole('button', { name: 'Yordam', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Yuborish' }).click();
  await expect(dialog.getByRole('alert')).toContainText('kamida 3 belgi');
  await dialog.locator('#support-subject').fill('Shablon rasm yuklanmadi');
  await dialog.locator('#support-message').fill('Telefonda rasm yuklashda xatolik chiqdi.');
  await dialog.getByRole('button', { name: 'Yuborish' }).click();
  await expect(dialog).toContainText('Shablon rasm yuklanmadi');
  const saved = await page.evaluate(() => localStorage.getItem('taklifnoma.support-tickets.v1'));
  expect(saved).toContain('Shablon rasm yuklanmadi');
  await page.reload();
  await expect(page.locator('#firstName')).toBeVisible();
  await page.getByRole('button', { name: 'Yordam', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Shablon rasm yuklanmadi');
});

test('guest creation rejects duplicates, persists, and personal links use the published slug', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await startFromCatalog(page);
  await page.goto(`/boshqaruv/mehmonlar/${id}`);
  await expect(page.locator('#guest-name')).toBeVisible({ timeout: 15_000 });

  await page.locator('#guest-name').fill('Ali Mehmon');
  await page.locator('#guest-group').fill('Oila');
  await page.locator('.guest-form button[type="submit"]').click();
  await expect(page.locator('body')).toContainText('Ali Mehmon');

  await page.locator('#guest-name').fill('Ali Mehmon');
  await page.locator('.guest-form button[type="submit"]').click();
  await expect(page.locator('[role="alert"], .field__error, .inline-notice').first()).toContainText(/ro‘yxatda bor/i);

  await page.waitForTimeout(700);
  await page.reload();
  await expect(page.locator('body')).toContainText('Ali Mehmon');
  const stored = (await readInvitation(page, id)) as {
    guests: Array<{ name: string; token: string }>;
  };
  expect(stored.guests).toHaveLength(1);
  expect(stored.guests[0].name).toBe('Ali Mehmon');

  // Publish, then open the personal link directly.
  await page.goto(`/editor/${id}`);
  await expect(page.locator('#firstName')).toBeVisible();
  await publishFromEditor(page);
  await expect
    .poll(async () => (await readInvitation(page, id) as { status?: string } | null)?.status)
    .toBe('published');
  const live = (await readInvitation(page, id)) as { slug: string; guests: Array<{ token: string }> };
  await openPublic(page, `${live.slug}/g/${live.guests[0].token}`);
  await expect(page.locator('body')).toContainText('Ali Mehmon');
});
