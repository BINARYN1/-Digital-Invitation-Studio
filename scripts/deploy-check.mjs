#!/usr/bin/env node
/**
 * Deployment readiness check. No network calls, no secrets.
 *
 * Usage:
 *   node scripts/deploy-check.mjs            # config + dist check (run after build)
 *   node scripts/deploy-check.mjs --config-only
 *
 * Verifies the real repository configuration: Vercel rewrites (including SPA
 * refresh for nested invitation URLs), health endpoints, cache/security
 * headers, required API files, and the built dist/ output.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function looksLikeSecret(value) {
  const text = String(value ?? '').trim();
  if (!text) return false;
  if (text.startsWith('sb_secret_')) return true;
  if (/^sk-[A-Za-z0-9_-]{16,}$/.test(text)) return true;
  const parts = text.split('.');
  return parts.length === 3 && parts.every((part) => part.length > 8);
}

/** Parses the KEY=VALUE pairs of an env example without evaluating comments. */
export function parseExampleValues(text) {
  const values = {};
  for (const rawLine of String(text ?? '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(line);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[match[1]] = value;
  }
  return values;
}

/**
 * Checks the deployment configuration in the repository.
 * Returns { errors: string[], checks: string[] }.
 */
export function checkRepoConfig(root = DEFAULT_ROOT) {
  const errors = [];
  const checks = [];
  const pass = (message) => checks.push(message);
  const fail = (message) => errors.push(message);

  const requiredFiles = [
    'vercel.json',
    'vite.config.ts',
    'api/ai.ts',
    'api/og.ts',
    'api/sitemap.ts',
    'api/health.ts',
    'api/health/ready.ts',
    'api/_health-core.ts',
    'src/lib/env.ts',
    '.env.example',
    '.env.development.example',
    '.env.production.example',
  ];
  for (const file of requiredFiles) {
    if (!existsSync(resolve(root, file))) fail(`Missing required file: ${file}`);
  }
  if (checks.length === 0 && errors.length === 0) pass('Required config and API files exist');
  if (existsSync(resolve(root, 'vite.config.js'))) {
    fail('Duplicate vite.config.js exists; Vite would load it before vite.config.ts.');
  } else {
    pass('Single Vite config (vite.config.ts)');
  }

  let vercel = null;
  try {
    vercel = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'));
  } catch (error) {
    fail(`vercel.json is not valid JSON: ${error instanceof Error ? error.message : 'parse error'}`);
  }

  if (vercel) {
    const rewrites = Array.isArray(vercel.rewrites) ? vercel.rewrites : [];
    for (const [source, destination] of [
      ['/health', '/api/health'],
      ['/health/ready', '/api/health/ready'],
      ['/sitemap.xml', '/api/sitemap'],
    ]) {
      if (!rewrites.some((rewrite) => rewrite.source === source && rewrite.destination === destination)) {
        fail(`Missing rewrite: ${source} -> ${destination}`);
      }
    }
    const crawlerOg = rewrites.some(
      (rewrite) =>
        rewrite.source === '/i/:slug' &&
        rewrite.destination === '/api/og?slug=:slug' &&
        Array.isArray(rewrite.has) &&
        rewrite.has.some((condition) => condition.key === 'user-agent'),
    );
    const crawlerGuestOg = rewrites.some(
      (rewrite) =>
        rewrite.source === '/i/:slug/g/:token' &&
        rewrite.destination === '/api/og?slug=:slug&noindex=1',
    );
    if (!crawlerOg || !crawlerGuestOg) fail('Missing crawler sharing rewrites for /i/:slug and /i/:slug/g/:token');
    else pass('Crawler sharing rewrites exist');

    const spaRewrite = rewrites.find((rewrite) => rewrite.destination === '/index.html');
    if (!spaRewrite) {
      fail('Missing SPA fallback rewrite to /index.html');
    } else {
      let regex = null;
      try {
        regex = new RegExp(`^${spaRewrite.source}$`);
      } catch {
        fail(`SPA rewrite source is not a valid pattern: ${spaRewrite.source}`);
      }
      if (regex) {
        const mustMatch = ['/', '/shablonlar', '/shablon/lux-editorial-1', '/i/demo-slug', '/i/demo-slug/g/token123', '/editor/abc', '/admin', '/boshqaruv/mehmonlar/1'];
        const mustNotMatch = ['/api/ai', '/assets/index.js', '/media/intro-desktop.mp4', '/audio/a-new-life.mp3', '/posters/garden-path-desktop.jpg', '/icons/icon-192.png', '/images/og-default.jpg', '/health', '/health/ready', '/robots.txt', '/sitemap.xml', '/sw.js', '/manifest.webmanifest'];
        for (const sample of mustMatch) {
          if (!regex.test(sample)) fail(`SPA fallback does not match route: ${sample}`);
        }
        for (const sample of mustNotMatch) {
          if (regex.test(sample)) fail(`SPA fallback wrongly matches static/API path: ${sample}`);
        }
        if (errors.length === 0) pass('SPA fallback covers nested invitation URLs and excludes API/static paths');
      }
    }

    const headers = Array.isArray(vercel.headers) ? vercel.headers : [];
    const headerValue = (source, name) =>
      headers
        .filter((entry) => entry.source === source)
        .flatMap((entry) => entry.headers ?? [])
        .find((header) => header.key.toLowerCase() === name.toLowerCase())?.value ?? '';
    const globalHeaders = headerValue('/(.*)', 'X-Content-Type-Options');
    for (const name of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy', 'Strict-Transport-Security']) {
      if (!headerValue('/(.*)', name)) fail(`Missing global security header: ${name}`);
    }
    if (globalHeaders) pass('Security headers configured');
    if (!headerValue('/assets/(.*)', 'Cache-Control').includes('immutable')) {
      fail('Hashed /assets/* responses must be served with immutable cache headers');
    }
    if (!headerValue('/sw.js', 'Cache-Control').includes('no-cache') && !headerValue('/sw.js', 'Cache-Control').includes('max-age=0')) {
      fail('/sw.js must not be long-cached');
    }
    if (!headerValue('/media/(.*)', 'Cache-Control') || !headerValue('/media/(.*)', 'Cache-Control').includes('max-age=')) {
      fail('Large media needs an explicit cache policy');
    }
    if (headerValue('/media/(.*)', 'Cache-Control').includes('immutable')) {
      fail('/media/* filenames are not content-hashed; do not mark them immutable');
    }
    if (errors.length === 0) pass('Cache headers are explicit for assets, media, audio, images, sw.js');
  }

  const exampleText = existsSync(resolve(root, '.env.example'))
    ? readFileSync(resolve(root, '.env.example'), 'utf8')
    : '';
  const requiredExampleKeys = [
    'VITE_SITE_URL',
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_AI_ENDPOINT',
    'AI_API_KEY',
    'AI_MODEL',
    'AI_API_URL',
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY',
    'SITE_URL',
  ];
  for (const key of requiredExampleKeys) {
    if (!new RegExp(`^${key}=`, 'm').test(exampleText)) fail(`.env.example is missing: ${key}`);
  }
  for (const file of ['.env.example', '.env.development.example', '.env.production.example']) {
    const full = resolve(root, file);
    if (!existsSync(full)) continue;
    const values = parseExampleValues(readFileSync(full, 'utf8'));
    for (const [key, value] of Object.entries(values)) {
      if (looksLikeSecret(value)) fail(`${file} contains a real-looking secret in ${key}`);
    }
  }
  if (errors.length === 0) pass('Env examples document required keys and contain no real secrets');

  return { errors, checks };
}

/** Checks the production build output in dist/. Run after `npm run build`. */
export function checkBuildOutput(root = DEFAULT_ROOT) {
  const errors = [];
  const checks = [];
  const dist = resolve(root, 'dist');
  if (!existsSync(dist)) return { errors: ['dist/ not found; run npm run build first.'], checks };

  for (const file of ['index.html', 'sw.js', 'robots.txt', 'sitemap.xml', 'manifest.webmanifest']) {
    if (!existsSync(resolve(dist, file))) errors.push(`dist/${file} is missing`);
  }
  const indexPath = resolve(dist, 'index.html');
  if (existsSync(indexPath)) {
    const html = readFileSync(indexPath, 'utf8');
    if (!/<script[^>]+src="\/assets\//.test(html)) errors.push('dist/index.html does not reference a hashed /assets/ script');
    if (/src="\/src\//.test(html)) errors.push('dist/index.html still references source files');
    else checks.push('index.html references built assets');
  }
  const swPath = resolve(dist, 'sw.js');
  if (existsSync(swPath)) {
    const sw = readFileSync(swPath, 'utf8');
    if (sw.includes('__BUILD_ID__') || sw.includes('/*__BUILD_ASSETS__*/[]')) {
      errors.push('dist/sw.js is not stamped (run scripts/stamp-sw.mjs)');
    } else checks.push('Service worker stamped with build id and asset list');
  }
  const assetsPath = resolve(dist, 'assets');
  if (existsSync(assetsPath)) {
    const count = readdirSync(assetsPath).length;
    if (count === 0) errors.push('dist/assets is empty');
    else checks.push(`${count} built asset files present`);
  } else {
    errors.push('dist/assets is missing');
  }
  return { errors, checks };
}

function main() {
  const args = process.argv.slice(2);
  const configOnly = args.includes('--config-only');
  const rootArgIndex = args.indexOf('--root');
  const root = rootArgIndex >= 0 && args[rootArgIndex + 1] ? resolve(args[rootArgIndex + 1]) : DEFAULT_ROOT;

  const config = checkRepoConfig(root);
  const build = configOnly ? { errors: [], checks: [] } : checkBuildOutput(root);
  const errors = [...config.errors, ...build.errors];
  console.log('Deployment readiness check');
  for (const line of [...config.checks, ...build.checks]) console.log(`  OK: ${line}`);
  for (const line of errors) console.log(`  FAIL: ${line}`);
  console.log(errors.length === 0 ? 'Result: pass' : `Result: fail (${errors.length} problems)`);
  process.exit(errors.length === 0 ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
