import { describe, expect, test, beforeEach } from 'bun:test';
import {
  consumeRateLimit,
  extractClientIp,
  rateLimitConfig,
  resetRateLimits,
  resolveAccountId,
} from '../api/_rate-limit';
import { handleAiPost } from '../api/_ai-core';

const ENV = {
  AI_API_KEY: 'test-key',
  AI_MODEL: 'test-model',
  AI_API_URL: 'https://provider.invalid/v1',
  AI_RATE_LIMIT_IP_PER_MINUTE: '2',
  AI_RATE_LIMIT_IP_PER_DAY: '4',
  AI_RATE_LIMIT_ACCOUNT_PER_DAY: '2',
};

describe('AI rate limiting', () => {
  beforeEach(() => resetRateLimits());

  test('limits per IP per minute and reports retry time', () => {
    const now = 1_700_000_000_000;
    expect(consumeRateLimit(ENV, { clientIp: '203.0.113.5', now }).allowed).toBe(true);
    expect(consumeRateLimit(ENV, { clientIp: '203.0.113.5', now: now + 1000 }).allowed).toBe(true);
    const blocked = consumeRateLimit(ENV, { clientIp: '203.0.113.5', now: now + 2000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.reason).toBe('ip-minute');
    expect(blocked.retryAfterSeconds).toBe(58);
    // A different IP still passes.
    expect(consumeRateLimit(ENV, { clientIp: '203.0.113.6', now: now + 2000 }).allowed).toBe(true);
    // After the minute window passes, the first IP passes again.
    expect(consumeRateLimit(ENV, { clientIp: '203.0.113.5', now: now + 61_000 }).allowed).toBe(true);
  });

  test('limits per IP per day and per verified account per day', () => {
    const now = 1_700_000_000_000;
    const fast = { ipPerMinute: 100, ipPerDay: 2, accountPerDay: 2 };
    expect(consumeRateLimit(ENV, { clientIp: '198.51.100.1', now }, fast).allowed).toBe(true);
    expect(consumeRateLimit(ENV, { clientIp: '198.51.100.1', now: now + 1000 }, fast).allowed).toBe(true);
    const dayBlocked = consumeRateLimit(ENV, { clientIp: '198.51.100.1', now: now + 2000 }, fast);
    expect(dayBlocked.allowed).toBe(false);
    expect(dayBlocked.reason).toBe('ip-day');

    // Account quota applies across different IPs.
    expect(consumeRateLimit(ENV, { clientIp: '198.51.100.10', accountId: 'user-1', now }, fast).allowed).toBe(true);
    expect(consumeRateLimit(ENV, { clientIp: '198.51.100.11', accountId: 'user-1', now: now + 1000 }, fast).allowed).toBe(true);
    const accountBlocked = consumeRateLimit(ENV, { clientIp: '198.51.100.12', accountId: 'user-1', now: now + 2000 }, fast);
    expect(accountBlocked.allowed).toBe(false);
    expect(accountBlocked.reason).toBe('account-day');
    // Another account is not affected.
    expect(consumeRateLimit(ENV, { clientIp: '198.51.100.13', accountId: 'user-2', now: now + 2000 }, fast).allowed).toBe(true);
  });

  test('config defaults and environment overrides are bounded', () => {
    expect(rateLimitConfig({})).toEqual({ ipPerMinute: 8, ipPerDay: 60, accountPerDay: 40 });
    expect(rateLimitConfig({ AI_RATE_LIMIT_IP_PER_MINUTE: '3', AI_RATE_LIMIT_IP_PER_DAY: '0' })).toEqual({
      ipPerMinute: 3,
      ipPerDay: 60,
      accountPerDay: 40,
    });
  });

  test('client IP extraction uses the first forwarded hop', () => {
    expect(extractClientIp({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' })).toBe('203.0.113.5');
    expect(extractClientIp({ 'x-real-ip': '203.0.113.9' })).toBe('203.0.113.9');
    expect(extractClientIp({})).toBe('');
    expect(extractClientIp(undefined)).toBe('');
  });

  test('handleAiPost returns 429 with Retry-After before calling the provider', async () => {
    const originalFetch = globalThis.fetch;
    let providerCalls = 0;
    globalThis.fetch = (async () => {
      providerCalls += 1;
      return new Response(
        JSON.stringify({ choices: [{ message: { content: 'Assalomu alaykum!' } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }) as unknown as typeof fetch;
    try {
      const body = {
        task: 'message',
        language: 'uz',
        style: 'sincere',
        length: 'short',
        category: 'nikoh',
        context: { eventTitle: 'To‘y', names: 'Ali va Vali' },
      };
      const first = await handleAiPost(body, ENV, { clientIp: '192.0.2.44', now: 1_700_000_000_000 });
      const second = await handleAiPost(body, ENV, { clientIp: '192.0.2.44', now: 1_700_000_000_500 });
      const third = await handleAiPost(body, ENV, { clientIp: '192.0.2.44', now: 1_700_000_001_000 });
      expect(first.status).toBe(200);
      expect(second.status).toBe(200);
      expect(third.status).toBe(429);
      expect(third.body.code).toBe('rate-limited');
      expect(Number(third.headers?.['Retry-After'])).toBeGreaterThan(0);
      expect(providerCalls).toBe(2);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test('account verification uses Supabase and rejects invalid tokens', async () => {
    const calls: Array<{ url: string; auth: string }> = [];
    const fetchMock = (async (url: string | URL | Request, init?: RequestInit) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      calls.push({ url: String(url), auth: headers.Authorization ?? '' });
      if (String(url).endsWith('/auth/v1/user')) {
        return new Response(JSON.stringify({ id: 'user-123' }), { status: 200 });
      }
      return new Response('{}', { status: 404 });
    }) as unknown as typeof fetch;
    const env = { SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_ANON_KEY: 'anon-key' };
    expect(await resolveAccountId(env, undefined, fetchMock)).toBeUndefined();
    expect(await resolveAccountId(env, 'Basic abc', fetchMock)).toBeUndefined();
    expect(await resolveAccountId({}, 'Bearer abc', fetchMock)).toBeUndefined();
    expect(await resolveAccountId(env, 'Bearer real-token', fetchMock)).toBe('user-123');
    expect(calls[0].auth).toBe('Bearer real-token');
    expect(calls[0].url).toBe('https://abc.supabase.co/auth/v1/user');
  });
});
