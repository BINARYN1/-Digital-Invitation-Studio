/**
 * Design Quality & Visual Regression Testing for Digital Invitation Studio.
 *
 * Provides:
 * - Important screens and template rendering states identification.
 * - Repeatable screenshot configurations.
* - Viewport testing matrix.
 * - Regression detection for layout, typography, spacing, images, video, animations, responsive.
 * - Test stability with deterministic data and controlled animation states.
 * - Documentation for running and updating visual tests.
 */

// ---------- Viewports ----------

export interface Viewport {
  name: string;
  width: number;
  height: number;
  device: string;
}

export const VIEWPORTS: Viewport[] = [
  { name: 'mobile-xs', width: 320, height: 568, device: 'Small phone' },
  { name: 'mobile-sm', width: 360, height: 640, device: 'Phone (360)' },
  { name: 'mobile-md', width: 375, height: 812, device: 'iPhone SE' },
  { name: 'mobile-lg', width: 390, height: 844, device: 'iPhone 14' },
  { name: 'mobile-xl', width: 430, height: 932, device: 'iPhone 14 Pro Max' },
  { name: 'tablet', width: 768, height: 1024, device: 'iPad' },
  { name: 'desktop-sm', width: 1024, height: 768, device: 'Small desktop' },
  { name: 'desktop-md', width: 1366, height: 768, device: 'Laptop' },
  { name: 'desktop-lg', width: 1920, height: 1080, device: 'Desktop' },
];

// ---------- Screens ----------

export type ScreenType =
  | 'homepage'
  | 'template-gallery'
  | 'editor'
  | 'public-invitation'
  | 'opening-experience'
  | 'template-detail'
  | 'dashboard'
  | 'login'
  | 'settings'
  | 'not-found';

export interface ScreenConfig {
  name: ScreenType;
  path: string;
  requiresAuth: boolean;
  requiresData: boolean;
  waitForSelector?: string;
  waitForTimeout?: number;
  disableAnimations?: boolean;
}

export const SCREENS: ScreenConfig[] = [
  { name: 'homepage', path: '/', requiresAuth: false, requiresData: false, waitForSelector: 'body', disableAnimations: true },
  { name: 'template-gallery', path: '/shablonlar', requiresAuth: false, requiresData: false, waitForSelector: '.template-grid', disableAnimations: true },
  { name: 'editor', path: '/muharrir', requiresAuth: true, requiresData: true, waitForSelector: '.editor', disableAnimations: true },
  { name: 'public-invitation', path: '/i/test-invitation', requiresAuth: false, requiresData: true, waitForSelector: '.xp', disableAnimations: true },
  { name: 'opening-experience', path: '/i/test-invitation', requiresAuth: false, requiresData: true, waitForSelector: '.intro', disableAnimations: false },
  { name: 'template-detail', path: '/shablonlar/test-template', requiresAuth: false, requiresData: false, waitForSelector: '.template-detail', disableAnimations: true },
  { name: 'dashboard', path: '/boshqaruv', requiresAuth: true, requiresData: true, waitForSelector: '.dashboard', disableAnimations: true },
  { name: 'login', path: '/kirish', requiresAuth: false, requiresData: false, waitForSelector: '.login-form', disableAnimations: true },
  { name: 'settings', path: '/sozlamalar', requiresAuth: true, requiresData: true, waitForSelector: '.settings', disableAnimations: true },
  { name: 'not-found', path: '/not-found-test', requiresAuth: false, requiresData: false, waitForSelector: 'body', disableAnimations: true },
];

// ---------- Regression Detection ----------

export type RegressionCategory =
  | 'layout'
  | 'typography'
  | 'spacing'
  | 'images'
  | 'video-placement'
  | 'animations'
  | 'responsive';

export interface RegressionCheck {
  category: RegressionCategory;
  description: string;
  selector?: string;
  property?: string;
  threshold?: number;
}

export const REGRESSION_CHECKS: RegressionCheck[] = [
  { category: 'layout', description: 'No horizontal overflow on mobile', selector: 'body', property: 'scrollWidth', threshold: 0 },
  { category: 'layout', description: 'Header visible on all viewports', selector: '.nav', property: 'display' },
  { category: 'typography', description: 'Font sizes within range', selector: 'h1', property: 'fontSize' },
  { category: 'typography', description: 'Line height readable', selector: 'p', property: 'lineHeight' },
  { category: 'spacing', description: 'Consistent gutter', selector: '.container', property: 'padding' },
  { category: 'images', description: 'Images not broken', selector: 'img', property: 'naturalWidth' },
  { category: 'video-placement', description: 'Video in correct container', selector: 'video', property: 'display' },
  { category: 'animations', description: 'Animations disabled in screenshots', selector: 'body', property: 'animation' },
  { category: 'responsive', description: 'Mobile layout stacks vertically', selector: '.grid', property: 'flexDirection' },
];

// ---------- Test Configuration ----------

export interface VisualTestConfig {
  screen: ScreenType;
  viewport: Viewport;
  disableAnimations: boolean;
  waitForSelector?: string;
  waitForTimeout: number;
  screenshotName: string;
  fullPage: boolean;
  maskSelectors?: string[];
}

export function createVisualTestConfig(
  screen: ScreenType,
  viewport: Viewport,
): VisualTestConfig {
  const screenConfig = SCREENS.find((s) => s.name === screen);
  if (!screenConfig) throw new Error(`Unknown screen: ${screen}`);

  return {
    screen,
    viewport,
    disableAnimations: screenConfig.disableAnimations ?? true,
    waitForSelector: screenConfig.waitForSelector,
    waitForTimeout: screenConfig.waitForTimeout ?? 1000,
    screenshotName: `${screen}-${viewport.name}`,
    fullPage: true,
    maskSelectors: ['[data-dynamic]', '.timestamp', '.random'],
  };
}

// ---------- Deterministic Test Data ----------

export interface TestInvitationData {
  id: string;
  title: string;
  templateId: string;
  content: Record<string, unknown>;
  design: Record<string, unknown>;
}

export const TEST_INVITATION: TestInvitationData = {
  id: 'test-invitation-001',
  title: 'Test Tadbir',
  templateId: 'video-wedding-1',
  content: {
    eventTitle: 'Test Tadbir',
    firstName: 'Ali',
    secondName: 'Vali',
    dateISO: '2027-06-15',
    timeText: '18:00',
    venue: 'Test Venue',
    address: 'Test Address, Tashkent',
    message: 'Test message for visual regression.',
  },
  design: {
    palette: { name: 'gold' },
    font: 'serif',
  },
};

// ---------- Animation Control ----------

export function getAnimationDisableCSS(): string {
  return `
    *, *::before, *::after {
      animation-duration: 0s !important;
      animation-delay: 0s !important;
      transition-duration: 0s !important;
      transition-delay: 0s !important;
    }
  `;
}

export function getReducedMotionCSS(): string {
  return `
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    }
  `;
}

// ---------- Screenshot Naming ----------

export function getScreenshotPath(screen: ScreenType, viewport: Viewport): string {
  return `screenshots/${screen}/${viewport.name}.png`;
}

export function getBaselinePath(screen: ScreenType, viewport: Viewport): string {
  return `baselines/${screen}/${viewport.name}.png`;
}

export function getDiffPath(screen: ScreenType, viewport: Viewport): string {
  return `diffs/${screen}/${viewport.name}.png`;
}

// ---------- Test Stability ----------

export interface StabilityConfig {
  retryCount: number;
  retryDelay: number;
  timeout: number;
  threshold: number; // pixel diff threshold
}

export const DEFAULT_STABILITY_CONFIG: StabilityConfig = {
  retryCount: 3,
  retryDelay: 1000,
  timeout: 30000,
  threshold: 0.1, // 0.1% pixel diff
};

// ---------- Flaky Test Prevention ----------

export function getFlakyPreventionRules(): string[] {
  return [
    'Disable all animations before screenshot.',
    'Wait for network idle before screenshot.',
    'Use deterministic test data (no random values).',
    'Mask dynamic content (timestamps, random IDs).',
    'Use fixed viewport sizes.',
    'Wait for fonts to load.',
    'Wait for images to load.',
    'Use consistent locale and timezone.',
    'Disable smooth scrolling.',
    'Set fixed device pixel ratio.',
  ];
}

// ---------- Documentation ----------

export function getVisualTestDocumentation(): string {
  return `
# Visual Regression Testing Guide

## Running Tests

\`\`\`bash
# Run all visual tests
npm run test:visual

# Run specific screen
npm run test:visual -- --screen=homepage

# Run specific viewport
npm run test:visual -- --viewport=mobile-sm

# Update baselines
npm run test:visual -- --update
\`\`\`

## Test Structure

- Screenshots: \`screenshots/{screen}/{viewport}.png\`
- Baselines: \`baselines/{screen}/{viewport}.png\`
- Diffs: \`diffs/{screen}/{viewport}.png\`

## Adding New Tests

1. Add screen to SCREENS array.
2. Add viewports to test matrix.
3. Create test data in TEST_INVITATION.
4. Run with --update to create baselines.

## Updating Baselines

1. Review diff images.
2. If changes are intentional, run with --update.
3. Commit new baselines.

## Troubleshooting

- Flaky tests: Check animation disable and wait conditions.
- Missing elements: Verify waitForSelector.
- Timeout: Increase waitForTimeout.
  `;
}
