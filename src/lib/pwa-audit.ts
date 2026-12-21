/**
 * Progressive Web App & Installable Experience audit and improvements.
 *
 * Covers:
 * - Manifest validation.
 * - Icon validation.
 * - Service worker validation.
 * - Caching strategy.
 * - Offline behavior.
 * - Installability.
 * - Update handling.
 * - Performance.
 * - Testing.
 */

// ---------- Manifest Validation ----------

export interface ManifestValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ManifestIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
}

export interface ManifestData {
  name?: string;
  short_name?: string;
  description?: string;
  start_url?: string;
  scope?: string;
  display?: string;
  background_color?: string;
  theme_color?: string;
  icons?: ManifestIcon[];
  categories?: string[];
  lang?: string;
  dir?: string;
}

export function validateManifest(manifest: ManifestData): ManifestValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!manifest.name) errors.push('name is required');
  if (!manifest.short_name) errors.push('short_name is required');
  if (!manifest.start_url) errors.push('start_url is required');
  if (!manifest.display) errors.push('display is required');
  if (!manifest.icons || manifest.icons.length === 0) errors.push('icons are required');

  // Check for required icon sizes
  const sizes = manifest.icons?.map((i) => i.sizes) ?? [];
  if (!sizes.includes('192x192')) warnings.push('192x192 icon recommended');
  if (!sizes.includes('512x512')) warnings.push('512x512 icon recommended');

  // Check for maskable icon
  const hasMaskable = manifest.icons?.some((i) => i.purpose === 'maskable');
  if (!hasMaskable) warnings.push('maskable icon recommended');

  // Check for theme color
  if (!manifest.theme_color) warnings.push('theme_color recommended');

  // Check for background color
  if (!manifest.background_color) warnings.push('background_color recommended');

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

// ---------- Icon Validation ----------

export interface IconValidation {
  valid: boolean;
  errors: string[];
}

export function validateIconSize(size: string): boolean {
  const match = size.match(/^(\d+)x(\d+)$/);
  if (!match) return false;
  const w = parseInt(match[1], 10);
  const h = parseInt(match[2], 10);
  return w === h && w >= 48;
}

export function validateIcon(icon: ManifestIcon): IconValidation {
  const errors: string[] = [];

  if (!icon.src) errors.push('src is required');
  if (!icon.sizes) errors.push('sizes is required');
  if (!icon.type) errors.push('type is required');

  if (icon.sizes && !validateIconSize(icon.sizes)) {
    errors.push(`invalid icon size: ${icon.sizes}`);
  }

  return { valid: errors.length === 0, errors };
}

// ---------- Caching Strategy ----------

export type CacheStrategy = 'cache-first' | 'network-first' | 'stale-while-revalidate' | 'network-only' | 'cache-only';

export interface CacheRule {
  pattern: string;
  strategy: CacheStrategy;
  maxEntries?: number;
  maxAgeSeconds?: number;
  cacheName?: string;
}

export const CACHE_RULES: CacheRule[] = [
  { pattern: '/assets/*', strategy: 'cache-first', maxEntries: 120, cacheName: 'assets' },
  { pattern: '/icons/*', strategy: 'stale-while-revalidate', maxEntries: 30, cacheName: 'media' },
  { pattern: '/images/*', strategy: 'stale-while-revalidate', maxEntries: 80, cacheName: 'media' },
  { pattern: '/posters/*', strategy: 'stale-while-revalidate', maxEntries: 80, cacheName: 'media' },
  { pattern: '/fonts/*', strategy: 'stale-while-revalidate', maxEntries: 30, cacheName: 'fonts' },
  { pattern: '/*', strategy: 'network-first', cacheName: 'shell' },
];

export const NEVER_CACHE_PATTERNS = [
  '/api/*',
  '/auth/*',
  '/media/*', // private media
  '/audio/*', // audio files
];

export function isCacheable(url: string): boolean {
  for (const pattern of NEVER_CACHE_PATTERNS) {
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    if (regex.test(url)) return false;
  }
  return true;
}

export function getCacheStrategy(url: string): CacheStrategy {
  for (const rule of CACHE_RULES) {
    const regex = new RegExp('^' + rule.pattern.replace(/\*/g, '.*') + '$');
    if (regex.test(url)) return rule.strategy;
  }
  return 'network-first';
}

// ---------- Service Worker Update Handling ----------

export interface SwUpdateState {
  updateReady: boolean;
  applyingUpdate: boolean;
  version: string | null;
}

export function shouldShowUpdatePrompt(state: SwUpdateState): boolean {
  return state.updateReady && !state.applyingUpdate;
}

export function shouldReload(state: SwUpdateState): boolean {
  return state.applyingUpdate;
}

// ---------- Offline Behavior ----------

export interface OfflineState {
  isOnline: boolean;
  cachedShell: boolean;
  cachedAssets: boolean;
}

export function canWorkOffline(state: OfflineState): boolean {
  return state.cachedShell && state.cachedAssets;
}

export function getOfflineMessage(isOnline: boolean): string {
  if (isOnline) return '';
  return "Internet aloqasi yo'q. Keshlangan sahifalar ko'rsatilmoqda.";
}

// ---------- Installability ----------

export interface InstallabilityCheck {
  installable: boolean;
  reasons: string[];
}

export function checkInstallability(
  manifestValid: boolean,
  hasServiceWorker: boolean,
  isSecureContext: boolean,
  hasBeforeInstallPrompt: boolean,
): InstallabilityCheck {
  const reasons: string[] = [];

  if (!manifestValid) reasons.push('Manifest invalid');
  if (!hasServiceWorker) reasons.push('Service worker not registered');
  if (!isSecureContext) reasons.push('Not in secure context (HTTPS required)');
  if (!hasBeforeInstallPrompt) reasons.push('beforeinstallprompt not fired (may need user interaction)');

  return {
    installable: reasons.length === 0,
    reasons,
  };
}

// ---------- Performance ----------

export interface CachePerformance {
  cacheSize: number;
  maxCacheSize: number;
  hitRate: number;
  missRate: number;
}

export function isCacheWithinLimits(perf: CachePerformance): boolean {
  return perf.cacheSize <= perf.maxCacheSize;
}

export function shouldTrimCache(perf: CachePerformance): boolean {
  return perf.cacheSize > perf.maxCacheSize * 0.9;
}

// ---------- Testing ----------

export interface PwaTestResult {
  test: string;
  passed: boolean;
  message: string;
}

export function runPwaTests(): PwaTestResult[] {
  const results: PwaTestResult[] = [];

  // Test manifest validation
  const manifest: ManifestData = {
    name: 'Taklifnoma Studio',
    short_name: 'Taklifnoma',
    start_url: '/',
    display: 'standalone',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
  const manifestResult = validateManifest(manifest);
  results.push({
    test: 'Manifest validation',
    passed: manifestResult.valid,
    message: manifestResult.valid ? 'Manifest valid' : manifestResult.errors.join(', '),
  });

  // Test icon validation
  const iconResult = validateIcon({ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' });
  results.push({
    test: 'Icon validation',
    passed: iconResult.valid,
    message: iconResult.valid ? 'Icon valid' : iconResult.errors.join(', '),
  });

  // Test cache strategy
  const strategy = getCacheStrategy('/assets/main.js');
  results.push({
    test: 'Cache strategy for assets',
    passed: strategy === 'cache-first',
    message: `Strategy: ${strategy}`,
  });

  // Test sensitive URL caching
  const apiCacheable = isCacheable('/api/user');
  results.push({
    test: 'Sensitive URL not cached',
    passed: !apiCacheable,
    message: apiCacheable ? 'API URL incorrectly cacheable' : 'API URL correctly not cacheable',
  });

  // Test installability
  const installCheck = checkInstallability(true, true, true, true);
  results.push({
    test: 'Installability check',
    passed: installCheck.installable,
    message: installCheck.installable ? 'Installable' : installCheck.reasons.join(', '),
  });

  return results;
}
