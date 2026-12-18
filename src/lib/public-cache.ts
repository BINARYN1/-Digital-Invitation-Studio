import type { Invitation } from './types';

/**
 * Separate, sanitized cache for PUBLIC invitations only.
 *
 * It never stores Supabase sessions, auth tokens, guest rows, RSVP replies or
 * private view data. Only a published invitation with guests/rsvps/views
 * stripped is written. The cache lives in its own Cache Storage bucket and is
 * never mixed with the service worker shell/assets caches.
 */
const CACHE_PREFIX = 'pubinv-taklifnoma-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;
const KEY_PREFIX = '/__pubinv-cache/';
const MAX_ENTRIES = 20;

function cacheAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.caches !== 'undefined';
}

function cacheKey(slug: string): string {
  return new URL(`${KEY_PREFIX}${encodeURIComponent(slug)}`, window.location.origin).href;
}

function sanitize(invitation: Invitation): Invitation {
  return {
    ...invitation,
    status: 'published',
    guests: [],
    rsvps: [],
    views: [],
  };
}

async function prune(cache: Cache): Promise<void> {
  const keys = await cache.keys();
  if (keys.length <= MAX_ENTRIES) return;
  const entries = await Promise.all(
    keys.map(async (key) => {
      const response = await cache.match(key);
      return { key, at: response?.headers.get('x-cached-at') ?? '' };
    }),
  );
  entries.sort((a, b) => a.at.localeCompare(b.at));
  const excess = entries.length - MAX_ENTRIES;
  await Promise.all(entries.slice(0, excess).map((entry) => cache.delete(entry.key)));
}

export async function cleanupOldPublicCaches(): Promise<void> {
  if (!cacheAvailable()) return;
  try {
    const names = await caches.keys();
    await Promise.all(
      names
        .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
        .map((name) => caches.delete(name)),
    );
  } catch {
    /* Cache Storage may be unavailable in private mode. */
  }
}

export async function cachePublicInvitation(invitation: Invitation): Promise<void> {
  if (!cacheAvailable() || invitation.status !== 'published' || !invitation.slug) return;
  try {
    const cache = await caches.open(CACHE_NAME);
    const safe = sanitize(invitation);
    const now = new Date().toISOString();
    const body = JSON.stringify({ savedAt: now, invitation: safe });
    await cache.put(
      cacheKey(safe.slug),
      new Response(body, {
        headers: { 'Content-Type': 'application/json', 'X-Cached-At': now },
      }),
    );
    await prune(cache);
  } catch {
    /* Caching a public copy is best effort; the live page still works. */
  }
}

export async function readCachedPublicInvitation(slug: string): Promise<Invitation | null> {
  if (!cacheAvailable() || !slug) return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    const response = await cache.match(cacheKey(slug));
    if (!response) return null;
    const parsed = (await response.json()) as { invitation?: Partial<Invitation> } | null;
    const invitation = parsed?.invitation;
    if (!invitation || invitation.status !== 'published' || invitation.slug !== slug) return null;
    if (!invitation.id || !invitation.content || !invitation.design) return null;
    return sanitize(invitation as Invitation);
  } catch {
    return null;
  }
}

export async function removeCachedPublicInvitation(slug: string): Promise<void> {
  if (!cacheAvailable() || !slug) return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.delete(cacheKey(slug));
  } catch {
    /* ignore */
  }
}
