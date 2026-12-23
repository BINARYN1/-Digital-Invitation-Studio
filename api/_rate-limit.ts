/**
 * Server-side rate limiting for the AI proxy.
 *
 * Limits:
 *  - per client IP: per-minute and per-day windows
 *  - per verified Supabase account: per-day window
 *
 * Keys are SHA-256 hashes; raw IP addresses and tokens are not stored. The
 * counter lives in process memory, which is best-effort on serverless hosts
 * (each instance has its own map). For strict global limits, put Vercel
 * Firewall / WAF or a shared store in front of /api/ai as well.
 */
import { createHash } from 'node:crypto';

export type EnvLike = Record<string, string | undefined>;

export interface RateLimitConfig {
  ipPerMinute: number;
  ipPerDay: number;
  accountPerDay: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
  reason: 'ip-minute' | 'ip-day' | 'account-day' | null;
  limit: number;
  remaining: number;
}

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

const buckets = new Map<string, number[]>();

function intFromEnv(env: EnvLike, name: string, fallback: number, max = 10_000): number {
  const raw = Number.parseInt(String(env[name] ?? '').trim(), 10);
  if (!Number.isFinite(raw) || raw <= 0) return fallback;
  return Math.min(raw, max);
}

export function rateLimitConfig(env: EnvLike): RateLimitConfig {
  return {
    ipPerMinute: intFromEnv(env, 'AI_RATE_LIMIT_IP_PER_MINUTE', 8),
    ipPerDay: intFromEnv(env, 'AI_RATE_LIMIT_IP_PER_DAY', 60),
    accountPerDay: intFromEnv(env, 'AI_RATE_LIMIT_ACCOUNT_PER_DAY', 40),
  };
}

function hashKey(scope: string, kind: string, value: string): string {
  const digest = createHash('sha256').update(`${scope}:${kind}:${value}`).digest('hex').slice(0, 24);
  return `${scope}:${kind}:${digest}`;
}

function trimHits(key: string, now: number, windowMs: number): number[] {
  const hits = buckets.get(key) ?? [];
  const kept = hits.filter((stamp) => now - stamp < windowMs);
  if (kept.length === 0) buckets.delete(key);
  else buckets.set(key, kept);
  return kept;
}

function checkWindow(key: string, now: number, windowMs: number, limit: number): RateLimitDecision {
  const hits = trimHits(key, now, windowMs);
  if (hits.length >= limit) {
    const oldest = hits[0] ?? now;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
      reason: null,
      limit,
      remaining: 0,
    };
  }
  return { allowed: true, retryAfterSeconds: 0, reason: null, limit, remaining: limit - hits.length };
}

/** Removes expired entries so the in-memory map cannot grow without bound. */
function pruneAll(now: number): void {
  if (buckets.size < 2000) return;
  for (const key of [...buckets.keys()]) {
    const isDay = key.includes(':day:');
    trimHits(key, now, isDay ? DAY_MS : MINUTE_MS);
  }
}

/**
 * Checks and consumes one AI request. Returns allowed=false with Retry-After
 * seconds when any window is exhausted. Blocked requests do not consume quota.
 */
export function consumeRateLimit(
  env: EnvLike,
  options: { clientIp?: string; accountId?: string; now?: number; scope?: string },
  config?: RateLimitConfig,
): RateLimitDecision {
  const now = options.now ?? Date.now();
  const scope = options.scope ?? 'ai';
  const limits = config ?? rateLimitConfig(env);
  const ip = (options.clientIp || 'unknown').trim().slice(0, 128);
  pruneAll(now);

  const checks: Array<{ key: string; windowMs: number; limit: number; reason: RateLimitDecision['reason'] }> = [
    { key: hashKey(scope, 'ip-minute', ip), windowMs: MINUTE_MS, limit: limits.ipPerMinute, reason: 'ip-minute' },
    { key: hashKey(scope, 'ip-day', ip), windowMs: DAY_MS, limit: limits.ipPerDay, reason: 'ip-day' },
  ];
  if (options.accountId) {
    checks.push({
      key: hashKey(scope, 'account-day', options.accountId),
      windowMs: DAY_MS,
      limit: limits.accountPerDay,
      reason: 'account-day',
    });
  }

  for (const check of checks) {
    const decision = checkWindow(check.key, now, check.windowMs, check.limit);
    if (!decision.allowed) {
      return {
        allowed: false,
        retryAfterSeconds: decision.retryAfterSeconds,
        reason: check.reason,
        limit: check.limit,
        remaining: 0,
      };
    }
  }

  for (const check of checks) {
    const hits = buckets.get(check.key) ?? [];
    hits.push(now);
    buckets.set(check.key, hits);
  }
  const ipMinute = trimHits(checks[0].key, now, MINUTE_MS);
  return {
    allowed: true,
    retryAfterSeconds: 0,
    reason: null,
    limit: limits.ipPerMinute,
    remaining: Math.max(0, limits.ipPerMinute - ipMinute.length),
  };
}

/** Test helper only. */
export function resetRateLimits(): void {
  buckets.clear();
}

/** Extracts the client IP from common proxy headers (first x-forwarded-for hop). */
export function extractClientIp(headers: Record<string, string | string[] | undefined> | undefined): string {
  if (!headers) return '';
  const pick = (name: string): string => {
    const raw = headers[name] ?? headers[name.toLowerCase()];
    const value = Array.isArray(raw) ? raw[0] : raw;
    return typeof value === 'string' ? value.trim() : '';
  };
  const forwarded = pick('x-forwarded-for') || pick('x-real-ip');
  if (!forwarded) return '';
  return forwarded.split(',')[0].trim().slice(0, 128);
}

/**
 * Resolves a verified Supabase user id from a bearer token, when Supabase is
 * configured. Invalid, expired or missing tokens return undefined and the
 * request is still subject to the per-IP limits.
 */
export async function resolveAccountId(
  env: EnvLike,
  authorization: string | undefined,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = 2000,
): Promise<string | undefined> {
  const match = /^Bearer\s+(.+)$/i.exec(String(authorization ?? '').trim());
  if (!match) return undefined;
  const token = match[1].trim();
  if (!token) return undefined;
  const base = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!base || !key) return undefined;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${base}/auth/v1/user`, {
      headers: { apikey: key, Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) return undefined;
    const data = (await response.json()) as { id?: unknown };
    return typeof data?.id === 'string' && data.id.length > 0 ? data.id : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}
