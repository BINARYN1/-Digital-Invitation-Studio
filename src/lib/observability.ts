/**
 * Advanced Error Monitoring, Logging & System Observability for Digital Invitation Studio.
 *
 * Provides:
 * - Centralized error tracking.
 * - Structured logging with levels.
 * - Sensitive data redaction.
 * - Correlation IDs.
 * - API and backend monitoring.
 * - Invitation-specific monitoring.
 * - Performance metrics (Web Vitals).
 * - Alerting with deduplication.
 * - Error recovery helpers (retry, backoff).
 * - External service health checks.
 * - Monitoring provider abstraction.
 */

// ---------- Log Levels ----------

export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';

export const LOG_LEVELS: Record<LogLevel, number> = {
  DEBUG: 10,
  INFO: 20,
  WARN: 30,
  ERROR: 40,
  FATAL: 50,
};

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  environment: string;
  category: string;
  operation: string;
  correlationId: string;
  component: string;
  data: Record<string, unknown>;
}

// ---------- Sensitive Data Redaction ----------

const SENSITIVE_KEYS = [
  'password', 'passwd', 'secret', 'token', 'access_token', 'refresh_token',
  'api_key', 'apikey', 'authorization', 'cookie', 'session', 'private_key',
  'service_role', 'anon_key', 'credit_card', 'card_number', 'cvv', 'ssn',
];

const SENSITIVE_PATTERNS: RegExp[] = [
  /eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}/g, // JWT
  /sk-[a-zA-Z0-9]{20,}/g,
  /Bearer\s+[a-zA-Z0-9._-]+/g,
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, // email
];

export function redactSensitiveData(value: unknown, depth: number = 0): unknown {
  if (depth > 8) return '[max-depth]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    let out = value;
    for (const pattern of SENSITIVE_PATTERNS) {
      out = out.replace(pattern, '[REDACTED]');
    }
    return out;
  }
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, depth + 1));
  }
  const obj = value as Record<string, unknown>;
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(obj)) {
    if (SENSITIVE_KEYS.some((k) => key.toLowerCase().includes(k))) {
      result[key] = '[REDACTED]';
    } else {
      result[key] = redactSensitiveData(obj[key], depth + 1);
    }
  }
  return result;
}

// ---------- Structured Logger ----------

export class StructuredLogger {
  private minLevel: number;
  private environment: string;
  private sink: (entry: LogEntry) => void;
  private buffer: LogEntry[] = [];

  constructor(options?: { minLevel?: LogLevel; environment?: string; sink?: (entry: LogEntry) => void }) {
    this.minLevel = LOG_LEVELS[options?.minLevel || 'INFO'];
    this.environment = options?.environment || 'development';
    this.sink = options?.sink || (() => {});
  }

  log(level: LogLevel, category: string, operation: string, data: Record<string, unknown>, component: string = 'app', correlationId: string = ''): LogEntry | null {
    if (LOG_LEVELS[level] < this.minLevel) return null;
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      environment: this.environment,
      category,
      operation,
      correlationId: correlationId || generateCorrelationId(),
      component,
      data: redactSensitiveData(data) as Record<string, unknown>,
    };
    this.buffer.push(entry);
    if (this.buffer.length > 500) this.buffer.shift();
    this.sink(entry);
    return entry;
  }

  debug(category: string, operation: string, data: Record<string, unknown> = {}) { return this.log('DEBUG', category, operation, data); }
  info(category: string, operation: string, data: Record<string, unknown> = {}) { return this.log('INFO', category, operation, data); }
  warn(category: string, operation: string, data: Record<string, unknown> = {}) { return this.log('WARN', category, operation, data); }
  error(category: string, operation: string, data: Record<string, unknown> = {}) { return this.log('ERROR', category, operation, data); }
  fatal(category: string, operation: string, data: Record<string, unknown> = {}) { return this.log('FATAL', category, operation, data); }

  getBuffer(): LogEntry[] { return [...this.buffer]; }
  clear() { this.buffer = []; }
}

// ---------- Correlation IDs ----------

let correlationCounter = 0;
export function generateCorrelationId(): string {
  correlationCounter += 1;
  return `req-${Date.now().toString(36)}-${correlationCounter.toString(36)}`;
}

// ---------- Error Tracking ----------

export interface ErrorEvent {
  id: string;
  timestamp: string;
  category: string;
  message: string;
  stack?: string;
  component: string;
  area: string;
  severity: 'warning' | 'error' | 'critical';
  correlationId: string;
  metadata: Record<string, unknown>;
}

export const ERROR_CATEGORIES = [
  'react_render', 'unhandled_exception', 'network', 'api', 'auth', 'database',
  'media_upload', 'media_playback', 'invitation_editor', 'public_invitation',
  'rsvp', 'publish', 'payment', 'build',
] as const;

export type ErrorCategory = (typeof ERROR_CATEGORIES)[number];

export class ErrorTracker {
  private events: ErrorEvent[] = [];
  private sink: (event: ErrorEvent) => void;

  constructor(sink?: (event: ErrorEvent) => void) {
    this.sink = sink || (() => {});
  }

  capture(category: ErrorCategory, message: string, options?: { component?: string; area?: string; stack?: string; metadata?: Record<string, unknown>; correlationId?: string; severity?: ErrorEvent['severity'] }): ErrorEvent {
    const event: ErrorEvent = {
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      category,
      message: typeof redactSensitiveData(message) === 'string' ? (redactSensitiveData(message) as string) : message,
      stack: options?.stack,
      component: options?.component || 'unknown',
      area: options?.area || 'general',
      severity: options?.severity || 'error',
      correlationId: options?.correlationId || generateCorrelationId(),
      metadata: (redactSensitiveData(options?.metadata || {}) as Record<string, unknown>),
    };
    this.events.push(event);
    if (this.events.length > 500) this.events.shift();
    this.sink(event);
    return event;
  }

  getEvents(filter?: { category?: ErrorCategory; severity?: ErrorEvent['severity']; area?: string }): ErrorEvent[] {
    return this.events.filter((e) => {
      if (filter?.category && e.category !== filter.category) return false;
      if (filter?.severity && e.severity !== filter.severity) return false;
      if (filter?.area && e.area !== filter.area) return false;
      return true;
    });
  }

  getStats() {
    const byCategory: Record<string, number> = {};
    const bySeverity: Record<string, number> = {};
    for (const e of this.events) {
      byCategory[e.category] = (byCategory[e.category] || 0) + 1;
      bySeverity[e.severity] = (bySeverity[e.severity] || 0) + 1;
    }
    return { total: this.events.length, byCategory, bySeverity };
  }

  clear() { this.events = []; }
}

// ---------- Performance Monitoring ----------

export interface PerformanceMetric {
  name: 'LCP' | 'INP' | 'CLS' | 'FCP' | 'TTFB' | 'API_RESPONSE' | 'MEDIA_LOAD';
  value: number;
  unit: 'ms' | 'score';
  timestamp: string;
  route?: string;
}

export function recordPerformanceMetric(name: PerformanceMetric['name'], value: number, route?: string): PerformanceMetric {
  return {
    name,
    value,
    unit: name === 'CLS' ? 'score' : 'ms',
    timestamp: new Date().toISOString(),
    route,
  };
}

// ---------- Alerting ----------

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface AlertRule {
  id: string;
  name: string;
  condition: string;
  threshold: number;
  windowMs: number;
  severity: AlertSeverity;
  enabled: boolean;
}

export const DEFAULT_ALERT_RULES: AlertRule[] = [
  { id: 'crash-loop', name: 'Repeated application crashes', condition: 'error_count', threshold: 10, windowMs: 5 * 60 * 1000, severity: 'critical', enabled: true },
  { id: 'db-down', name: 'Database unavailable', condition: 'db_errors', threshold: 3, windowMs: 60 * 1000, severity: 'critical', enabled: true },
  { id: 'auth-failure', name: 'Authentication service failure', condition: 'auth_errors', threshold: 5, windowMs: 60 * 1000, severity: 'critical', enabled: true },
  { id: 'storage-failure', name: 'Storage failures', condition: 'storage_errors', threshold: 5, windowMs: 60 * 1000, severity: 'warning', enabled: true },
  { id: 'publish-failure', name: 'Publishing failures', condition: 'publish_errors', threshold: 5, windowMs: 60 * 1000, severity: 'warning', enabled: true },
  { id: 'api-error-rate', name: 'Unusual API error rate', condition: 'api_error_rate', threshold: 0.1, windowMs: 5 * 60 * 1000, severity: 'warning', enabled: true },
];

export interface AlertNotification {
  ruleId: string;
  message: string;
  severity: AlertSeverity;
  timestamp: string;
  dedupKey: string;
}

export class AlertManager {
  private rules: AlertRule[];
  private lastSent: Map<string, number> = new Map();
  private cooldownMs: number;
  private channel: (alert: AlertNotification) => void;

  constructor(rules: AlertRule[] = DEFAULT_ALERT_RULES, cooldownMs: number = 15 * 60 * 1000, channel?: (alert: AlertNotification) => void) {
    this.rules = rules;
    this.cooldownMs = cooldownMs;
    this.channel = channel || (() => {});
  }

  evaluate(condition: string, value: number): AlertNotification | null {
    for (const rule of this.rules) {
      if (!rule.enabled || rule.condition !== condition) continue;
      if (value < rule.threshold) continue;
      const dedupKey = `${rule.id}:${condition}`;
      const now = Date.now();
      const last = this.lastSent.get(dedupKey) || 0;
      if (now - last < this.cooldownMs) return null; // deduplicate
      this.lastSent.set(dedupKey, now);
      const alert: AlertNotification = {
        ruleId: rule.id,
        message: `${rule.name} (value: ${value}, threshold: ${rule.threshold})`,
        severity: rule.severity,
        timestamp: new Date().toISOString(),
        dedupKey,
      };
      this.channel(alert);
      return alert;
    }
    return null;
  }
}

// ---------- Error Recovery ----------

export interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  retryable?: (error: unknown) => boolean;
}

export async function retryWithBackoff<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T> {
  const maxAttempts = options?.maxAttempts ?? 3;
  const baseDelay = options?.baseDelayMs ?? 200;
  const maxDelay = options?.maxDelayMs ?? 5000;
  const retryable = options?.retryable ?? isTransientError;

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts || !retryable(err)) throw err;
      const delay = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

export function isTransientError(error: unknown): boolean {
  if (!error) return false;
  const msg = String((error as Error)?.message || error).toLowerCase();
  const transient = ['timeout', 'network', 'econnreset', 'temporarily', 'unavailable', 'rate limit', '429', '503', '502', '504'];
  return transient.some((t) => msg.includes(t));
}

export function isPermanentError(error: unknown): boolean {
  if (!error) return false;
  const msg = String((error as Error)?.message || error).toLowerCase();
  const permanent = ['400', '401', '403', '404', '422', 'validation', 'unauthorized', 'forbidden', 'not found'];
  return permanent.some((p) => msg.includes(p));
}

// ---------- External Service Health ----------

export type ServiceName = 'database' | 'auth' | 'storage' | 'email' | 'payment' | 'maps' | 'media';

export interface ServiceHealth {
  service: ServiceName;
  status: 'healthy' | 'degraded' | 'down' | 'unknown';
  latencyMs: number | null;
  lastChecked: string;
  message: string;
}

export function createServiceHealth(service: ServiceName, status: ServiceHealth['status'], latencyMs: number | null, message: string = ''): ServiceHealth {
  return { service, status, latencyMs, lastChecked: new Date().toISOString(), message };
}

export async function checkServiceHealth(service: ServiceName, checkFn: () => Promise<boolean>): Promise<ServiceHealth> {
  const start = Date.now();
  try {
    const ok = await checkFn();
    const latency = Date.now() - start;
    return createServiceHealth(service, ok ? 'healthy' : 'down', latency, ok ? '' : 'Health check returned false');
  } catch (err) {
    const latency = Date.now() - start;
    return createServiceHealth(service, 'down', latency, (err as Error)?.message || 'Health check failed');
  }
}

// ---------- Monitoring Provider Abstraction ----------

export type MonitoringProvider = 'none' | 'sentry' | 'opentelemetry' | 'console';

export interface MonitoringConfig {
  provider: MonitoringProvider;
  dsn: string;
  environment: string;
  sampleRate: number;
  tracesSampleRate: number;
  sessionReplay: boolean;
  replayMaskInputs: boolean;
  retentionDays: number;
  enabled: boolean;
}

export function createDefaultMonitoringConfig(): MonitoringConfig {
  return {
    provider: 'console',
    dsn: '',
    environment: 'development',
    sampleRate: 1,
    tracesSampleRate: 0.1,
    sessionReplay: false,
    replayMaskInputs: true,
    retentionDays: 30,
    enabled: false,
  };
}

export function validateMonitoringConfig(config: MonitoringConfig): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (config.provider !== 'none' && config.provider !== 'console' && !config.dsn) {
    issues.push(`Provider ${config.provider} requires a DSN`);
  }
  if (config.sessionReplay && !config.replayMaskInputs) {
    issues.push('Session replay must mask inputs');
  }
  if (config.sampleRate < 0 || config.sampleRate > 1) {
    issues.push('Sample rate must be between 0 and 1');
  }
  return { valid: issues.length === 0, issues };
}

// ---------- Error Boundaries ----------

export interface ErrorBoundaryFallback {
  area: string;
  title: string;
  message: string;
  actions: string[];
}

export const ERROR_BOUNDARY_FALLBACKS: Record<string, ErrorBoundaryFallback> = {
  app: { area: 'app', title: 'Something went wrong', message: 'Please reload the page.', actions: ['Reload', 'Go home'] },
  gallery: { area: 'gallery', title: 'Template gallery unavailable', message: 'The gallery failed to load.', actions: ['Retry', 'Reload'] },
  editor: { area: 'editor', title: 'Editor error', message: 'Your draft was preserved. Please reload.', actions: ['Reload', 'Recover draft'] },
  publicInvitation: { area: 'publicInvitation', title: 'Invitation unavailable', message: 'This invitation could not be loaded.', actions: ['Retry', 'Contact host'] },
  mediaPreview: { area: 'mediaPreview', title: 'Preview unavailable', message: 'The media preview failed.', actions: ['Retry', 'Use fallback'] },
  admin: { area: 'admin', title: 'Admin panel error', message: 'The admin panel failed to load.', actions: ['Reload', 'Back'] },
};

// ---------- Documentation ----------

export function getObservabilityDocumentation(): string {
  return `
# Error Monitoring, Logging & System Observability

## Logging

- Levels: DEBUG, INFO, WARN, ERROR, FATAL.
- Fields: timestamp, environment, category, operation, correlationId, component, data.
- Sensitive data redacted: passwords, tokens, keys, cookies, JWTs, emails.
- Buffer capped at 500 entries.

## Error Tracking

- Categories: react_render, unhandled_exception, network, api, auth, database, media_upload, media_playback, invitation_editor, public_invitation, rsvp, publish, payment, build.
- Severity: warning, error, critical.
- Correlation IDs on every event.

## Error Boundaries

- Areas: app, gallery, editor, publicInvitation, mediaPreview, admin.
- Fallback actions for each area.
- Never expose raw stack traces to users.

## Performance

- Metrics: LCP, INP, CLS, FCP, TTFB, API_RESPONSE, MEDIA_LOAD.
- Real measurements only.

## Alerting

- Rules with thresholds and time windows.
- Deduplication cooldown (default 15 min).
- Alerts only fire on configured channels.

## Error Recovery

- Exponential backoff retry for transient failures.
- Distinguish transient vs permanent errors.
- No automatic retry for destructive or payment operations.

## External Service Health

- Services: database, auth, storage, email, payment, maps, media.
- Health check wrapper with latency.

## Monitoring Provider

- Providers: none, console, sentry, opentelemetry.
- DSN required for sentry/opentelemetry.
- Session replay must mask inputs.
- Sample rate 0..1.
`;
}
