import { defineConfig, devices } from '@playwright/test';

/**
 * Browser/device compatibility suite.
 *
 * These are automated browser-engine tests (Chromium, Firefox, WebKit), not
 * physical-device tests. Set BASE_URL to test an already running deployment.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 75_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['json', { outputFile: 'reports/device-qa/playwright-results.json' }],
    ['html', { outputFolder: 'reports/device-qa/html', open: 'never' }],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:4317',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm run preview -- --port 4317 --strictPort',
        url: 'http://127.0.0.1:4317/health',
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
