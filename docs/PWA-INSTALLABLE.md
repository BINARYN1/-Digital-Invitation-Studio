# Progressive Web App & Installable Experience

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. PWA Audit

### Existing Infrastructure

- **Manifest**: `public/manifest.webmanifest`
- **Service Worker**: `public/sw.js`
- **PWA Module**: `src/lib/pwa.ts`
- **PWA Sync**: `src/lib/pwa-sync.ts`
- **Public Cache**: `src/lib/public-cache.ts`

### Manifest Validation

- Name, short_name, start_url, display required.
- Icons: 192x192 and 512x512 recommended.
- Maskable icon recommended.
- Theme color and background color recommended.

### Icon Validation

- Square icons (width === height).
- Minimum 48px.
- PNG format recommended.

## 2. Installation

### Install Experience

- `beforeinstallprompt` event captured.
- Deferred prompt stored.
- Install button shown when available.
- iOS hint shown for Safari users.
- Dismiss tracking (7 days).

### Installability Requirements

- Valid manifest.
- Service worker registered.
- Secure context (HTTPS).
- `beforeinstallprompt` fired.

## 3. Offline Behavior

### Supported Offline Access

- App shell cached.
- Static assets cached.
- Public invitation data cached (sanitized).
- Offline page shown when no cache.

### Privacy

- Do not cache sensitive authenticated responses.
- Do not expose private invitation data.
- Only cache public invitation data.

## 4. Caching Strategy

### Cache Rules

| Pattern | Strategy | Max Entries |
|---------|----------|-------------|
| /assets/* | Cache-first | 120 |
| /icons/* | Stale-while-revalidate | 30 |
| /images/* | Stale-while-revalidate | 80 |
| /posters/* | Stale-while-revalidate | 80 |
| /fonts/* | Stale-while-revalidate | 30 |
| /* | Network-first | - |

### Never Cache

- /api/* (server APIs)
- /auth/* (authentication)
- /media/* (private media)
- /audio/* (audio files)
- Authorized requests
- Range requests
- Video/audio destinations

## 5. Updates

### Service Worker Updates

- Update prompt shown when new version available.
- User can apply update.
- Controller change triggers reload.
- Fallback reload after 2.5s.
- Periodic update checks (every hour).
- Update on visibility change.

## 6. Performance

### Cache Management

- Trim caches when exceeding max entries.
- Bounded cache sizes.
- No excessive storage usage.
- Clean up old caches on activate.

## 7. Implementation

### Files

- `src/lib/pwa.ts` — PWA module.
- `src/lib/pwa-sync.ts` — PWA sync.
- `src/lib/pwa-audit.ts` — PWA audit utilities.
- `src/lib/public-cache.ts` — Public cache.
- `public/manifest.webmanifest` — Manifest.
- `public/sw.js` — Service worker.

### API

```typescript
// Get PWA state
getPwaState(): PwaState

// Subscribe to PWA updates
subscribePwa(listener): unsubscribe

// Prompt to install
promptPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'>

// Dismiss install prompt
dismissPwaInstall(): void

// Initialize PWA
initPwa(): void

// Check if standalone
isStandalone(): boolean

// Check if iOS Safari
isIosSafari(): boolean

// Verify URL not cacheable
isCacheable(url: string): boolean

// Get cache strategy
getCacheStrategy(url: string): CacheStrategy

// Run PWA tests
runPwaTests(): PwaTestResult[]
```

## 8. Important Notes

- **Do not cache sensitive authenticated responses.** Never cache /api, /auth, /media.
- **Do not expose private invitation data.** Only cache public data.
- **Do not trap users on stale versions.** Show update prompt.
- **Do not claim PWA features work** unless verified.

## 9. Release Checklist

- [ ] Manifest valid.
- [ ] Icons valid.
- [ ] Service worker registered.
- [ ] Caching strategy correct.
- [ ] Sensitive data not cached.
- [ ] Offline behavior works.
- [ ] Install prompt works.
- [ ] Update handling works.
- [ ] Performance acceptable.
- [ ] All test cases pass.