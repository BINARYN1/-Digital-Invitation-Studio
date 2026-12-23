import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { isUnsafePublicKey, validatePublicEnv } from '../src/lib/env';
import { healthLiveness, healthReadiness } from '../api/_health-core';
import healthHandler from '../api/health';
import readyHandler from '../api/health/ready';
import { checkRepoConfig, parseExampleValues } from '../scripts/deploy-check.mjs';
import { isUnsafeKey, parseEnvText, validateEnvironment } from '../scripts/check-env.mjs';

const ROOT = resolve(import.meta.dir, '..');

function base64Url(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

const SERVICE_ROLE_KEY = `${base64Url({ alg: 'HS256', typ: 'JWT' })}.${base64Url({ role: 'service_role' })}.signature123`;
const ANON_KEY = `${base64Url({ alg: 'HS256', typ: 'JWT' })}.${base64Url({ role: 'anon' })}.signature123`;

function fakeResponse() {
  const rec = {
    statusCode: 0,
    headers: {} as Record<string, string>,
    body: undefined as unknown,
    ended: false,
    status(code: number) {
      rec.statusCode = code;
      return rec;
    },
    setHeader(name: string, value: string) {
      rec.headers[name.toLowerCase()] = value;
    },
    json(body: unknown) {
      rec.body = body;
      return rec;
    },
    end() {
      rec.ended = true;
      return rec;
    },
  };
  return rec;
}

describe('public env validation', () => {
  test('empty development config is valid and local mode is allowed', () => {
    const result = validatePublicEnv({});
    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
    expect(result.env.supabaseConfigured).toBe(false);
  });

  test('production without optional values warns but stays valid', () => {
    const result = validatePublicEnv({}, { production: true });
    expect(result.ok).toBe(true);
    expect(result.issues.some((issue) => issue.severity === 'warning' && issue.variable === 'VITE_SITE_URL')).toBe(true);
    expect(result.issues.some((issue) => issue.variable === 'VITE_SUPABASE_URL')).toBe(true);
    expect(result.issues.every((issue) => issue.severity === 'warning')).toBe(true);
  });

  test('valid config normalizes URLs and enables Supabase', () => {
    const result = validatePublicEnv({
      VITE_SITE_URL: 'https://taklifnoma.studio/',
      VITE_SUPABASE_URL: 'https://abc.supabase.co/',
      VITE_SUPABASE_ANON_KEY: ANON_KEY,
    }, { production: true });
    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
    expect(result.env.siteUrl).toBe('https://taklifnoma.studio');
    expect(result.env.supabaseUrl).toBe('https://abc.supabase.co');
    expect(result.env.supabaseConfigured).toBe(true);
  });

  test('service role and secret keys are refused and blanked', () => {
    for (const key of [SERVICE_ROLE_KEY, 'sb_secret_abcdef']) {
      const result = validatePublicEnv({
        VITE_SUPABASE_URL: 'https://abc.supabase.co',
        VITE_SUPABASE_ANON_KEY: key,
      });
      expect(result.ok).toBe(false);
      expect(result.env.supabaseAnonKey).toBe('');
      expect(result.env.supabaseConfigured).toBe(false);
      expect(result.issues.some((issue) => issue.variable === 'VITE_SUPABASE_ANON_KEY' && issue.severity === 'error')).toBe(true);
      expect(JSON.stringify(result.issues)).not.toContain(key);
    }
    expect(isUnsafePublicKey('sb_publishable_abc')).toBe(false);
  });

  test('half-configured Supabase is an error', () => {
    const a = validatePublicEnv({ VITE_SUPABASE_URL: 'https://abc.supabase.co' });
    const b = validatePublicEnv({ VITE_SUPABASE_ANON_KEY: ANON_KEY });
    expect(a.ok).toBe(false);
    expect(b.ok).toBe(false);
  });

  test('URL schemes are strict in production but localhost http is allowed in development', () => {
    expect(validatePublicEnv({ VITE_SITE_URL: 'http://localhost:5173' }).ok).toBe(true);
    expect(validatePublicEnv({ VITE_SITE_URL: 'http://taklifnoma.studio' }, { production: true }).ok).toBe(false);
    expect(validatePublicEnv({ VITE_SITE_URL: 'javascript:alert(1)' }, { production: true }).ok).toBe(false);
  });

  test('endpoint fields must be paths or URLs', () => {
    expect(validatePublicEnv({ VITE_AI_ENDPOINT: '/api/ai' }).ok).toBe(true);
    expect(validatePublicEnv({ VITE_AI_ENDPOINT: 'https://proxy.example.com/ai' }).ok).toBe(true);
    expect(validatePublicEnv({ VITE_AI_ENDPOINT: 'not a url' }).ok).toBe(false);
    expect(validatePublicEnv({ VITE_RSVP_ENDPOINT: 'ftp://x' }).ok).toBe(false);
  });

  test('check-env script mirrors the same rules', () => {
    const parsed = parseEnvText('# comment\nVITE_SITE_URL="https://taklifnoma.studio"\nexport AI_MODEL=gpt-4o-mini\n');
    expect(parsed.VITE_SITE_URL).toBe('https://taklifnoma.studio');
    expect(parsed.AI_MODEL).toBe('gpt-4o-mini');
    const empty = validateEnvironment({}, { production: false });
    expect(empty.errors).toEqual([]);
    const prod = validateEnvironment({}, { production: true });
    expect(prod.errors).toEqual([]);
    expect(prod.warnings.length).toBeGreaterThan(0);
    const unsafe = validateEnvironment({ VITE_SUPABASE_URL: 'https://a.supabase.co', VITE_SUPABASE_ANON_KEY: SERVICE_ROLE_KEY });
    expect(unsafe.errors.some((line: string) => line.includes('service-role'))).toBe(true);
    expect(isUnsafeKey('sb_secret_123')).toBe(true);
    expect(isUnsafeKey(ANON_KEY)).toBe(false);
  });
});

describe('health endpoints', () => {
  test('liveness is minimal and non-cacheable', () => {
    const result = healthLiveness();
    expect(result.status).toBe(200);
    expect(result.body).toEqual({ status: 'ok' });
    expect(result.headers['Cache-Control']).toBe('no-store');
  });

  test('readiness refuses missing config without calling the network', async () => {
    let called = false;
    const fetchMock = (async () => {
      called = true;
      return new Response('{}', { status: 200 });
    }) as unknown as typeof fetch;
    const result = await healthReadiness({}, fetchMock);
    expect(result.status).toBe(503);
    expect(result.body).toEqual({ status: 'not_ready' });
    expect(called).toBe(false);
  });

  test('readiness refuses a service role key', async () => {
    let called = false;
    const fetchMock = (async () => {
      called = true;
      return new Response('{}', { status: 200 });
    }) as unknown as typeof fetch;
    const result = await healthReadiness(
      { SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_ANON_KEY: SERVICE_ROLE_KEY },
      fetchMock,
    );
    expect(result.status).toBe(503);
    expect(called).toBe(false);
  });

  test('readiness probes Supabase with the anon key and returns no details', async () => {
    const calls: Array<{ url: string; headers: Record<string, string> }> = [];
    const fetchMock = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({
        url: String(url),
        headers: (init?.headers ?? {}) as Record<string, string>,
      });
      return new Response(JSON.stringify({ name: 'GoTrue' }), { status: 200 });
    }) as unknown as typeof fetch;
    const result = await healthReadiness(
      { SUPABASE_URL: 'https://abc.supabase.co/', SUPABASE_ANON_KEY: ANON_KEY },
      fetchMock,
    );
    expect(result.status).toBe(200);
    expect(result.body).toEqual({ status: 'ready' });
    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe('https://abc.supabase.co/auth/v1/health');
    expect(calls[0].headers.apikey).toBe(ANON_KEY);
    expect(JSON.stringify(result)).not.toContain(ANON_KEY);
    expect(JSON.stringify(result)).not.toContain('http');
  });

  test('readiness returns 503 on upstream failure or bad URL', async () => {
    const failing = (async () => new Response('down', { status: 500 })) as unknown as typeof fetch;
    const env = { SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_ANON_KEY: ANON_KEY };
    expect((await healthReadiness(env, failing)).status).toBe(503);
    const throwing = (async () => {
      throw new Error('network down');
    }) as unknown as typeof fetch;
    const result = await healthReadiness(env, throwing);
    expect(result.status).toBe(503);
    expect(JSON.stringify(result)).not.toContain('network down');
    expect((await healthReadiness({ SUPABASE_URL: 'not-a-url', SUPABASE_ANON_KEY: ANON_KEY }, failing)).status).toBe(503);
  });

  test('serverless handlers enforce methods', async () => {
    const ok = fakeResponse();
    healthHandler({ method: 'GET' }, ok);
    expect(ok.statusCode).toBe(200);
    expect(ok.body).toEqual({ status: 'ok' });
    expect(ok.headers['cache-control']).toBe('no-store');

    const head = fakeResponse();
    healthHandler({ method: 'HEAD' }, head);
    expect(head.statusCode).toBe(200);
    expect(head.ended).toBe(true);
    expect(head.body).toBeUndefined();

    const post = fakeResponse();
    healthHandler({ method: 'POST' }, post);
    expect(post.statusCode).toBe(405);
    expect(post.headers.allow).toBe('GET, HEAD');

    const saved = {
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
      VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
      VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY,
    };
    try {
      delete process.env.SUPABASE_URL;
      delete process.env.SUPABASE_ANON_KEY;
      delete process.env.VITE_SUPABASE_URL;
      delete process.env.VITE_SUPABASE_ANON_KEY;
      const ready = fakeResponse();
      await readyHandler({ method: 'GET' }, ready);
      expect(ready.statusCode).toBe(503);
      expect(ready.body).toEqual({ status: 'not_ready' });
      const readyHead = fakeResponse();
      await readyHandler({ method: 'HEAD' }, readyHead);
      expect(readyHead.statusCode).toBe(503);
      expect(readyHead.ended).toBe(true);
      const readyPost = fakeResponse();
      await readyHandler({ method: 'POST' }, readyPost);
      expect(readyPost.statusCode).toBe(405);
    } finally {
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });
});

describe('deployment configuration', () => {
  test('repository config passes deploy checks', () => {
    const result = checkRepoConfig(ROOT);
    expect(result.errors).toEqual([]);
    expect(result.checks.length).toBeGreaterThanOrEqual(5);
  });

  test('SPA rewrite covers nested invitation links and excludes API and static assets', () => {
    const vercel = JSON.parse(readFileSync(resolve(ROOT, 'vercel.json'), 'utf8'));
    const spa = vercel.rewrites.find((rewrite: { destination: string }) => rewrite.destination === '/index.html');
    expect(spa).toBeDefined();
    const pattern = new RegExp(`^${spa.source}$`);
    for (const path of ['/i/demo', '/i/demo/g/token-123', '/editor/x', '/admin', '/shablonlar']) {
      expect(pattern.test(path)).toBe(true);
    }
    for (const path of ['/api/ai', '/assets/app.js', '/media/intro-desktop.mp4', '/audio/a-new-life.mp3', '/sw.js', '/health', '/health/ready', '/posters/garden-path-desktop.jpg', '/robots.txt', '/sitemap.xml']) {
      expect(pattern.test(path)).toBe(false);
    }
    const destinations = vercel.rewrites.map((rewrite: { destination: string }) => rewrite.destination);
    expect(destinations).toContain('/api/health');
    expect(destinations).toContain('/api/health/ready');
    expect(destinations).toContain('/api/sitemap');
    expect(destinations).toContain('/api/og?slug=:slug');
  });

  test('security and cache headers exist', () => {
    const vercel = JSON.parse(readFileSync(resolve(ROOT, 'vercel.json'), 'utf8'));
    const getHeader = (source: string, name: string) =>
      vercel.headers
        .filter((entry: { source: string }) => entry.source === source)
        .flatMap((entry: { headers: Array<{ key: string; value: string }> }) => entry.headers)
        .find((header: { key: string }) => header.key.toLowerCase() === name.toLowerCase())?.value ?? '';
    expect(getHeader('/(.*)', 'X-Content-Type-Options')).toBe('nosniff');
    expect(getHeader('/(.*)', 'Strict-Transport-Security')).toContain('max-age=');
    expect(getHeader('/assets/(.*)', 'Cache-Control')).toContain('immutable');
    expect(getHeader('/sw.js', 'Cache-Control')).toContain('max-age=0');
    expect(getHeader('/media/(.*)', 'Cache-Control')).toContain('max-age=');
    expect(getHeader('/media/(.*)', 'Cache-Control')).not.toContain('immutable');
  });

  test('env examples contain documented keys and no real secrets', () => {
    const example = readFileSync(resolve(ROOT, '.env.example'), 'utf8');
    for (const key of ['VITE_SITE_URL', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'AI_API_KEY', 'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SITE_URL']) {
      expect(example).toMatch(new RegExp(`^${key}=`, 'm'));
    }
    for (const file of ['.env.example', '.env.development.example', '.env.production.example']) {
      const values = parseExampleValues(readFileSync(resolve(ROOT, file), 'utf8'));
      for (const value of Object.values(values) as string[]) {
        if (!value) continue;
        expect(value.startsWith('sb_secret_')).toBe(false);
        expect(value.split('.').length === 3 && value.split('.').every((part) => part.length > 8)).toBe(false);
      }
    }
  });

  test('only one Vite config exists and old CI jobs are gone', () => {
    expect(existsSync(resolve(ROOT, 'vite.config.ts'))).toBe(true);
    expect(existsSync(resolve(ROOT, 'vite.config.js'))).toBe(false);
    const ci = readFileSync(resolve(ROOT, '.github/workflows/ci.yml'), 'utf8');
    expect(ci).toContain('ruff check tools');
    expect(ci).toContain('npm run lint');
    expect(ci).toContain('npm run deploy:check');
    expect(ci).toContain('npm audit --audit-level=high');
    expect(ci).not.toContain('git tag');
    expect(ci).not.toContain('No test script defined');
    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
    expect(pkg.scripts.lint).toBeDefined();
    expect(pkg.scripts.test).toBeDefined();
    expect(pkg.scripts['deploy:check']).toBeDefined();
  });
});
