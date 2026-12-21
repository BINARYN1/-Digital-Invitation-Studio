---
name: pwa-installable
description: Progressive Web App and installable experience for Digital Invitation Studio. Covers PWA audit, installation, offline behavior, caching, updates, performance, and testing.
---

# Progressive Web App & Installable Experience

## Purpose

Use this skill to verify and improve the PWA experience for Digital Invitation Studio. Covers manifest, icons, service worker, caching, offline behavior, installability, updates, performance, and testing.

## When to use

- Improving PWA features.
- Before a production release.
- When a bug is reported about offline or installation.
- When reviewing caching strategy.
- When testing installability.

## PWA Audit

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

## Installation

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

## Offline Behavior

### Supported Offline Access

- App shell cached.
- Static assets cached.
- Public invitation data cached (sanitized).
- Offline page shown when no cache.

### Privacy

- Do not cache sensitive authenticated responses.
- Do not expose private invitation data.
- Only cache public invitation data.

## Caching Strategy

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

## Updates

### Service Worker Updates

- Update prompt shown when new version available.
- User can apply update.
- Controller change triggers reload.
- Fallback reload after 2.5s.
- Periodic update checks (every hour).
- Update on visibility change.

## Performance

### Cache Management

- Trim caches when exceeding max entries.
- Bounded cache sizes.
- No excessive storage usage.
- Clean up old caches on activate.

## Testing

### Test Cases

1. **Manifest valid**: All required fields present.
2. **Icons valid**: Correct sizes and format.
3. **Cache strategy**: Assets use cache-first.
4. **Sensitive URLs not cached**: API/auth/media not cached.
5. **Installability**: All requirements met.
6. **Offline behavior**: Shell cached for offline.
7. **Update handling**: Prompt shown, update applied.
8. **Performance**: Cache within limits.

### Verification Checklist

- [ ] Manifest valid.
- [ ] Icons valid (192x192, 512x512, maskable).
- [ ] Service worker registered.
- [ ] Caching strategy correct.
- [ ] Sensitive data not cached.
- [ ] Offline behavior works.
- [ ] Install prompt works.
- [ ] Update handling works.
- [ ] Performance acceptable.

## Implementation Files

- `src/lib/pwa.ts` — PWA module.
- `src/lib/pwa-sync.ts` — PWA sync.
- `src/lib/pwa-audit.ts` — PWA audit utilities.
- `src/lib/public-cache.ts` — Public cache.
- `public/manifest.webmanifest` — Manifest.
- `public/sw.js` — Service worker.

## Related Skills

- `production-product-qa`: PWA verification gate.
- `production-release-engineering`: PWA deployment.
- `responsive-quality-assurance`: PWA responsive design.

## Important Notes

- **Do not cache sensitive authenticated responses.** Never cache /api, /auth, /media.
- **Do not expose private invitation data.** Only cache public data.
- **Do not trap users on stale versions.** Show update prompt.
- **Do not claim PWA features work** unless verified.

## Release Checklist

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