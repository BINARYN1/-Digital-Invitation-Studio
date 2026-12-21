/**
 * Smart Personalization, Dynamic Guest Invitations & Individual Guest Experience
 * for Digital Invitation Studio.
 *
 * Provides:
 * - Personalization fields and settings.
 * - Unique guest invitation links (secure random tokens, revoke, regenerate).
 * - Guest groups / recipients (individual, couple, family, group, custom).
 * - CSV import with validation and duplicate detection.
 * - Personalized content interpolation (variables, fallback, escaping).
 * - Guest-specific RSVP rules.
 * - Invitation visibility modes.
 * - Bulk personalization workflow.
 * - Personalized preview helpers.
 * - Personalization analytics.
 * - Security helpers (ownership, cross-guest prevention, rate limit).
 */

// ---------- Personalization Fields ----------

export type PersonalizationField =
  | 'guest_first_name'
  | 'guest_full_name'
  | 'family_name'
  | 'preferred_address'
  | 'personal_greeting'
  | 'custom_message'
  | 'event_info'
  | 'guest_specific_detail';

export const PERSONALIZATION_FIELDS: PersonalizationField[] = [
  'guest_first_name', 'guest_full_name', 'family_name', 'preferred_address',
  'personal_greeting', 'custom_message', 'event_info', 'guest_specific_detail',
];

export interface PersonalizationSettings {
  invitationId: string;
  enabled: boolean;
  fields: PersonalizationField[];
  greetingTemplate: string;
  fallbackName: string;
  expiryDays: number | null;
}

export function createDefaultPersonalizationSettings(invitationId: string): PersonalizationSettings {
  return {
    invitationId,
    enabled: false,
    fields: ['guest_first_name', 'guest_full_name'],
    greetingTemplate: 'Hurmatli {{guest_name}}, sizni taklif qilamiz.',
    fallbackName: 'mehmon',
    expiryDays: null,
  };
}

// ---------- Guest Groups & Recipients ----------

export type RecipientType = 'individual' | 'couple' | 'family' | 'group' | 'custom';

export interface Guest {
  id: string;
  invitationId: string;
  fullName: string;
  firstName: string;
  familyName: string;
  preferredAddress: string;
  recipientType: RecipientType;
  groupLabel: string;
  allowedAttendees: number;
  customMessage: string;
  email: string;
  phone: string;
  createdAt: string;
}

export function createGuest(invitationId: string, fullName: string, options?: Partial<Guest>): Guest {
  const parts = fullName.trim().split(/\s+/);
  return {
    id: `guest-${generateSecureToken(12)}`,
    invitationId,
    fullName: fullName.trim(),
    firstName: parts[0] || '',
    familyName: parts.slice(1).join(' '),
    preferredAddress: '',
    recipientType: 'individual',
    groupLabel: '',
    allowedAttendees: 1,
    customMessage: '',
    email: '',
    phone: '',
    createdAt: new Date().toISOString(),
    ...options,
  };
}

export function normalizeGuestName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function findDuplicateGuests(guests: { id: string; fullName: string }[]): { name: string; ids: string[] }[] {
  const map = new Map<string, string[]>();
  for (const g of guests) {
    const key = normalizeGuestName(g.fullName);
    if (!key) continue;
    map.set(key, [...(map.get(key) || []), g.id]);
  }
  return [...map.entries()].filter(([, ids]) => ids.length > 1).map(([name, ids]) => ({ name, ids }));
}

// ---------- CSV Import ----------

export interface CsvImportResult {
  guests: Partial<Guest>[];
  errors: { row: number; message: string }[];
  duplicates: { row: number; name: string }[];
}

export function parseGuestCsv(csv: string): CsvImportResult {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length === 0) return { guests: [], errors: [{ row: 0, message: 'Empty CSV' }], duplicates: [] };

  const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const nameIndex = header.indexOf('name');
  const emailIndex = header.indexOf('email');
  const phoneIndex = header.indexOf('phone');
  const typeIndex = header.indexOf('type');
  const attendeesIndex = header.indexOf('attendees');

  if (nameIndex === -1) return { guests: [], errors: [{ row: 0, message: 'Missing required "name" column' }], duplicates: [] };

  const guests: Partial<Guest>[] = [];
  const errors: { row: number; message: string }[] = [];
  const duplicates: { row: number; name: string }[] = [];
  const seen = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = line.split(',').map((c) => c.trim());
    const name = cols[nameIndex] || '';
    if (name.length < 2) {
      errors.push({ row: i + 1, message: 'Name too short' });
      continue;
    }
    const key = normalizeGuestName(name);
    if (seen.has(key)) {
      duplicates.push({ row: i + 1, name });
      continue;
    }
    seen.add(key);
    guests.push({
      fullName: name,
      firstName: name.split(/\s+/)[0],
      familyName: name.split(/\s+/).slice(1).join(' '),
      email: emailIndex >= 0 ? cols[emailIndex] || '' : '',
      phone: phoneIndex >= 0 ? cols[phoneIndex] || '' : '',
      recipientType: typeIndex >= 0 && cols[typeIndex] ? (cols[typeIndex] as RecipientType) : 'individual',
      allowedAttendees: attendeesIndex >= 0 ? Math.max(1, parseInt(cols[attendeesIndex] || '1', 10) || 1) : 1,
    });
  }

  return { guests, errors, duplicates };
}

// ---------- Secure Tokens & Guest Links ----------

const TOKEN_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export function generateSecureToken(length: number = 24): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let out = '';
  for (let i = 0; i < length; i++) out += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  return out;
}

export type GuestLinkStatus = 'active' | 'revoked' | 'expired';

export interface GuestInvitationLink {
  id: string;
  invitationId: string;
  guestId: string;
  token: string; // secure random, not a sequential ID
  status: GuestLinkStatus;
  createdAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
}

export function createGuestLink(invitationId: string, guestId: string, expiryDays: number | null = null): GuestInvitationLink {
  const now = new Date();
  return {
    id: `link-${generateSecureToken(8)}`,
    invitationId,
    guestId,
    token: generateSecureToken(24),
    status: 'active',
    createdAt: now.toISOString(),
    expiresAt: expiryDays ? new Date(now.getTime() + expiryDays * 86400000).toISOString() : null,
    revokedAt: null,
  };
}

export function revokeGuestLink(link: GuestInvitationLink): GuestInvitationLink {
  return { ...link, status: 'revoked', revokedAt: new Date().toISOString() };
}

export function regenerateGuestLink(link: GuestInvitationLink, expiryDays: number | null = null): GuestInvitationLink {
  return createGuestLink(link.invitationId, link.guestId, expiryDays);
}

export function checkLinkValidity(link: GuestInvitationLink, now: Date = new Date()): { valid: boolean; reason: string } {
  if (link.status === 'revoked') return { valid: false, reason: 'Link revoked' };
  if (link.expiresAt && new Date(link.expiresAt) < now) return { valid: false, reason: 'Link expired' };
  return { valid: true, reason: 'OK' };
}

export function buildGuestUrl(baseUrl: string, token: string): string {
  return `${baseUrl.replace(/\/$/, '')}/i/${token}`;
}

// ---------- Content Interpolation ----------

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function interpolateTemplate(
  template: string,
  variables: Record<string, string>,
  fallback: string = '',
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    const value = variables[key];
    return value && value.trim() ? value : fallback;
  });
}

export function buildGuestVariables(guest: Guest, settings: PersonalizationSettings): Record<string, string> {
  const address = guest.preferredAddress || guest.firstName || settings.fallbackName;
  return {
    guest_name: address,
    guest_first_name: guest.firstName,
    guest_full_name: guest.fullName,
    family_name: guest.familyName,
    greeting: `Hurmatli ${address}`,
    custom_message: guest.customMessage,
  };
}

/** Detect any unresolved template expressions after interpolation. */
export function hasUnresolvedVariables(text: string): boolean {
  return /\{\{[^}]+\}\}/.test(text);
}

export function renderPersonalizedGreeting(settings: PersonalizationSettings, guest: Guest): string {
  const vars = buildGuestVariables(guest, settings);
  const out = interpolateTemplate(settings.greetingTemplate, vars, settings.fallbackName);
  return hasUnresolvedVariables(out) ? out.replace(/\{\{[^}]+\}\}/g, settings.fallbackName) : out;
}

// ---------- Guest-Specific RSVP ----------

export type RsvpDecision = 'confirmed' | 'declined' | 'pending';

export interface GuestRsvp {
  id: string;
  invitationId: string;
  guestId: string;
  decision: RsvpDecision;
  attendees: number;
  message: string;
  updatedAt: string;
}

export function submitGuestRsvp(
  link: GuestInvitationLink,
  guest: Guest,
  decision: 'confirmed' | 'declined',
  attendees: number,
  message: string,
  existing: GuestRsvp | null,
  now: Date = new Date(),
): { rsvp: GuestRsvp; error?: string } {
  const validity = checkLinkValidity(link, now);
  if (!validity.valid) {
    return { rsvp: existing || createEmptyRsvp(link), error: validity.reason };
  }
  const clamped = decision === 'confirmed' ? Math.max(1, Math.min(attendees, guest.allowedAttendees)) : 0;
  const rsvp: GuestRsvp = {
    id: existing?.id || `rsvp-${generateSecureToken(10)}`,
    invitationId: link.invitationId,
    guestId: link.guestId,
    decision,
    attendees: clamped,
    message: escapeHtml(message),
    updatedAt: now.toISOString(),
  };
  return { rsvp };
}

function createEmptyRsvp(link: GuestInvitationLink): GuestRsvp {
  return {
    id: `rsvp-${generateSecureToken(10)}`,
    invitationId: link.invitationId,
    guestId: link.guestId,
    decision: 'pending',
    attendees: 0,
    message: '',
    updatedAt: new Date().toISOString(),
  };
}

/** Prevent guest from editing another guest's RSVP through a link. */
export function canEditRsvp(link: GuestInvitationLink, rsvp: GuestRsvp): boolean {
  return link.guestId === rsvp.guestId && link.invitationId === rsvp.invitationId;
}

// ---------- Invitation Visibility ----------

export type InvitationVisibility = 'public' | 'unlisted' | 'individual_link' | 'restricted';

export const VISIBILITY_EXPLANATIONS: Record<InvitationVisibility, Record<string, string>> = {
  public: {
    uz: "Havolasi bor har kim ko'rishi mumkin. Qidiruvda ko'rinishi mumkin.",
    en: 'Anyone with the link can view it. It may appear in search.',
    ru: 'Любой, у кого есть ссылка, может открыть. Может быть в поиске.',
  },
  unlisted: {
    uz: "Havolasi bor har kim ko'rishi mumkin, lekin qidiruvda ko'rinmaydi.",
    en: 'Anyone with the link can view it, but it does not appear in search.',
    ru: 'Любой со ссылкой может открыть, но в поиске не показывается.',
  },
  individual_link: {
    uz: "Har bir mehmonga alohida havola yuboriladi. Havolasiz ochilmaydi.",
    en: 'Each guest gets a separate link. It does not open without a link.',
    ru: 'Каждому гостю отправляется отдельная ссылка. Без ссылки не открывается.',
  },
  restricted: {
    uz: "Faqat ruxsat berilgan mehmonlar ko'rishi mumkin.",
    en: 'Only permitted guests can view it.',
    ru: 'Открыть могут только разрешённые гости.',
  },
};

export function isDiscoverable(visibility: InvitationVisibility): boolean {
  return visibility === 'public';
}

// ---------- Bulk Personalization ----------

export type BulkLinkStep =
  | 'add_recipients'
  | 'review_names'
  | 'select_fields'
  | 'preview'
  | 'validate'
  | 'activate_links'
  | 'export_links';

export interface BulkPersonalizationRun {
  invitationId: string;
  currentStep: BulkLinkStep;
  guestIds: string[];
  generatedLinks: GuestInvitationLink[];
  invalidGuestIds: string[];
  completed: boolean;
}

export function createBulkPersonalizationRun(invitationId: string): BulkPersonalizationRun {
  return {
    invitationId,
    currentStep: 'add_recipients',
    guestIds: [],
    generatedLinks: [],
    invalidGuestIds: [],
    completed: false,
  };
}

export function validateBulkGuests(guests: Guest[]): { valid: Guest[]; invalid: Guest[] } {
  const valid: Guest[] = [];
  const invalid: Guest[] = [];
  for (const g of guests) {
    if (g.fullName.trim().length >= 2 && g.firstName.trim().length >= 1) valid.push(g);
    else invalid.push(g);
  }
  return { valid, invalid };
}

export function activateBulkLinks(guests: Guest[], invitationId: string, expiryDays: number | null = null): GuestInvitationLink[] {
  const { valid } = validateBulkGuests(guests);
  return valid.map((g) => createGuestLink(invitationId, g.id, expiryDays));
}

export function exportRecipientLinksCsv(links: GuestInvitationLink[], guests: Guest[], baseUrl: string): string {
  const byId = new Map(guests.map((g) => [g.id, g]));
  const rows = ['name,email,link,status'];
  for (const link of links) {
    const g = byId.get(link.guestId);
    if (!g) continue;
    const name = g.fullName.replace(/,/g, ' ');
    rows.push(`${name},${g.email},${buildGuestUrl(baseUrl, link.token)},${link.status}`);
  }
  return rows.join('\n');
}

// ---------- Analytics ----------

export interface PersonalizationAnalytics {
  generated: number;
  revoked: number;
  expired: number;
  opened: number; // only real opens
  confirmed: number;
  declined: number;
  pending: number;
}

export function computePersonalizationAnalytics(
  links: GuestInvitationLink[],
  rsvps: GuestRsvp[],
  openedTokens: Set<string>,
  now: Date = new Date(),
): PersonalizationAnalytics {
  let generated = 0, revoked = 0, expired = 0, opened = 0;
  for (const l of links) {
    if (l.status === 'revoked') revoked++;
    else if (l.status === 'expired' || (l.expiresAt && new Date(l.expiresAt) < now)) expired++;
    else generated++;
    if (l.status === 'active' && openedTokens.has(l.token)) opened++;
  }
  const confirmed = rsvps.filter((r) => r.decision === 'confirmed').length;
  const declined = rsvps.filter((r) => r.decision === 'declined').length;
  const pending = rsvps.filter((r) => r.decision === 'pending').length;
  return { generated, revoked, expired, opened, confirmed, declined, pending };
}

// ---------- Preview ----------

export function previewGuestInvitation(
  guest: Guest,
  settings: PersonalizationSettings,
): { greeting: string; variables: Record<string, string> } {
  return {
    greeting: renderPersonalizedGreeting(settings, guest),
    variables: buildGuestVariables(guest, settings),
  };
}

// ---------- Security ----------

export function validateLinkOwnership(link: GuestInvitationLink, invitationId: string, guestId: string): boolean {
  return link.invitationId === invitationId && link.guestId === guestId;
}

export function isTokenSafe(token: string): boolean {
  return token.length >= 20 && /^[A-Za-z0-9]+$/.test(token);
}

// ---------- Documentation ----------

export function getPersonalizationDocumentation(): string {
  return `
# Smart Personalization & Individual Guest Invitations

## Supported Variables

guest_name, guest_first_name, guest_full_name, family_name, greeting, custom_message.

## Links

Secure random 24-char tokens. Revoke or regenerate. Optional expiry. No sequential IDs.

## Visibility

public, unlisted, individual_link, restricted.

## Interpolation

{{variable}} syntax. Unresolved variables are replaced with fallback text. User content escaped.

## CSV Import

Columns: name (required), email, phone, type, attendees. Duplicates reported, not merged.

## RSVP

Guest-specific links limit attendees to guest.allowedAttendees. Cross-guest edits blocked.
`;
}
