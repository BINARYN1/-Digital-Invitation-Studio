/**
 * One error layer for the whole app.
 *
 * - `AppError` gives every failure a stable kind, a user-safe message, a retry
 *   flag and a separate technical detail for developers.
 * - `reportError` logs one sanitized report in development. Tokens, keys,
 *   passwords, cookies and emails are removed before anything is printed.
 * - `withRetry`, `withTimeout` and `fetchJson` standardise API calls.
 * - `supabaseError` turns PostgREST/network failures into the same shape.
 */

import { trackProductEvent } from './product-analytics';

export type ErrorKind =
  | 'offline'
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'auth'
  | 'permission'
  | 'validation'
  | 'not-found'
  | 'conflict'
  | 'rate-limit'
  | 'server'
  | 'storage'
  | 'media'
  | 'three'
  | 'unknown';

export interface ErrorContext {
  /** Where the failure happened, for example `media`, `auth`, `3d`. */
  area: string;
  /** What the code was doing, for example `upload`, `sign-in`. */
  action?: string;
  [key: string]: unknown;
}

export interface AppErrorOptions {
  /** Developer-facing original message. Never shown to the user. */
  technical?: string;
  status?: number;
  code?: string;
  retryable?: boolean;
  userMessage?: string;
  original?: unknown;
}

const DEFAULT_MESSAGES: Record<ErrorKind, string> = {
  offline: 'Internet aloqasi yo‘q. Ulanishni tekshirib, qayta urinib ko‘ring.',
  network: 'Serverga ulanib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.',
  timeout: 'So‘rov juda uzoq davom etdi. Qayta urinib ko‘ring.',
  cancelled: 'Amal bekor qilindi.',
  auth: 'Hisob sessiyasi tugagan yoki ruxsat yo‘q. Iltimos, qayta kiring.',
  permission: 'Bu amal uchun ruxsatingiz yo‘q.',
  validation: 'Kiritilgan ma’lumot noto‘g‘ri. Maydonlarni tekshirib qayta urinib ko‘ring.',
  'not-found': 'So‘ralgan ma’lumot topilmadi.',
  conflict: 'Bu ma’lumot allaqachon mavjud yoki boshqa joyda o‘zgargan.',
  'rate-limit': 'So‘rovlar soni ko‘p. Birozdan so‘ng qayta urinib ko‘ring.',
  server: 'Serverda xatolik yuz berdi. Birozdan so‘ng qayta urinib ko‘ring.',
  storage: 'Ma’lumotni brauzer xotirasiga saqlab bo‘lmadi.',
  media: 'Media faylni yuklab yoki qayta ishlab bo‘lmadi.',
  three: '3D sahna ishlamadi. Statik ko‘rinish ko‘rsatilmoqda.',
  unknown: 'Kutilmagan xatolik yuz berdi. Qayta urinib ko‘ring.',
};

const RETRYABLE: ReadonlySet<ErrorKind> = new Set([
  'offline',
  'network',
  'timeout',
  'rate-limit',
  'server',
]);

export class AppError extends Error {
  readonly kind: ErrorKind;
  readonly status?: number;
  readonly code?: string;
  readonly retryable: boolean;
  readonly userMessage: string;
  readonly technical: string;
  readonly original?: unknown;

  constructor(kind: ErrorKind, message?: string, options: AppErrorOptions = {}) {
    const userMessage = options.userMessage ?? message ?? DEFAULT_MESSAGES[kind];
    super(userMessage);
    this.name = 'AppError';
    this.kind = kind;
    this.userMessage = userMessage;
    this.technical = options.technical ?? message ?? userMessage;
    this.status = options.status;
    this.code = options.code;
    this.retryable = options.retryable ?? RETRYABLE.has(kind);
    this.original = options.original;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function textOf(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value instanceof Error) return value.message;
  return '';
}

/** Checks whether the browser currently reports a network connection. */
export function isOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

/* -------------------------------------------------------------------------- */
/* Sanitising and developer logging                                            */
/* -------------------------------------------------------------------------- */

const SENSITIVE_KEY =
  /^(?:token|access[_-]?token|refresh[_-]?token|password|passwd|secret|client[_-]?secret|apikey|api[_-]?key|anon[_-]?key|service[_-]?role|authorization|cookie|set-cookie|session|email|phone|otp|code|key)$/i;

const SAFE_MAX_STRING = 600;

/** Removes tokens, keys, passwords, emails and long data URLs from text. */
export function redactText(input: string): string {
  let text = input;
  // JWT-shaped strings (Supabase access tokens, service-role keys).
  text = text.replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/g, '[redacted-jwt]');
  // Supabase publishable/secret key prefixes.
  text = text.replace(/\bsb_(?:secret|publishable)_[A-Za-z0-9_-]+/g, '[redacted-key]');
  // Bearer headers and query/body parameters.
  text = text.replace(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [redacted]');
  text = text.replace(
    /((?:access_token|refresh_token|token|password|passwd|apikey|api_key|secret|authorization|cookie|key)\s*[=:]\s*)[^\s&"',;)}]+/gi,
    '$1[redacted]',
  );
  // Emails are personal data; keep the shape but not the address.
  text = text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]');
  // Base64/data URLs could hold user photos and make logs huge.
  text = text.replace(/data:[^;,\s]+;base64,[A-Za-z0-9+/=]+/g, '[redacted-data-url]');
  if (text.length > SAFE_MAX_STRING) text = `${text.slice(0, SAFE_MAX_STRING)}…`;
  return text;
}

function sanitize(value: unknown, depth: number, seen: WeakSet<object>): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return redactText(value);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (typeof value === 'bigint') return String(value);
  if (typeof value === 'function') return '[function]';
  if (typeof value === 'symbol') return redactText(String(value));
  if (value instanceof Error) {
    if (seen.has(value)) return '[circular]';
    seen.add(value);
    return {
      name: value.name,
      message: redactText(value.message),
      ...(value instanceof AppError
        ? { kind: value.kind, code: value.code, status: value.status, technical: redactText(value.technical) }
        : {}),
      stack: value.stack ? redactText(value.stack.split('\n').slice(0, 8).join('\n')) : undefined,
    };
  }
  if (depth >= 3) return '[object]';
  if (Array.isArray(value)) {
    if (seen.has(value)) return '[circular]';
    seen.add(value);
    return value.slice(0, 12).map((item) => sanitize(item, depth + 1, seen));
  }
  if (isRecord(value)) {
    if (seen.has(value)) return '[circular]';
    seen.add(value);
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value).slice(0, 30)) {
      if (SENSITIVE_KEY.test(key)) {
        out[key] = '[redacted]';
        continue;
      }
      out[key] = sanitize(item, depth + 1, seen);
    }
    return out;
  }
  return redactText(String(value));
}

const recentReports = new Map<string, number>();
const DEDUPE_WINDOW_MS = 4000;

function isDev(): boolean {
  try {
    return Boolean(import.meta.env?.DEV);
  } catch {
    return false;
  }
}

/**
 * Normalises any thrown value into an AppError.
 * Specialised errors already in the codebase (storage, admin, AI, image,
 * media) are mapped here so the rest of the app sees one type.
 */
export function normalizeError(error: unknown, context?: ErrorContext): AppError {
  if (error instanceof AppError) {
    if (context && !error.original) {
      // Keep the original technical detail; context is passed separately to logs.
    }
    return error;
  }

  const raw = error as {
    name?: string;
    kind?: string;
    code?: string;
    message?: string;
    status?: number;
    userMessage?: string;
  } | null;
  const name = typeof raw?.name === 'string' ? raw.name : '';
  const kind = typeof raw?.kind === 'string' ? raw.kind : '';
  const code = typeof raw?.code === 'string' ? raw.code : undefined;
  const technical = textOf(error) || name || 'Unknown error';

  // Existing StorageError: quota / corrupt / unavailable.
  if (name === 'StorageError' || kind === 'quota' || kind === 'corrupt' || kind === 'unavailable') {
    const retryable = kind === 'quota' || kind === 'unavailable';
    return new AppError('storage', undefined, {
      userMessage: raw?.message || DEFAULT_MESSAGES.storage,
      technical,
      code,
      retryable,
      original: error,
    });
  }

  // Existing AdminError.
  if (name === 'AdminError') {
    if (kind === 'network') {
      return new AppError(isOnline() ? 'network' : 'offline', undefined, { technical, original: error });
    }
    if (kind === 'unauthorised') {
      return new AppError('permission', raw?.message, { technical, original: error });
    }
    if (kind === 'unconfigured' || kind === 'signed-out') {
      return new AppError('auth', raw?.message, { technical, original: error, retryable: false });
    }
    if (kind === 'missing-schema') {
      return new AppError('server', raw?.message, { technical, original: error, retryable: false });
    }
    return new AppError('server', undefined, {
      userMessage: raw?.message || DEFAULT_MESSAGES.server,
      technical,
      original: error,
    });
  }

  // Existing AiError.
  if (name === 'AiError') {
    const kindMap: Record<string, ErrorKind> = {
      'not-configured': 'server',
      network: isOnline() ? 'network' : 'offline',
      timeout: 'timeout',
      'rate-limit': 'rate-limit',
      invalid: 'validation',
      response: 'server',
    };
    return new AppError(kindMap[kind] ?? 'server', undefined, {
      userMessage: raw?.message || undefined,
      technical,
      original: error,
      retryable: kind === 'network' || kind === 'timeout' || kind === 'rate-limit',
    });
  }

  // ImageError / MediaError carry safe, specific messages.
  if (name === 'ImageError' || name === 'MediaError') {
    return new AppError(name === 'ImageError' ? 'validation' : 'media', undefined, {
      userMessage: raw?.message || undefined,
      technical,
      code,
      original: error,
    });
  }

  if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED') {
    return new AppError('storage', undefined, {
      userMessage: 'Brauzer xotirasi to‘ldi. Kamroq rasm yuklang yoki eski loyihalarni o‘chiring.',
      technical,
      retryable: true,
      original: error,
    });
  }

  if (name === 'AbortError') {
    return new AppError('timeout', undefined, { technical, original: error });
  }

  if (name === 'TypeError' || /failed to fetch|fetch failed|load failed|networkerror|network request failed|err_name_not_resolved|enotfound|econnrefused|offline/i.test(technical)) {
    if (!isOnline()) {
      return new AppError('offline', undefined, { technical, original: error });
    }
    return new AppError('network', undefined, { technical, original: error });
  }

  if (/timed?\s*out|timeout|kutish vaqti/i.test(technical)) {
    return new AppError('timeout', undefined, { technical, original: error });
  }

  return new AppError('unknown', undefined, { technical, original: error });
}

/** Returns a safe message that can be shown directly to the user. */
export function getErrorMessage(error: unknown, fallback?: string): string {
  const normalized = normalizeError(error);
  if (normalized.userMessage && normalized.userMessage !== DEFAULT_MESSAGES.unknown) {
    return normalized.userMessage;
  }
  return fallback ?? DEFAULT_MESSAGES[normalized.kind] ?? DEFAULT_MESSAGES.unknown;
}

/**
 * Logs one structured, sanitized report in development. Repeated identical
 * failures within a few seconds are collapsed so console output stays useful.
 */
export function reportError(error: unknown, context: ErrorContext): AppError {
  const normalized = error instanceof AppError ? error : normalizeError(error, context);
  const report = {
    timestamp: new Date().toISOString(),
    kind: normalized.kind,
    code: normalized.code,
    status: normalized.status,
    retryable: normalized.retryable,
    developerMessage: redactText(normalized.technical),
    context: sanitize(context, 0, new WeakSet<object>()),
    online: isOnline(),
    page: typeof window !== 'undefined' ? window.location.pathname : '',
  };

  // Count errors in the funnel with only safe labels — never the message.
  trackProductEvent('error_encountered', {
    area: context.area,
    action: context.action,
    kind: normalized.kind,
  });

  if (isDev()) {
    const fingerprint = `${normalized.kind}|${normalized.code ?? ''}|${report.developerMessage}|${context.area}|${context.action ?? ''}`;
    const now = Date.now();
    const last = recentReports.get(fingerprint);
    if (!last || now - last > DEDUPE_WINDOW_MS) {
      recentReports.set(fingerprint, now);
      if (recentReports.size > 80) recentReports.clear();
      console.error(`[taklifnoma:${context.area}${context.action ? `:${context.action}` : ''}]`, report);
    }
  }
  return normalized;
}

/* -------------------------------------------------------------------------- */
/* Retry, timeout and JSON fetch                                              */
/* -------------------------------------------------------------------------- */

export interface RetryOptions {
  /** Total attempts including the first one. Default 3. */
  attempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  signal?: AbortSignal;
  shouldRetry?: (error: AppError, attempt: number) => boolean;
  onRetry?: (nextAttempt: number, delayMs: number, error: AppError) => void;
  context?: ErrorContext;
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new AppError('cancelled'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new AppError('cancelled'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/** Retries transient failures with exponential backoff and a little jitter. */
export async function withRetry<T>(
  operation: (attempt: number) => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const attempts = Math.max(1, options.attempts ?? 3);
  const base = options.baseDelayMs ?? 350;
  const max = options.maxDelayMs ?? 4000;
  let lastError: AppError | null = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    if (options.signal?.aborted) throw new AppError('cancelled');
    try {
      return await operation(attempt);
    } catch (error) {
      const normalized = normalizeError(error, options.context);
      lastError = normalized;
      const retryAllowed = options.shouldRetry
        ? options.shouldRetry(normalized, attempt)
        : normalized.retryable;
      if (attempt >= attempts || !retryAllowed) {
        throw normalized;
      }
      const delay = Math.min(max, base * 2 ** (attempt - 1)) + Math.floor(Math.random() * 120);
      options.onRetry?.(attempt + 1, delay, normalized);
      await wait(delay, options.signal);
    }
  }
  throw lastError ?? new AppError('unknown');
}

/** Rejects with a timeout AppError if a promise takes too long. */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  context: ErrorContext = { area: 'api', action: 'timeout' },
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new AppError('timeout', undefined, { technical: `Timed out after ${timeoutMs} ms`, original: context }));
    }, timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(normalizeError(error, context));
      },
    );
  });
}

export function httpError(response: Response, context?: ErrorContext): AppError {
  const status = response.status;
  let kind: ErrorKind = 'server';
  let message: string | undefined;
  if (status === 400 || status === 422) {
    kind = 'validation';
  } else if (status === 401) {
    kind = 'auth';
  } else if (status === 403) {
    kind = 'permission';
  } else if (status === 404) {
    kind = 'not-found';
  } else if (status === 409) {
    kind = 'conflict';
  } else if (status === 408) {
    kind = 'timeout';
  } else if (status === 429) {
    kind = 'rate-limit';
    message = 'Juda ko‘p so‘rov yuborildi. Birozdan so‘ng qayta urinib ko‘ring.';
  } else if (status >= 500) {
    kind = 'server';
    message = 'Serverda xatolik yuz berdi. Birozdan so‘ng qayta urinib ko‘ring.';
  }
  return new AppError(kind, message, {
    status,
    technical: `HTTP ${status} ${response.statusText || ''}`.trim(),
    retryable: status === 408 || status === 429 || status >= 500,
    original: context,
  });
}

export interface FetchJsonOptions extends Omit<RetryOptions, 'context'> {
  timeoutMs?: number;
  context?: ErrorContext;
  /** Number of retries after the first attempt. Default 0 for unsafe methods. */
  retries?: number;
  parse?: (text: string) => unknown;
}

/**
 * Standard JSON fetch: timeout, status mapping, optional retry and one
 * sanitized developer log when the final attempt fails.
 */
export async function fetchJson<T>(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: FetchJsonOptions = {},
): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase();
  const retries = options.retries ?? (method === 'GET' || method === 'HEAD' ? 2 : 0);
  const timeoutMs = options.timeoutMs ?? 12000;
  const context: ErrorContext = options.context ?? { area: 'api', action: `${method} ${String(input)}` };
  const parse = options.parse ?? ((text: string) => (text ? JSON.parse(text) : null));

  try {
    return await withRetry<T>(
      async () => {
        const controller = new AbortController();
        const onExternalAbort = () => controller.abort();
        if (options.signal) {
          if (options.signal.aborted) throw new AppError('cancelled');
          options.signal.addEventListener('abort', onExternalAbort, { once: true });
        }
        let timedOut = false;
        const timer = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs);
        try {
          let response: Response;
          try {
            response = await fetch(input, { ...init, signal: controller.signal });
          } catch (error) {
            if (timedOut) {
              throw new AppError('timeout', undefined, {
                technical: `Request timed out after ${timeoutMs} ms`,
                original: error,
              });
            }
            if (controller.signal.aborted && options.signal?.aborted) {
              throw new AppError('cancelled', undefined, { original: error });
            }
            throw normalizeError(error, context);
          }
          if (!response.ok) throw httpError(response, context);
          const text = await response.text().catch(() => '');
          try {
            return parse(text) as T;
          } catch {
            throw new AppError('validation', 'Server javobi o‘qib bo‘lmadi. Qayta urinib ko‘ring.', {
              technical: 'Invalid JSON in response',
              status: response.status,
              retryable: false,
            });
          }
        } finally {
          clearTimeout(timer);
          options.signal?.removeEventListener('abort', onExternalAbort);
        }
      },
      {
        attempts: retries + 1,
        baseDelayMs: options.baseDelayMs,
        maxDelayMs: options.maxDelayMs,
        signal: options.signal,
        shouldRetry: options.shouldRetry,
        onRetry: options.onRetry,
        context,
      },
    );
  } catch (error) {
    throw reportError(error, context);
  }
}

/* -------------------------------------------------------------------------- */
/* Supabase / PostgREST mapping                                               */
/* -------------------------------------------------------------------------- */

interface SupabaseLikeError {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
  status?: number;
  name?: string;
}

/** Maps a Supabase/PostgREST error into the common AppError shape. */
export function supabaseError(error: SupabaseLikeError | null, context: ErrorContext): AppError {
  const message = error?.message ?? '';
  const code = error?.code ?? '';
  const text = `${message} ${error?.details ?? ''} ${error?.hint ?? ''}`;
  const status = error?.status;

  let appError: AppError;
  if (/failed to fetch|fetch failed|load failed|network|err_name_not_resolved|enotfound|econnrefused|aborterror/i.test(message)) {
    appError = new AppError(isOnline() ? 'network' : 'offline', undefined, {
      technical: message,
      code: code || undefined,
      status,
      original: error,
    });
  } else if (code === '42501' || /permission denied|row-level security|not_authorised/i.test(text)) {
    appError = new AppError('permission', undefined, {
      technical: message || code,
      code,
      status,
      original: error,
      retryable: false,
    });
  } else if (code === 'PGRST301' || code === 'PGRST302' || code === '401' || status === 401 || /jwt expired|invalid jwt/i.test(message)) {
    appError = new AppError('auth', undefined, {
      technical: message || code,
      code,
      status: status ?? 401,
      original: error,
      retryable: false,
    });
  } else if (code === 'PGRST205' || code === '42P01' || code === '42883' || code === 'PGRST202' || code === '42703' || code === 'PGRST204') {
    appError = new AppError('server', 'Serverda kerakli jadval yoki funksiya topilmadi. Ma’lumotlar bazasi migratsiyalarini qo‘llang.', {
      technical: message || code,
      code,
      status,
      original: error,
      retryable: false,
    });
  } else if (code === '23505') {
    appError = new AppError('conflict', 'Bu yozuv allaqachon mavjud.', {
      technical: message || code,
      code,
      status,
      original: error,
      retryable: false,
    });
  } else if (code === '23503') {
    appError = new AppError('conflict', 'Bu yozuvga bog‘langan ma’lumotlar bor. Avval ularni o‘zgartiring.', {
      technical: message || code,
      code,
      status,
      original: error,
      retryable: false,
    });
  } else if (code === '23502') {
    appError = new AppError('validation', 'Majburiy maydon to‘ldirilmagan.', {
      technical: message || code,
      code,
      status,
      original: error,
      retryable: false,
    });
  } else if (status === 429 || code === '429') {
    appError = new AppError('rate-limit', undefined, { technical: message || code, code, status, original: error });
  } else if (status && status >= 500) {
    appError = new AppError('server', undefined, { technical: message || code, code, status, original: error });
  } else if (!isOnline()) {
    appError = new AppError('offline', undefined, { technical: message || code, code, status, original: error });
  } else {
    appError = new AppError('server', undefined, {
      technical: message || code || 'Unknown Supabase error',
      code: code || undefined,
      status,
      original: error,
    });
  }
  reportError(appError, context);
  return appError;
}

/** Friendly messages for Supabase Auth failures (login, signup, password). */
export function authErrorMessage(
  error: SupabaseLikeError | null,
  context: ErrorContext = { area: 'auth' },
): string {
  if (!error) return DEFAULT_MESSAGES.unknown;
  const message = error.message ?? '';
  if (/invalid login credentials/i.test(message)) return 'Email yoki parol noto‘g‘ri.';
  if (/email not confirmed/i.test(message)) {
    return 'Email manzil hali tasdiqlanmagan. Pochtangizdagi tasdiqlash havolasini bosing.';
  }
  if (/user already registered|already been registered|email address already/i.test(message)) {
    return 'Bu email allaqachon ro‘yxatdan o‘tgan. Hisobingizga kiring.';
  }
  if (/password should be at least|password is too short/i.test(message)) {
    return 'Parol juda qisqa. Kamida 6 belgidan foydalaning.';
  }
  if (/unable to validate email|invalid email/i.test(message)) return 'Email manzil noto‘g‘ri.';
  if (/rate limit|too many requests|over_email_send_rate_limit/i.test(message)) {
    return 'Juda ko‘p urinish. Birozdan so‘ng qayta urinib ko‘ring.';
  }
  const mapped = supabaseError(error, context);
  return mapped.message;
}

/* -------------------------------------------------------------------------- */
/* Global listeners                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Captures uncaught render/async errors outside React boundaries. Returns a
 * cleanup function; calling it twice is safe.
 */
export function installGlobalErrorHandlers(): () => void {
  if (typeof window === 'undefined') return () => undefined;

  const onError = (event: ErrorEvent) => {
    const error = event.error ?? new Error(event.message || 'Script error');
    reportError(error, {
      area: 'global',
      action: 'window.error',
      source: event.filename ? event.filename.split('/').pop()?.split('?')[0] : undefined,
      line: event.lineno,
      column: event.colno,
    });
    // We printed a sanitized report in development; stop the browser's noisy
    // duplicate line. In production nothing is printed.
    event.preventDefault();
  };

  const onRejection = (event: PromiseRejectionEvent) => {
    reportError(event.reason, { area: 'global', action: 'unhandledrejection' });
    event.preventDefault();
  };

  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}
