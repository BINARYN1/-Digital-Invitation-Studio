/* Taklifnoma Studio service worker.
 * Strategy summary:
 *  - App shell/navigations: network-first, cached as one neutral "/" shell.
 *  - Hashed build assets: cache-first, immutable.
 *  - Icons/images/fonts: stale-while-revalidate with bounded caches.
 *  - /api, Supabase, auth, range/media streams: network only, never cached.
 *  - Private/public invitation data is cached by the app in a separate,
 *    sanitized Cache Storage bucket (see src/lib/public-cache.ts).
 */
const VERSION = 'v-__BUILD_ID__';
const PREFIX = 'taklifnoma-';
const OWN_PREFIXES = ['taklifnoma-shell-', 'taklifnoma-assets-', 'taklifnoma-media-', 'taklifnoma-fonts-'];
const SHELL_CACHE = `${PREFIX}shell-${VERSION}`;
const ASSET_CACHE = `${PREFIX}assets-${VERSION}`;
const MEDIA_CACHE = `${PREFIX}media-${VERSION}`;
const FONT_CACHE = `${PREFIX}fonts-${VERSION}`;
const ACTIVE_CACHES = [SHELL_CACHE, ASSET_CACHE, MEDIA_CACHE, FONT_CACHE];

const BUILD_ASSETS = /*__BUILD_ASSETS__*/[];
const CORE = [
  '/',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
  ...BUILD_ASSETS,
];
const MAX_MEDIA = 80;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(async (cache) => {
      await Promise.all(
        CORE.map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'reload' });
            if (response && response.ok) await cache.put(url, response);
          } catch {
            /* A missing optional asset must not block installation. */
          }
        }),
      );
    }),
  );
  // Do not skipWaiting here: the page shows an update prompt first.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              OWN_PREFIXES.some((prefix) => key.startsWith(prefix)) &&
              !ACTIVE_CACHES.includes(key),
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  if (data.type === 'GET_VERSION' && event.source) {
    event.source.postMessage({ type: 'VERSION', version: VERSION });
  }
});

function isCacheableResponse(response) {
  return Boolean(response) && response.ok && response.type !== 'opaque';
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  for (const key of keys.slice(0, keys.length - maxEntries)) await cache.delete(key);
}

async function networkFirstNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (isCacheableResponse(response)) {
      // Store the app shell under a neutral URL. This keeps personal links
      // such as /i/:slug/g/:token out of cache keys.
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        await cache.put('/', response.clone());
      }
    }
    return response;
  } catch {
    const shell = await cache.match('/');
    if (shell) return shell;
    const offline = await cache.match('/offline.html');
    if (offline) return offline;
    return new Response(
      '<!doctype html><meta charset="utf-8"><title>Offline</title><p>Internet aloqasi yo‘q. Qayta urinib ko‘ring.</p>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  }
}

async function cacheFirstAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (isCacheableResponse(response)) {
    await cache.put(request, response.clone());
    await trimCache(ASSET_CACHE, 120);
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then(async (response) => {
      if (isCacheableResponse(response)) {
        await cache.put(request, response.clone());
        if (maxEntries) await trimCache(cacheName, maxEntries);
      }
      return response;
    })
    .catch(() => null);
  if (cached) {
    void network;
    return cached;
  }
  const response = await network;
  if (response) return response;
  throw new TypeError('Network request failed');
}

function isSensitiveRequest(request, url) {
  if (url.pathname.startsWith('/api/')) return true;
  if (url.pathname.startsWith('/audio/') || url.pathname.startsWith('/media/')) return true;
  if (url.pathname.includes('/auth/')) return true;
  if (request.headers.has('authorization')) return true;
  if (request.headers.has('range')) return true;
  const dest = request.destination;
  if (dest === 'video' || dest === 'audio') return true;
  return false;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never cache server APIs, auth, Supabase, or any authorized request.
  if (url.origin !== self.location.origin) {
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
      event.respondWith(staleWhileRevalidate(request, FONT_CACHE, 30));
    }
    return;
  }
  if (isSensitiveRequest(request, url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirstAsset(request));
    return;
  }

  if (
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/posters/') ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(staleWhileRevalidate(request, MEDIA_CACHE, MAX_MEDIA));
    return;
  }

  // Other same-origin static files: serve from network, cache a copy for offline.
  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (isCacheableResponse(response)) {
          const cache = await caches.open(MEDIA_CACHE);
          await cache.put(request, response.clone());
          await trimCache(MEDIA_CACHE, MAX_MEDIA);
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        throw new TypeError('Network request failed');
      }),
  );
});
