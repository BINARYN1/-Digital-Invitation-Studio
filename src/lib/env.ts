/**
 * Public environment configuration for the browser build.
 *
 * Only VITE_* variables are read here. They are compiled into the browser
 * bundle, so they must contain public values only. Server secrets (AI_API_KEY,
 * SUPABASE_URL / SUPABASE_ANON_KEY when used by api/ functions, etc.) stay on
 * the server and are never read by this module.
 *
 * Rules:
 *  - A `service_role` / `sb_secret_` key in VITE_SUPABASE_ANON_KEY is refused.
 *  - A Supabase URL without a key (or the reverse) is refused as a partial setup.
 *  - Supabase being absent is valid: the app has a local-browser mode.
 *  - Missing VITE_SITE_URL is a production warning, not a fatal error.
 */

export type EnvSeverity = 'error' | 'warning';

export interface EnvIssue {
  variable: string;
  severity: EnvSeverity;
  message: string;
}

export interface PublicEnvInput {
  VITE_SITE_URL?: string;
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_AI_ENDPOINT?: string;
  VITE_AI_MODEL?: string;
  VITE_RSVP_ENDPOINT?: string;
}

export interface PublicEnv {
  siteUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseConfigured: boolean;
  aiEndpoint: string;
  aiModel: string;
  rsvpEndpoint: string;
}

export interface PublicEnvResult {
  env: PublicEnv;
  issues: EnvIssue[];
  ok: boolean;
}

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function decodeJwtPayload(key: string): { role?: string } | null {
  const parts = key.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = typeof atob === 'function'
      ? atob(padded)
      : Buffer.from(padded, 'base64').toString('utf8');
    const data: unknown = JSON.parse(json);
    if (data && typeof data === 'object') return { role: (data as { role?: string }).role };
    return null;
  } catch {
    // Opaque publishable keys (`sb_publishable_...`) and malformed keys are not JWT shaped.
    return null;
  }
}

/** True when a key must never be shipped to the browser. */
export function isUnsafePublicKey(key: string): boolean {
  const value = clean(key);
  if (!value) return false;
  if (value.startsWith('sb_secret_')) return true;
  return decodeJwtPayload(value)?.role === 'service_role';
}

function isValidHttpUrl(value: string, allowLocalHttp: boolean): boolean {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') return true;
    if (!allowLocalHttp) return false;
    return url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
  } catch {
    return false;
  }
}

function normalizeUrl(value: string): string {
  return value.replace(/\/+$/, '');
}

/** Validates a set of public environment values without printing secret values. */
export function validatePublicEnv(raw: PublicEnvInput, options: { production?: boolean } = {}): PublicEnvResult {
  const production = Boolean(options.production);
  const issues: EnvIssue[] = [];

  const siteUrl = normalizeUrl(clean(raw.VITE_SITE_URL));
  const supabaseUrlRaw = clean(raw.VITE_SUPABASE_URL);
  const supabaseKey = clean(raw.VITE_SUPABASE_ANON_KEY);
  const aiEndpoint = clean(raw.VITE_AI_ENDPOINT);
  const aiModel = clean(raw.VITE_AI_MODEL) || 'gpt-4o-mini';
  const rsvpEndpoint = clean(raw.VITE_RSVP_ENDPOINT);

  let siteUrlValid = siteUrl;
  if (siteUrl) {
    if (!isValidHttpUrl(siteUrl, !production)) {
      issues.push({
        variable: 'VITE_SITE_URL',
        severity: 'error',
        message: 'VITE_SITE_URL must be a full https:// URL (http://localhost is allowed in development only).',
      });
      siteUrlValid = '';
    }
  } else if (production) {
    issues.push({
      variable: 'VITE_SITE_URL',
      severity: 'warning',
      message: 'VITE_SITE_URL is not set. The browser origin is used for canonical URLs and sharing links.',
    });
  }

  let supabaseUrl = '';
  if (supabaseUrlRaw) {
    if (!isValidHttpUrl(supabaseUrlRaw, !production)) {
      issues.push({
        variable: 'VITE_SUPABASE_URL',
        severity: 'error',
        message: 'VITE_SUPABASE_URL must be a full https:// URL (http://localhost is allowed in development only).',
      });
    } else {
      supabaseUrl = normalizeUrl(supabaseUrlRaw);
    }
  }

  if (isUnsafePublicKey(supabaseKey)) {
    issues.push({
      variable: 'VITE_SUPABASE_ANON_KEY',
      severity: 'error',
      message: 'VITE_SUPABASE_ANON_KEY contains a service-role or secret key. Use the publishable / anon key only.',
    });
  } else if (supabaseKey.includes('.') && decodeJwtPayload(supabaseKey) === null) {
    issues.push({
      variable: 'VITE_SUPABASE_ANON_KEY',
      severity: 'warning',
      message: 'VITE_SUPABASE_ANON_KEY looks like a JWT but could not be decoded. Check that it is the publishable / anon key.',
    });
  }

  if (Boolean(supabaseUrlRaw) !== Boolean(supabaseKey)) {
    issues.push({
      variable: supabaseUrlRaw ? 'VITE_SUPABASE_ANON_KEY' : 'VITE_SUPABASE_URL',
      severity: 'error',
      message: 'Supabase is only half configured: set both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, or neither.',
    });
  } else if (!supabaseUrlRaw && !supabaseKey && production) {
    issues.push({
      variable: 'VITE_SUPABASE_URL',
      severity: 'warning',
      message: 'Supabase is not configured. The app runs in local-browser mode without accounts or cloud sync.',
    });
  }

  if (aiEndpoint && !aiEndpoint.startsWith('/') && !/^https?:\/\//i.test(aiEndpoint)) {
    issues.push({
      variable: 'VITE_AI_ENDPOINT',
      severity: 'error',
      message: 'VITE_AI_ENDPOINT must be a same-origin path starting with / or a full http(s) URL.',
    });
  }

  if (rsvpEndpoint && !rsvpEndpoint.startsWith('/') && !/^https?:\/\//i.test(rsvpEndpoint)) {
    issues.push({
      variable: 'VITE_RSVP_ENDPOINT',
      severity: 'error',
      message: 'VITE_RSVP_ENDPOINT must be a same-origin path starting with / or a full http(s) URL.',
    });
  }

  const hasIssues = issues.some((issue) => issue.severity === 'error');
  const configured = Boolean(supabaseUrl && supabaseKey && !isUnsafePublicKey(supabaseKey));

  return {
    env: {
      siteUrl: siteUrlValid,
      supabaseUrl,
      supabaseAnonKey: isUnsafePublicKey(supabaseKey) ? '' : supabaseKey,
      supabaseConfigured: configured,
      aiEndpoint,
      aiModel,
      rsvpEndpoint,
    },
    issues,
    ok: !hasIssues,
  };
}

function readViteEnv(): PublicEnvInput {
  const meta = import.meta as ImportMeta & { env?: Record<string, unknown> };
  const source = meta.env ?? {};
  const pick = (name: string): string => (typeof source[name] === 'string' ? (source[name] as string) : '');
  return {
    VITE_SITE_URL: pick('VITE_SITE_URL'),
    VITE_SUPABASE_URL: pick('VITE_SUPABASE_URL'),
    VITE_SUPABASE_ANON_KEY: pick('VITE_SUPABASE_ANON_KEY'),
    VITE_AI_ENDPOINT: pick('VITE_AI_ENDPOINT'),
    VITE_AI_MODEL: pick('VITE_AI_MODEL'),
    VITE_RSVP_ENDPOINT: pick('VITE_RSVP_ENDPOINT'),
  };
}

let cached: PublicEnvResult | null = null;

/** Reads and validates the current Vite environment once. Does not throw. */
export function getPublicEnvResult(): PublicEnvResult {
  if (!cached) {
    const meta = import.meta as ImportMeta & { env?: { PROD?: boolean } };
    cached = validatePublicEnv(readViteEnv(), { production: Boolean(meta.env?.PROD) });
  }
  return cached;
}

/** Returns the validated public environment; unsafe values are already blanked. */
export function publicEnv(): PublicEnv {
  return getPublicEnvResult().env;
}

/**
 * Startup check. Throws for invalid or unsafe configuration with a clear
 * message (no secret values). Warnings are logged once.
 */
export function assertPublicEnv(): PublicEnv {
  const result = getPublicEnvResult();
  const errors = result.issues.filter((issue) => issue.severity === 'error');
  if (errors.length > 0) {
    const lines = errors.map((issue) => `- ${issue.variable}: ${issue.message}`).join('\n');
    throw new Error(`Environment configuration is invalid. Fix these values in .env:\n${lines}`);
  }
  if (typeof console !== 'undefined') {
    for (const issue of result.issues) {
      console.warn(`[env] ${issue.variable}: ${issue.message}`);
    }
  }
  return result.env;
}
