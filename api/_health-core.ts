/**
 * Public health check core shared by the serverless functions and the Vite
 * dev/preview middleware.
 *
 * Responses are intentionally minimal. They never include environment values,
 * provider names, database URLs, latency numbers, or error messages.
 */

export type EnvMap = Record<string, string | undefined>;

export interface HealthResult {
  status: number;
  body: Record<string, string>;
  headers: Record<string, string>;
}

const NO_STORE = { 'Cache-Control': 'no-store' };

function envValue(env: EnvMap, name: string): string {
  const value = env[name];
  return typeof value === 'string' ? value.trim() : '';
}

function isServiceRoleKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  const parts = key.split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = typeof atob === 'function' ? atob(padded) : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json) as { role?: string };
    return payload.role === 'service_role';
  } catch {
    return false;
  }
}

/** Liveness: the function itself is running. */
export function healthLiveness(): HealthResult {
  return { status: 200, body: { status: 'ok' }, headers: { ...NO_STORE } };
}

/**
 * Readiness: required server configuration exists and the Supabase project
 * answers an authenticated health probe. Optional services (AI provider) do
 * not affect readiness.
 */
export async function healthReadiness(
  env: EnvMap,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = 3000,
): Promise<HealthResult> {
  const notReady = (): HealthResult => ({
    status: 503,
    body: { status: 'not_ready' },
    headers: { ...NO_STORE },
  });

  const baseRaw = envValue(env, 'SUPABASE_URL') || envValue(env, 'VITE_SUPABASE_URL');
  const key =
    envValue(env, 'SUPABASE_ANON_KEY') ||
    envValue(env, 'SUPABASE_PUBLISHABLE_KEY') ||
    envValue(env, 'VITE_SUPABASE_ANON_KEY');
  if (!baseRaw || !key || isServiceRoleKey(key)) return notReady();

  let base: string;
  try {
    const parsed = new URL(baseRaw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return notReady();
    base = baseRaw.replace(/\/+$/, '');
  } catch {
    return notReady();
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${base}/auth/v1/health`, {
      method: 'GET',
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) return notReady();
    return { status: 200, body: { status: 'ready' }, headers: { ...NO_STORE } };
  } catch {
    return notReady();
  } finally {
    clearTimeout(timer);
  }
}
