/**
 * Privacy-conscious product analytics for the visitor journey.
 *
 * What this module does:
 *   • records a small, fixed set of funnel events (page visit, CTA click,
 *     template preview/selection, editor actions, publish, share, RSVP, errors);
 *   • stores them with a random session id (see `visitor.ts`) and a timestamp;
 *   • keeps only whitelisted, non-personal properties — never names, emails,
 *     phone numbers, guest tokens, invitation slugs, messages or passwords;
 *   • sends nothing anywhere unless `VITE_ANALYTICS_URL` is configured; then it
 *     uses `navigator.sendBeacon` with the same sanitized payload;
 *   • respects Do Not Track and Global Privacy Control.
 *
 * The funnel calculation is pure so it can be tested without a browser.
 */

import { visitorId } from './visitor';

export const PRODUCT_EVENTS = [
  'home_visit',
  'hero_cta_click',
  'catalog_visit',
  'category_select',
  'search_used',
  'filter_used',
  'template_view',
  'template_preview',
  'template_selected',
  'editor_opened',
  'edit_started',
  'preview_generated',
  'publish_attempted',
  'publish_completed',
  'share_action',
  'rsvp_interaction',
  'invitation_view',
  'error_encountered',
] as const;

export type ProductEvent = (typeof PRODUCT_EVENTS)[number];

export type AnalyticsValue = string | number | boolean;
export type AnalyticsProps = Record<string, AnalyticsValue | undefined>;

export interface ProductEventRecord {
  event: ProductEvent;
  /** ISO timestamp. */
  at: string;
  /** Random, session-scoped id. Never a user id. */
  session: string;
  props?: Record<string, AnalyticsValue>;
}

const STORAGE_KEY = 'taklifnoma.analytics.v1';
const OPT_OUT_KEY = 'taklifnoma.analytics.optout';
const MAX_EVENTS = 300;
const MAX_STRING = 48;
const MAX_PROPS = 8;

/**
 * Only these property keys may be recorded. Anything else — for example a
 * host name, email, message or guest token — is dropped before storage.
 */
const ALLOWED_PROP_KEYS = new Set([
  'category',
  'style',
  'tone',
  'font',
  'sort',
  'filter',
  'value',
  'target',
  'templateId',
  'area',
  'kind',
  'action',
  'result',
  'device',
  'queued',
  'route',
  'source',
]);

const EVENT_SET: ReadonlySet<string> = new Set(PRODUCT_EVENTS);

function safeEnv(key: string): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, unknown> }).env;
    return typeof env?.[key] === 'string' ? (env[key] as string).trim() : '';
  } catch {
    return '';
  }
}

function storage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    const store = window.localStorage;
    const probe = '__taklifnoma_probe__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}

function privacyBlocked(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return true;
  const store = storage();
  try {
    return store?.getItem(OPT_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

/** Drops unknown or sensitive keys and clamps every value. */
export function sanitizeAnalyticsProps(
  props: AnalyticsProps | undefined,
): Record<string, AnalyticsValue> {
  if (!props) return {};
  const out: Record<string, AnalyticsValue> = {};
  let count = 0;
  for (const [key, value] of Object.entries(props)) {
    if (count >= MAX_PROPS) break;
    if (!ALLOWED_PROP_KEYS.has(key)) continue;
    if (value === undefined || value === null) continue;
    if (typeof value === 'boolean') {
      out[key] = value;
      count += 1;
    } else if (typeof value === 'number') {
      if (!Number.isFinite(value)) continue;
      out[key] = value;
      count += 1;
    } else if (typeof value === 'string') {
      const text = value.replace(/\s+/g, ' ').trim();
      if (!text) continue;
      out[key] = text.slice(0, MAX_STRING);
      count += 1;
    }
  }
  return out;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseStored(raw: string | null): ProductEventRecord[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const records: ProductEventRecord[] = [];
    for (const item of parsed) {
      if (!isRecord(item)) continue;
      if (typeof item.event !== 'string' || !EVENT_SET.has(item.event)) continue;
      if (typeof item.at !== 'string' || typeof item.session !== 'string') continue;
      const props = isRecord(item.props)
        ? sanitizeAnalyticsProps(item.props as AnalyticsProps)
        : undefined;
      records.push({
        event: item.event as ProductEvent,
        at: item.at,
        session: item.session,
        ...(props && Object.keys(props).length > 0 ? { props } : {}),
      });
    }
    return records.slice(-MAX_EVENTS);
  } catch {
    return [];
  }
}

/** Reads the locally stored events (newest last). Safe when storage is blocked. */
export function readProductEvents(): ProductEventRecord[] {
  const store = storage();
  if (!store) return [];
  try {
    return parseStored(store.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export function clearProductEvents(): void {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(STORAGE_KEY);
  } catch {
    /* nothing else we can do */
  }
}

/** Opt out (or back in) on this browser. Private-mode storage simply ignores it. */
export function setAnalyticsOptOut(optOut: boolean): void {
  const store = storage();
  if (!store) return;
  try {
    if (optOut) store.setItem(OPT_OUT_KEY, '1');
    else store.removeItem(OPT_OUT_KEY);
  } catch {
    /* ignore */
  }
}

export function isAnalyticsOptedOut(): boolean {
  return privacyBlocked();
}

function sendRemote(record: ProductEventRecord): void {
  const endpoint = safeEnv('VITE_ANALYTICS_URL');
  if (!endpoint || typeof window === 'undefined') return;
  if (!/^https?:\/\//i.test(endpoint)) return;
  const body = JSON.stringify({ events: [record] });
  try {
    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'omit',
      mode: 'cors',
    }).catch(() => {
      /* analytics must never break the page */
    });
  } catch {
    /* ignore */
  }
}

/**
 * Records one product event. Never throws and never blocks the UI.
 * Returns the stored record, or null when analytics is disabled.
 */
export function trackProductEvent(
  event: ProductEvent,
  props?: AnalyticsProps,
): ProductEventRecord | null {
  if (!EVENT_SET.has(event)) return null;
  if (privacyBlocked()) return null;
  let session = 'anonymous';
  try {
    session = visitorId();
  } catch {
    session = 'anonymous';
  }
  const clean = sanitizeAnalyticsProps(props);
  const record: ProductEventRecord = {
    event,
    at: new Date().toISOString(),
    session,
    ...(Object.keys(clean).length > 0 ? { props: clean as Record<string, AnalyticsValue> } : {}),
  };

  const store = storage();
  if (store) {
    try {
      const next = [...readProductEvents(), record].slice(-MAX_EVENTS);
      store.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* quota or private mode: the remote sink (if any) still gets the event */
    }
  }
  sendRemote(record);
  return record;
}

/* -------------------------------------------------------------------------- */
/* Funnel analysis (pure)                                                     */
/* -------------------------------------------------------------------------- */

export interface FunnelStep {
  id: string;
  label: string;
  /** A session counts for this step when it has at least one of these events. */
  events: ProductEvent[];
}

export const FUNNEL_STEPS: FunnelStep[] = [
  {
    id: 'visited',
    label: 'Visited the site',
    events: ['home_visit', 'catalog_visit', 'template_view', 'invitation_view'],
  },
  {
    id: 'browsed_catalog',
    label: 'Browsed the catalogue',
    events: ['catalog_visit', 'category_select', 'search_used', 'filter_used', 'template_view'],
  },
  {
    id: 'previewed_template',
    label: 'Viewed or previewed a template',
    events: ['template_view', 'template_preview'],
  },
  {
    id: 'selected_template',
    label: 'Selected a template',
    events: ['template_selected'],
  },
  {
    id: 'opened_editor',
    label: 'Opened the editor',
    events: ['editor_opened'],
  },
  {
    id: 'started_editing',
    label: 'Started editing',
    events: ['edit_started'],
  },
  {
    id: 'generated_preview',
    label: 'Generated a preview',
    events: ['preview_generated'],
  },
  {
    id: 'attempted_publish',
    label: 'Attempted to publish',
    events: ['publish_attempted'],
  },
  {
    id: 'published',
    label: 'Published successfully',
    events: ['publish_completed'],
  },
  {
    id: 'shared',
    label: 'Shared an invitation',
    events: ['share_action'],
  },
];

export interface FunnelRow {
  id: string;
  label: string;
  sessions: number;
  /** Share of all sessions that reached the step (0–1). */
  rate: number;
  /** Sessions lost compared with the previous step. */
  dropped: number;
}

export interface FunnelResult {
  totalSessions: number;
  steps: FunnelRow[];
}

function sessionsOf(events: ProductEventRecord[]): Map<string, Set<ProductEvent>> {
  const map = new Map<string, Set<ProductEvent>>();
  for (const record of events) {
    if (!EVENT_SET.has(record.event)) continue;
    let set = map.get(record.session);
    if (!set) {
      set = new Set<ProductEvent>();
      map.set(record.session, set);
    }
    set.add(record.event);
  }
  return map;
}

/** Counts sessions that reached each funnel step. */
export function computeFunnel(events: ProductEventRecord[]): FunnelResult {
  const sessions = sessionsOf(events);
  const total = sessions.size;
  let previous = total;
  const steps: FunnelRow[] = FUNNEL_STEPS.map((step, index) => {
    let count = 0;
    for (const set of sessions.values()) {
      if (step.events.some((event) => set.has(event))) count += 1;
    }
    const dropped = index === 0 ? 0 : Math.max(0, previous - count);
    previous = count;
    return {
      id: step.id,
      label: step.label,
      sessions: count,
      rate: total > 0 ? count / total : 0,
      dropped,
    };
  });
  return { totalSessions: total, steps };
}

export type VisitorSegment =
  | 'left_immediately'
  | 'browsed_only'
  | 'selected_only'
  | 'edited_not_published'
  | 'published';

/**
 * Groups each session into one abandon/convert bucket so the team can see
 * where visitors leave instead of only a single conversion rate.
 */
export function segmentSession(events: Set<ProductEvent>): VisitorSegment {
  if (events.has('publish_completed')) return 'published';
  if (events.has('edit_started') || events.has('editor_opened')) return 'edited_not_published';
  if (events.has('template_selected')) return 'selected_only';
  if (
    events.has('catalog_visit') ||
    events.has('category_select') ||
    events.has('search_used') ||
    events.has('filter_used') ||
    events.has('template_view') ||
    events.has('template_preview')
  ) {
    return 'browsed_only';
  }
  return 'left_immediately';
}

export interface SegmentSummary {
  totalSessions: number;
  counts: Record<VisitorSegment, number>;
}

export function summarizeSegments(events: ProductEventRecord[]): SegmentSummary {
  const sessions = sessionsOf(events);
  const counts: Record<VisitorSegment, number> = {
    left_immediately: 0,
    browsed_only: 0,
    selected_only: 0,
    edited_not_published: 0,
    published: 0,
  };
  for (const set of sessions.values()) {
    counts[segmentSession(set)] += 1;
  }
  return { totalSessions: sessions.size, counts };
}
