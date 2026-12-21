/**
 * Custom Domains, Smart URL Management & Invitation Link Infrastructure
 * for Digital Invitation Studio.
 *
 * Existing URL architecture (preserved):
 * - Public invitation route: /i/:slug
 * - Personal guest route: /i/:slug/g/:token
 * - Slug helper: src/lib/id.ts (slugify)
 * - QR helpers: src/lib/qr.ts (qrDataUrl, qrSvg)
 *
 * This module adds:
 * - Slug generation and normalization (Uzbek apostrophes, reserved words, collisions).
 * - URL management helpers (change slug with redirect plan).
 * - Custom domain states, verification, SSL status.
 * - Domain-to-invitation mapping validation.
 * - Safe redirects (no loops, no open redirect).
 * - QR config bound to canonical URL.
 * - Link health checks.
 * - Privacy-conscious link analytics.
 * - SEO and social metadata.
 */

// ---------- Slugs ----------

export const RESERVED_SLUGS = [
  'admin', 'api', 'auth', 'login', 'logout', 'signup', 'register', 'dashboard',
  'editor', 'templates', 'settings', 'preview', 'qr', 'guestbook', 'rsvp', 'assets',
  'static', 'public', 'invite', 'i', 'g', 'null', 'undefined', 'new', 'edit',
];

/** Normalize Uzbek apostrophes and unsafe characters to a URL-safe slug. */
export function generateSlug(input: string, fallback: string = 'taklifnoma'): string {
  const normalized = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ʻʼ'`’‘]/g, '') // Uzbek apostrophe variants
    .replace(/ш/g, 'sh').replace(/ч/g, 'ch').replace(/ў/g, 'o').replace(/ғ/g, 'g').replace(/қ/g, 'q').replace(/ҳ/g, 'h')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return normalized || fallback;
}

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.includes(slug);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length >= 2 && slug.length <= 64 && !isReservedSlug(slug);
}

/** Ensure a unique slug. Collision gets a short random suffix. */
export function ensureUniqueSlug(baseSlug: string, existingSlugs: Set<string>): string {
  let base = generateSlug(baseSlug);
  if (isReservedSlug(base)) base = `${base}-invite`;
  if (!existingSlugs.has(base)) return base;
  for (let i = 0; i < 10; i++) {
    const suffix = randomSuffix(4);
    const candidate = `${base}-${suffix}`;
    if (!existingSlugs.has(candidate)) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

function randomSuffix(len: number): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(len);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
  let out = '';
  for (let i = 0; i < len; i++) out += chars[bytes[i] % chars.length];
  return out;
}

// ---------- URL Management ----------

export interface InvitationUrlState {
  invitationId: string;
  slug: string;
  published: boolean;
  customDomain: string | null;
  canonicalHost: string;
}

export function buildCanonicalUrl(state: InvitationUrlState, baseUrl: string): string {
  if (state.customDomain) return `https://${state.customDomain}/i/${state.slug}`;
  return `${baseUrl.replace(/\/$/, '')}/i/${state.slug}`;
}

export interface SlugChangePlan {
  oldSlug: string;
  newSlug: string;
  oldUrl: string;
  newUrl: string;
  createsRedirect: boolean;
  warning: string;
}

export function planSlugChange(
  oldSlug: string,
  newSlug: string,
  existingSlugs: Set<string>,
  baseUrl: string,
  keepRedirect: boolean = true,
): SlugChangePlan {
  const clean = generateSlug(newSlug);
  if (!isValidSlug(clean)) throw new Error('Invalid slug');
  if (existingSlugs.has(clean) && clean !== oldSlug) throw new Error('Slug already in use');
  return {
    oldSlug,
    newSlug: clean,
    oldUrl: `${baseUrl.replace(/\/$/, '')}/i/${oldSlug}`,
    newUrl: `${baseUrl.replace(/\/$/, '')}/i/${clean}`,
    createsRedirect: keepRedirect && clean !== oldSlug,
    warning: clean === oldSlug ? '' : 'Previously shared links will stop working unless a redirect is kept.',
  };
}

// ---------- Redirects ----------

export interface RedirectRecord {
  id: string;
  oldSlug: string;
  newSlug: string;
  invitationId: string;
  createdAt: string;
  active: boolean;
}

export function createRedirect(oldSlug: string, newSlug: string, invitationId: string): RedirectRecord {
  return {
    id: `redir-${Date.now().toString(36)}`,
    oldSlug,
    newSlug,
    invitationId,
    createdAt: new Date().toISOString(),
    active: oldSlug !== newSlug,
  };
}

export function resolveRedirect(oldSlug: string, redirects: RedirectRecord[]): string | null {
  const hop = redirects.find((r) => r.active && r.oldSlug === oldSlug);
  if (!hop || hop.oldSlug === hop.newSlug) return null;
  // Follow chain but avoid loops
  const seen = new Set<string>([oldSlug]);
  let current = hop;
  let target = current.newSlug;
  while (true) {
    if (seen.has(target)) return null; // loop
    seen.add(target);
    const next = redirects.find((r) => r.active && r.oldSlug === target);
    if (!next || next.newSlug === target) break;
    current = next;
    target = current.newSlug;
  }
  return target;
}

export function hasRedirectLoop(redirects: RedirectRecord[]): boolean {
  for (const r of redirects) {
    if (!r.active) continue;
    const seen = new Set<string>([r.oldSlug]);
    let target = r.newSlug;
    while (target) {
      if (seen.has(target)) return true;
      seen.add(target);
      const next = redirects.find((x) => x.active && x.oldSlug === target);
      target = next ? next.newSlug : '';
    }
  }
  return false;
}

/** Check redirect safety: only relative paths, no external hosts. */
export function isSafeRedirectPath(path: string): boolean {
  if (!path.startsWith('/')) return false;
  if (path.startsWith('//')) return false;
  if (/[\\\r\n]/.test(path)) return false;
  return true;
}

/** Revoked private invitations must not redirect to public content. */
export function canRedirectForInvitation(invitation: { published: boolean; revoked?: boolean }): boolean {
  return invitation.published && !invitation.revoked;
}

// ---------- Custom Domains ----------

export type DomainState =
  | 'not_configured'
  | 'verification_pending'
  | 'verified'
  | 'dns_misconfigured'
  | 'ssl_pending'
  | 'active'
  | 'failed'
  | 'removed';

export interface CustomDomainRecord {
  id: string;
  tenantId: string;
  invitationId: string | null; // null = tenant-level domain
  domain: string;
  state: DomainState;
  sslStatus: 'none' | 'pending' | 'active' | 'expired';
  verificationToken: string;
  createdAt: string;
  verifiedAt: string | null;
}

export function createCustomDomain(tenantId: string, domain: string, invitationId: string | null = null): CustomDomainRecord {
  return {
    id: `dom-${Date.now().toString(36)}`,
    tenantId,
    invitationId,
    domain: domain.toLowerCase().trim(),
    state: 'verification_pending',
    sslStatus: 'none',
    verificationToken: `verify-${randomSuffix(20)}`,
    createdAt: new Date().toISOString(),
    verifiedAt: null,
  };
}

/** Domain is active only after verification and SSL. Never auto-activate. */
export function canActivateDomain(record: CustomDomainRecord): boolean {
  return record.state === 'verified' && record.sslStatus === 'active';
}

export function markDomainVerified(record: CustomDomainRecord): CustomDomainRecord {
  return { ...record, state: 'ssl_pending', verifiedAt: new Date().toISOString(), sslStatus: 'pending' };
}

export function markDomainActive(record: CustomDomainRecord): CustomDomainRecord {
  if (!canActivateDomain(record)) throw new Error('Domain must be verified with SSL before activation');
  return { ...record, state: 'active' };
}

export function markDomainFailed(record: CustomDomainRecord): CustomDomainRecord {
  return { ...record, state: 'failed' };
}

// ---------- Domain Mapping ----------

export interface DomainMapping {
  id: string;
  domain: string;
  ownerId: string;
  invitationId: string;
  invitationOwnerId: string;
  routePrefix: string; // e.g. /i
  active: boolean;
}

/** Prevent one domain from displaying another owner's invitation. */
export function validateDomainMapping(mapping: DomainMapping): { valid: boolean; error?: string } {
  if (!mapping.domain || !/^[a-z0-9.-]+$/.test(mapping.domain)) return { valid: false, error: 'Invalid domain' };
  if (mapping.ownerId !== mapping.invitationOwnerId) return { valid: false, error: 'Domain owner does not match invitation owner' };
  if (!mapping.routePrefix.startsWith('/')) return { valid: false, error: 'Invalid route prefix' };
  return { valid: true };
}

export function resolveDomainMapping(domain: string, mappings: DomainMapping[]): DomainMapping | null {
  const active = mappings.filter((m) => m.active && m.domain === domain.toLowerCase());
  if (active.length > 1) return null; // ambiguous mapping -> fail closed
  return active[0] || null;
}

// ---------- Link Health ----------

export type LinkHealthIssue = 'not_found' | 'not_published' | 'expired' | 'restricted' | 'invalid_mapping' | 'bad_redirect';

export interface LinkHealthResult {
  healthy: boolean;
  issues: LinkHealthIssue[];
  destination: string | null;
}

export function checkLinkHealth(input: {
  slug: string;
  invitationExists: boolean;
  published: boolean;
  expired?: boolean;
  visibility: 'public' | 'unlisted' | 'individual_link' | 'restricted';
  hasValidMapping?: boolean;
  redirects?: RedirectRecord[];
}): LinkHealthResult {
  const issues: LinkHealthIssue[] = [];
  if (!input.invitationExists) issues.push('not_found');
  if (!input.published) issues.push('not_published');
  if (input.expired) issues.push('expired');
  if (input.visibility === 'restricted') issues.push('restricted');
  if (input.hasValidMapping === false) issues.push('invalid_mapping');

  let destination: string | null = input.slug;
  if (input.redirects) {
    const redir = resolveRedirect(input.slug, input.redirects);
    if (redir) destination = redir;
  }

  return { healthy: issues.length === 0, issues, destination };
}

/** Visitor-facing message. Never expose database errors. */
export function getLinkErrorMessage(issue: LinkHealthIssue, language: string): string {
  const messages: Record<LinkHealthIssue, Record<string, string>> = {
    not_found: { uz: 'Taklifnoma topilmadi.', en: 'Invitation not found.', ru: 'Приглашение не найдено.' },
    not_published: { uz: 'Taklifnoma hali nashr etilmagan.', en: 'This invitation is not published yet.', ru: 'Приглашение ещё не опубликовано.' },
    expired: { uz: 'Bu havola muddati tugagan.', en: 'This link has expired.', ru: 'Срок действия ссылки истёк.' },
    restricted: { uz: "Bu taklifnoma faqat ruxsat berilgan mehmonlar uchun.", en: 'This invitation is for permitted guests only.', ru: 'Приглашение только для приглашённых гостей.' },
    invalid_mapping: { uz: "Domen sozlamasi noto'g'ri.", en: 'Domain configuration is invalid.', ru: 'Неверная настройка домена.' },
    bad_redirect: { uz: "Havola noto'g'ri.", en: 'The link is invalid.', ru: 'Ссылка недействительна.' },
  };
  return messages[issue][language] || messages[issue].en;
}

// ---------- QR Config ----------

export interface QrConfig {
  invitationId: string;
  url: string;
  size: number;
  errorCorrection: 'L' | 'M' | 'Q' | 'H';
  format: 'png' | 'svg';
  generatedAt: string;
  revoked: boolean;
}

/** QR must be generated from the canonical URL, never a preview URL. */
export function createQrConfig(invitationId: string, canonicalUrl: string): QrConfig {
  if (canonicalUrl.includes('preview=1') || canonicalUrl.includes('localhost') && false) {
    throw new Error('QR must not use a preview URL');
  }
  return {
    invitationId,
    url: canonicalUrl,
    size: 512,
    errorCorrection: 'M',
    format: 'png',
    generatedAt: new Date().toISOString(),
    revoked: false,
  };
}

export function regenerateQrConfig(config: QrConfig, newCanonicalUrl: string): QrConfig {
  return createQrConfig(config.invitationId, newCanonicalUrl);
}

export function validateQrDestination(config: QrConfig, expectedUrl: string): boolean {
  return !config.revoked && config.url === expectedUrl && !config.url.includes('preview=1');
}

// ---------- Link Analytics ----------

export type DeviceCategory = 'mobile' | 'tablet' | 'desktop' | 'other';
export type ReferrerCategory = 'qr' | 'direct' | 'social' | 'messaging' | 'search' | 'other';

export interface LinkVisit {
  id: string;
  invitationId: string;
  slug: string;
  visitedAt: string;
  deviceCategory: DeviceCategory;
  referrerCategory: ReferrerCategory;
  isUnique: boolean; // privacy-conscious daily hash, not a persistent profile
  qrAttributed: boolean;
}

export function categorizeDevice(userAgent: string): DeviceCategory {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return 'tablet';
  if (/iphone|android|mobile/.test(ua)) return 'mobile';
  if (/mozilla|chrome|safari|firefox|edg/.test(ua)) return 'desktop';
  return 'other';
}

export function categorizeReferrer(referrer: string, hasQrParam: boolean): ReferrerCategory {
  if (hasQrParam) return 'qr';
  if (!referrer) return 'direct';
  const r = referrer.toLowerCase();
  if (/t\.me|whatsapp|telegram|wa\.me/.test(r)) return 'messaging';
  if (/instagram|facebook|twitter|x\.com|tiktok|linkedin/.test(r)) return 'social';
  if (/google|bing|yandex/.test(r)) return 'search';
  return 'other';
}

export function summarizeLinkAnalytics(visits: LinkVisit[]) {
  return {
    total: visits.length,
    unique: visits.filter((v) => v.isUnique).length,
    qrOrigin: visits.filter((v) => v.qrAttributed).length,
    byDevice: visits.reduce<Record<string, number>>((acc, v) => { acc[v.deviceCategory] = (acc[v.deviceCategory] || 0) + 1; return acc; }, {}),
    byReferrer: visits.reduce<Record<string, number>>((acc, v) => { acc[v.referrerCategory] = (acc[v.referrerCategory] || 0) + 1; return acc; }, {}),
  };
}

// ---------- SEO & Social Metadata ----------

export interface SeoMetadata {
  canonicalUrl: string;
  ogUrl: string;
  title: string;
  description: string;
  image: string;
  robots: string;
}

export function buildSeoMetadata(input: {
  canonicalUrl: string;
  title: string;
  description: string;
  image: string;
  publicIndexable: boolean;
}): SeoMetadata {
  return {
    canonicalUrl: input.canonicalUrl,
    ogUrl: input.canonicalUrl,
    title: input.title || 'Taklifnoma',
    description: input.description.slice(0, 160),
    image: input.image,
    robots: input.publicIndexable ? 'index, follow' : 'noindex, nofollow',
  };
}

/** Avoid duplicate indexing when the same invitation is reachable on multiple domains. */
export function canonicalHostFor(invitationId: string, domains: CustomDomainRecord[], defaultBase: string): string {
  const active = domains.find((d) => d.invitationId === invitationId && d.state === 'active');
  return active ? `https://${active.domain}` : defaultBase.replace(/\/$/, '');
}

// ---------- Documentation ----------

export function getUrlInfrastructureDocumentation(): string {
  return `
# Custom Domains, Smart URL Management & Invitation Link Infrastructure

## Existing architecture (preserved)

- Public route: /i/:slug
- Personal guest route: /i/:slug/g/:token
- Slug helper: src/lib/id.ts
- QR helpers: src/lib/qr.ts

## Slug rules

- Lowercase a-z, 0-9, hyphens. 2..64 chars.
- Uzbek apostrophes and Cyrillic are normalized.
- Reserved words blocked (admin, api, auth, ...).
- Collisions get a random 4-char suffix.
- Slugs are never the only authorization. RLS checks ownership.

## Redirects

- Old slug -> new slug records. Chain resolution avoids loops.
- Only relative paths. No open redirects.
- Revoked/private invitations are not redirected to public content.

## Custom domains

States: not_configured, verification_pending, verified, dns_misconfigured, ssl_pending, active, failed, removed.
A domain is active only after verification AND SSL. Never auto-activate.

## Link health

Issues: not_found, not_published, expired, restricted, invalid_mapping, bad_redirect.
Visitor messages in uz/en/ru. No DB errors shown.

## QR

Generated from canonical URL. Preview URLs rejected. Regenerate on URL change.

## Analytics

Device and referrer categories. QR attribution only when an explicit QR parameter or path is present. Unique visits use privacy-conscious daily hash.

## SEO

Canonical, OG, title, description, image, robots noindex for private/unlisted.
`;
}
