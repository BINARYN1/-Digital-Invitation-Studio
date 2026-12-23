import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import handler from '../api/og';

type HandlerReq = Parameters<typeof handler>[0];
type HandlerRes = Parameters<typeof handler>[1];

const ENV_KEYS = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'SITE_URL',
  'PUBLIC_SITE_URL',
] as const;

const savedEnv: Record<string, string | undefined> = {};
const originalFetch = globalThis.fetch;

function capture() {
  const headers: Record<string, string> = {};
  const state: { status: number; body: string } = { status: 0, body: '' };
  const res = {
    status(code: number) {
      state.status = code;
      return this;
    },
    setHeader(name: string, value: string) {
      headers[name.toLowerCase()] = value;
    },
    send(body: string) {
      state.body = body;
    },
    end() {},
  };
  return { res: res as unknown as HandlerRes, headers, state };
}

function row(overrides: Record<string, unknown> = {}) {
  return {
    slug: 'aziza-sardor',
    title: 'Aziza va Sardor',
    content: {
      firstName: 'Aziza',
      secondName: 'Sardor',
      eventTitle: 'Nikoh to‘yi',
      dateISO: '2027-03-09T18:00:00.000Z',
      timeText: '18:00',
      venue: '«Navro‘z» to‘yxonasi',
      address: 'Toshkent',
      message: 'Keling, xursand bo‘ling.',
    },
    design: { photos: { cover: '/images/rings.jpg' } },
    ...overrides,
  };
}

async function callApi(options: {
  query?: Record<string, string>;
  headers?: Record<string, string>;
  rows?: unknown[];
  responseOk?: boolean;
  auth?: { supabaseUrl?: string; supabaseKey?: string; siteUrl?: string };
} = {}) {
  const { res, headers, state } = capture();
  let requestedUrl = '';
  let authHeader = '';
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    requestedUrl = String(input);
    const requestHeaders = (init?.headers ?? {}) as Record<string, string>;
    authHeader = requestHeaders.Authorization ?? '';
    return new Response(JSON.stringify(options.rows ?? []), {
      status: options.responseOk === false ? 502 : 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as unknown as typeof fetch;

  const req = {
    query: options.query ?? { slug: 'aziza-sardor' },
    url: '/api/og?slug=aziza-sardor',
    headers: options.headers ?? { host: 'taklifnoma.studio' },
  } as unknown as HandlerReq;
  await handler(req, res);
  return { headers, state, requestedUrl, authHeader };
}

beforeEach(() => {
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
  process.env.SUPABASE_URL = 'https://project.invalid';
  process.env.SUPABASE_ANON_KEY = 'anon-test-key';
  process.env.SITE_URL = 'https://taklifnoma.example';
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
  globalThis.fetch = originalFetch;
});

describe('invitation sharing metadata endpoint', () => {
  test('rejects invalid slugs before calling Supabase', async () => {
    const { state, requestedUrl } = await callApi({ query: { slug: '../etc/passwd' } });
    expect(state.status).toBe(400);
    expect(requestedUrl).toBe('');
    expect(state.body).toBe('Bad slug');
  });

  test('fails closed when Supabase server env is missing', async () => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    const { state } = await callApi();
    expect(state.status).toBe(500);
    expect(state.body).toBe('Server is not configured');
  });

  test('returns 404 when no published invitation matches the slug', async () => {
    const { state, headers, requestedUrl } = await callApi({ rows: [] });
    expect(state.status).toBe(404);
    expect(headers['x-robots-tag']).toBe('noindex, nofollow');
    expect(requestedUrl).toContain('status=eq.published');
  });

  test('crawler HTML escapes invitation fields and uses configured canonical URL', async () => {
    const hostile = '<script>alert("x")</script> & Aziza';
    const result = await callApi({
      rows: [row({ title: hostile, content: { ...row().content, firstName: hostile } })],
      headers: { host: 'attacker.example', 'user-agent': 'TelegramBot (like TwitterBot)' },
    });
    expect(result.state.status).toBe(200);
    expect(result.headers['content-type']).toContain('text/html');
    expect(result.headers['cache-control']).toBe('public, max-age=300, s-maxage=900');
    expect(result.state.body).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(result.state.body).not.toContain('<script>alert("x")</script>');
    expect(result.state.body).toContain('https://taklifnoma.example/i/aziza-sardor');
    expect(result.state.body).not.toContain('attacker.example');
    // Crawlers read metadata only; they are not sent through a redirect script.
    expect(result.state.body).not.toContain('window.location.replace');
    // The Supabase key stays server-side and is sent as the anon key.
    expect(result.authHeader).toBe('Bearer anon-test-key');
  });

  test('browser redirect stays on the same origin even with a spoofed forwarded host', async () => {
    const result = await callApi({
      rows: [row()],
      headers: { 'x-forwarded-host': 'evil.example', host: 'evil.example', 'user-agent': 'Mozilla/5.0' },
    });
    expect(result.state.status).toBe(200);
    expect(result.state.body).toContain('window.location.replace("/i/aziza-sardor")');
    expect(result.state.body).not.toContain('evil.example');
  });

  test('noindex requests are not cached, not canonical, and not redirected', async () => {
    const result = await callApi({
      query: { slug: 'aziza-sardor', noindex: '1' },
      rows: [row()],
      headers: { host: 'taklifnoma.example', 'user-agent': 'Mozilla/5.0' },
    });
    expect(result.state.status).toBe(200);
    expect(result.headers['x-robots-tag']).toBe('noindex, nofollow');
    expect(result.headers['cache-control']).toBe('private, no-store');
    expect(result.state.body).toContain('name="robots" content="noindex, nofollow"');
    expect(result.state.body).not.toContain('rel="canonical"');
    expect(result.state.body).not.toContain('window.location.replace');
  });

  test('maps upstream failures to a safe 502 without leaking details', async () => {
    const result = await callApi({ responseOk: false });
    expect(result.state.status).toBe(502);
    expect(result.state.body).toBe('Upstream error');
    expect(result.headers['cache-control']).toBe('no-store');
  });
});
