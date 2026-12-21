# Custom Domains, Smart URL Management & Invitation Link Infrastructure

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Existing URL Architecture (audited, preserved)

| Item | Current implementation |
|------|------------------------|
| Public route | `/i/:slug` (src/App.tsx) |
| Personal guest route | `/i/:slug/g/:token` |
| Slug helper | `slugify()` in `src/lib/id.ts` |
| Slug validation | `isValidInvitationSlug`, `safePublicInvitationUrl` in `src/lib/qr.ts` |
| QR helpers | `qrDataUrl`, `qrSvg` in `src/lib/qr.ts` (qrcode library) |
| Publish checks | `src/lib/publish.ts` |
| Hosting | Static SPA build (Vite). No server-side domain API is present. |

## 2. Slug Rules

- Charset: `a-z`, `0-9`, `-`. Length 2..64.
- Uzbek apostrophes (`ʻ ʼ ' \` ’`) removed; Cyrillic mapped (`ш→sh`, `ч→ch`, `ў→o`, `ғ→g`, `қ→q`, `ҳ→h`).
- Reserved words blocked: admin, api, auth, login, dashboard, editor, templates, preview, qr, guestbook, rsvp, assets, invite, i, g, new, edit, etc.
- Collisions get a random 4-char suffix via `ensureUniqueSlug`.
- Slugs are never the only authorization.

## 3. URL Management

`planSlugChange` returns old URL, new URL, redirect flag and a warning that shared links may stop working.

## 4. Custom Domains

States: `not_configured`, `verification_pending`, `verified`, `dns_misconfigured`, `ssl_pending`, `active`, `failed`, `removed`.

- `createCustomDomain` starts at `verification_pending` with a random token.
- `markDomainVerified` moves to `ssl_pending`.
- `markDomainActive` throws unless state is `verified` and SSL is `active`.

DNS instructions: the app does not invent records. The actual hosting provider must supply the target and verification record. This is manual configuration.

## 5. SSL

SSL status is tracked as `none`, `pending`, `active`, `expired`. The provider manages certificate provisioning. The app only reflects status.

## 6. Domain Mapping

`validateDomainMapping` checks domain format, owner match, and route prefix. `resolveDomainMapping` fails closed on ambiguous domains.

## 7. Redirects

- `createRedirect`, `resolveRedirect`, `hasRedirectLoop`.
- `isSafeRedirectPath` blocks absolute and protocol-relative paths.
- `canRedirectForInvitation` blocks redirect for revoked/unpublished invitations.

## 8. QR Codes

`createQrConfig` uses the canonical URL and rejects preview URLs (`?preview=1`).
`regenerateQrConfig` after URL change. `validateQrDestination` checks correctness.

## 9. Link Health

`checkLinkHealth` returns issues: not_found, not_published, expired, restricted, invalid_mapping, bad_redirect.
Visitor messages in uz, en, ru via `getLinkErrorMessage`. No DB errors leak.

## 10. Analytics

Device and referrer categories. QR attribution only when an explicit QR parameter/path is present. Unique visits use a privacy-conscious daily hash (not persistent profiling).

## 11. SEO

`buildSeoMetadata` sets canonical, og:url, title, description (160 chars), image, robots. Private and unlisted invitations use `noindex, nofollow`.

## 12. Database (recommended)

- `invitation_slugs` (slug PK, invitation_id, is_current)
- `redirects` (id, old_slug, new_slug, invitation_id, active)
- `custom_domains` (id, tenant_id, invitation_id, domain, state, ssl_status, verification_token)
- `domain_mappings` (id, domain, owner_id, invitation_id, route_prefix, active)
- `link_visits` (id, invitation_id, device_category, referrer_category, qr_attributed, visited_at)
Unique constraints on slug and domain. RLS by owner.

## 13. Hosting Limitations

- No custom domain automation exists until a hosting provider API is configured.
- No DNS or SSL checks were run against a provider in this work.
- Static SPA requires host rewrite rules so `/i/:slug` serves index.html.

## 14. Required Manual Configuration

- Hosting rewrite: all `/i/*` paths to `index.html`.
- Optional: provider custom domain API key for automated verification.
- Optional: DNS records from the provider for custom domains.

## 15. Known Limitations

- No admin domain UI yet.
- No DB migration was run.
- No provider DNS/SSL test was run.
- Link analytics UI is not built.

## 16. Files

- `src/lib/url-infrastructure.ts`
- `docs/URL-INFRASTRUCTURE.md`
- `.agents/skills/url-infrastructure/SKILL.md`