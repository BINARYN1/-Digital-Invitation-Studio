import { test, expect } from '@playwright/test';

test('malformed saved invitations are skipped without crashing dashboard or catalog', async ({ page }) => {
  await page.route('**/*.{mp4,webm,mp3,wav,m4a,ogg}', (route) => route.abort());
  await page.goto('/shablonlar');
  await expect(page.locator('.tcard').first()).toBeVisible({ timeout: 20_000 });
  const storageBefore = await page.evaluate(() => localStorage.getItem('taklifnoma-studio.v1'));

  // Corrupt existing workspace by adding unreadable records.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('taklifnoma-studio.v1') || '{}');
    saved.invitations = [null, { id: 'broken' }, ...(saved.invitations ?? [])];
    localStorage.setItem('taklifnoma-studio.v1', JSON.stringify(saved));
  });
  await page.goto('/boshqaruv');
  await page.waitForTimeout(500);
  await expect(page.locator('body')).not.toContainText('Nimadir noto‘g‘ri ketdi');
  await expect(page.locator('.sys-notice--error')).toContainText('2 ta saqlangan loyiha o‘qilmadi');
  await page.goto('/shablonlar');
  await expect(page.locator('.tcard').first()).toBeVisible();

  // A payload with no readable invitations must still open normally.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('taklifnoma-studio.v1') || '{}');
    saved.invitations = [null, { id: 'broken' }];
    localStorage.setItem('taklifnoma-studio.v1', JSON.stringify(saved));
  });
  await page.goto('/boshqaruv');
  await page.waitForTimeout(400);
  await expect(page.locator('body')).not.toContainText('Nimadir noto‘g‘ri ketdi');
  await expect(page.locator('.sys-notice--error')).toContainText('2 ta saqlangan loyiha o‘qilmadi');
  expect(storageBefore === null || typeof storageBefore === 'string').toBe(true);
});
