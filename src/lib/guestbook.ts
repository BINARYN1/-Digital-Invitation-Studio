/**
 * Smart Digital Guestbook, Event Memories & Guest Contribution Platform
 * for Digital Invitation Studio.
 *
 * Provides:
 * - Guestbook configuration (enable/disable, moderation, visibility, theme).
 * - Guest contributions (message, photo, video) with validation.
 * - Moderation states (pending, approved, rejected, hidden).
 * - Memory gallery grouping and timeline.
 * - Guestbook themes (shared content model).
 * - Visibility enforcement.
 * - QR access tokens for contribution page.
 * - Owner management helpers (filter, search, delete rules).
 * - Memory export planning (approved content only).
 * - Notifications with deduplication.
 * - Privacy/consent notices (uz/en/ru).
 * - Abuse/rate-limit helpers.
 */

// ---------- Guestbook Configuration ----------

export type GuestbookVisibility = 'private' | 'invited_guests' | 'public';
export type GuestbookTheme = 'editorial_memory_book' | 'minimal_photo_journal' | 'elegant_wedding_album' | 'cinematic_memory_wall' | 'botanical_guestbook' | 'classic_handwritten_guestbook';
export type ModerationState = 'pending' | 'approved' | 'rejected' | 'hidden';
export type ContributionType = 'message' | 'photo' | 'video';

export const GUESTBOOK_THEMES: GuestbookTheme[] = [
  'editorial_memory_book',
  'minimal_photo_journal',
  'elegant_wedding_album',
  'cinematic_memory_wall',
  'botanical_guestbook',
  'classic_handwritten_guestbook',
];

export const MODERATION_LABELS: Record<ModerationState, Record<string, string>> = {
  pending: { uz: 'Tekshirilmoqda', en: 'Pending', ru: 'На проверке' },
  approved: { uz: 'Tasdiqlandi', en: 'Approved', ru: 'Одобрено' },
  rejected: { uz: 'Rad etildi', en: 'Rejected', ru: 'Отклонено' },
  hidden: { uz: 'Yashirildi', en: 'Hidden', ru: 'Скрыто' },
};

export const GUESTBOOK_THEME_CONFIG: Record<GuestbookTheme, { label: Record<string, string>; layout: string }> = {
  editorial_memory_book: { label: { uz: 'Tahrir xotiralar kitobi', en: 'Editorial memory book', ru: 'Книга воспоминаний' }, layout: 'editorial' },
  minimal_photo_journal: { label: { uz: 'Minimal foto jurnal', en: 'Minimal photo journal', ru: 'Минимальный фотожурнал' }, layout: 'minimal' },
  elegant_wedding_album: { label: { uz: 'Nafis to\'y albomi', en: 'Elegant wedding album', ru: 'Элегантный свадебный альбом' }, layout: 'album' },
  cinematic_memory_wall: { label: { uz: 'Kinematograf xotira devori', en: 'Cinematic memory wall', ru: 'Кино стена воспоминаний' }, layout: 'wall' },
  botanical_guestbook: { label: { uz: 'Botanik mehmon daftari', en: 'Botanical guestbook', ru: 'Ботаническая книга гостей' }, layout: 'botanical' },
  classic_handwritten_guestbook: { label: { uz: 'Klassik qo\'lyozma daftar', en: 'Classic handwritten guestbook', ru: 'Классическая книга гостей' }, layout: 'classic' },
};

export interface GuestbookConfig {
  invitationId: string;
  enabled: boolean;
  requireApproval: boolean;
  visibility: GuestbookVisibility;
  theme: GuestbookTheme;
  allowPhotos: boolean;
  allowVideos: boolean;
  allowMessages: boolean;
  showContributorNames: boolean;
  showDates: boolean;
  maxPhotosPerGuest: number;
  maxMessageLength: number;
  createdAt: string;
}

export function createGuestbookConfig(invitationId: string): GuestbookConfig {
  return {
    invitationId,
    enabled: false,
    requireApproval: true, // privacy-conscious default
    visibility: 'invited_guests',
    theme: 'editorial_memory_book',
    allowPhotos: true,
    allowVideos: false,
    allowMessages: true,
    showContributorNames: true,
    showDates: true,
    maxPhotosPerGuest: 5,
    maxMessageLength: 1000,
    createdAt: new Date().toISOString(),
  };
}

// ---------- Contributions ----------

export interface ContributionAttachment {
  id: string;
  type: 'photo' | 'video';
  mimeType: string;
  sizeBytes: number;
  storagePath: string;
  url: string; // signed or private path
  thumbnailUrl: string;
}

export interface Contribution {
  id: string;
  guestbookInvitationId: string;
  type: ContributionType;
  contributorName: string;
  contributorToken: string | null; // personal link token, not DB ID
  message: string;
  attachments: ContributionAttachment[];
  moderation: ModerationState;
  submittedAt: string;
  updatedAt: string;
  hiddenAt: string | null;
}

export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];

export function validateContributionInput(input: {
  message: string;
  attachments: { type: string; sizeBytes: number }[];
  config: GuestbookConfig;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const msg = input.message.trim();
  if (!msg && input.attachments.length === 0) errors.push('Message or attachment is required');
  if (msg.length > input.config.maxMessageLength || msg.length > MAX_MESSAGE_LENGTH) errors.push('Message is too long');
  if (input.attachments.length > 0 && !input.config.allowPhotos && !input.config.allowVideos) errors.push('Attachments are not allowed');

  for (const att of input.attachments) {
    if (att.type.startsWith('video/')) {
      if (!input.config.allowVideos) errors.push('Video uploads are not allowed');
      if (!ALLOWED_VIDEO_TYPES.includes(att.type)) errors.push(`Unsupported video type: ${att.type}`);
      if (att.sizeBytes > MAX_VIDEO_SIZE) errors.push('Video is too large (max 50MB)');
    } else {
      if (!input.config.allowPhotos) errors.push('Photo uploads are not allowed');
      if (!ALLOWED_PHOTO_TYPES.includes(att.type)) errors.push(`Unsupported photo type: ${att.type}`);
      if (att.sizeBytes > MAX_PHOTO_SIZE) errors.push('Photo is too large (max 10MB)');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function createContribution(
  invitationId: string,
  input: { type: ContributionType; contributorName: string; message: string; contributorToken?: string },
  config: GuestbookConfig,
): Contribution {
  const now = new Date().toISOString();
  return {
    id: `mem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    guestbookInvitationId: invitationId,
    type: input.type,
    contributorName: input.contributorName.trim(),
    contributorToken: input.contributorToken || null,
    message: input.message.trim().slice(0, config.maxMessageLength),
    attachments: [],
    // Privacy-conscious default: pending unless approval not required
    moderation: config.requireApproval ? 'pending' : 'approved',
    submittedAt: now,
    updatedAt: now,
    hiddenAt: null,
  };
}

// ---------- Moderation ----------

export function isPubliclyVisible(contribution: Contribution): boolean {
  return contribution.moderation === 'approved';
}

export function moderateContribution(
  contribution: Contribution,
  next: ModerationState,
  isOwner: boolean,
): Contribution {
  if (!isOwner) throw new Error('Only the invitation owner can moderate');
  return {
    ...contribution,
    moderation: next,
    updatedAt: new Date().toISOString(),
    hiddenAt: next === 'hidden' ? new Date().toISOString() : null,
  };
}

export function getPublicGuestbook(contributions: Contribution[]): Contribution[] {
  return contributions.filter(isPubliclyVisible);
}

export function getOwnerGuestbook(contributions: Contribution[]): Contribution[] {
  return [...contributions].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
}

// ---------- Gallery Layout & Timeline ----------

export type MemoryGroup = 'before_event' | 'event_day' | 'after_event';

export function groupMemoriesByTimeline(
  contributions: Contribution[],
  eventDate: string | null,
): Record<MemoryGroup, Contribution[]> {
  const groups: Record<MemoryGroup, Contribution[]> = { before_event: [], event_day: [], after_event: [] };
  if (!eventDate) {
    // Never invent timestamps: put everything in event_day when date unknown
    groups.event_day = getPublicGuestbook(contributions);
    return groups;
  }
  const eventDay = new Date(eventDate).toDateString();
  for (const c of getPublicGuestbook(contributions)) {
    const d = new Date(c.submittedAt);
    if (d.toDateString() === eventDay) groups.event_day.push(c);
    else if (d < new Date(eventDate)) groups.before_event.push(c);
    else groups.after_event.push(c);
  }
  return groups;
}

export function getGalleryItemDisplay(contribution: Contribution, config: GuestbookConfig) {
  return {
    id: contribution.id,
    type: contribution.type,
    message: contribution.message,
    contributorName: config.showContributorNames ? contribution.contributorName : '',
    date: config.showDates ? contribution.submittedAt : null,
    attachments: contribution.attachments,
  };
}

export function getGalleryEmptyState(theme: GuestbookTheme, language: string): string {
  const labels: Record<string, string> = {
    uz: 'Hozircha xotiralar yo\'q. Birinchi tilakni qoldiring.',
    en: 'No memories yet. Leave the first wish.',
    ru: 'Воспоминаний пока нет. Оставьте первое пожелание.',
  };
  void theme;
  return labels[language] || labels.en;
}

// ---------- Visibility ----------

export function canViewGuestbook(
  config: GuestbookConfig,
  viewer: { isOwner: boolean; isInvitedGuest: boolean },
): boolean {
  if (!config.enabled) return viewer.isOwner; // owner can always manage
  if (viewer.isOwner) return true;
  if (config.visibility === 'private') return false;
  if (config.visibility === 'invited_guests') return viewer.isInvitedGuest;
  if (config.visibility === 'public') return true;
  return false;
}

export function canContributeToGuestbook(
  config: GuestbookConfig,
  viewer: { isInvitedGuest: boolean },
): boolean {
  return config.enabled && viewer.isInvitedGuest && !['private'].includes(config.visibility);
}

// ---------- QR Access ----------

export interface GuestbookQrAccess {
  invitationId: string;
  token: string;
  url: string;
  createdAt: string;
  revoked: boolean;
}

export function createQrAccess(invitationId: string, baseUrl: string): GuestbookQrAccess {
  const token = generateQrToken();
  return {
    invitationId,
    token,
    url: `${baseUrl.replace(/\/$/, '')}/guestbook/${token}`,
    createdAt: new Date().toISOString(),
    revoked: false,
  };
}

export function revokeQrAccess(access: GuestbookQrAccess): GuestbookQrAccess {
  return { ...access, revoked: true };
}

export function regenerateQrAccess(invitationId: string, baseUrl: string): GuestbookQrAccess {
  return createQrAccess(invitationId, baseUrl);
}

function generateQrToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  const bytes = new Uint8Array(20);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 20; i++) bytes[i] = Math.floor(Math.random() * 256);
  for (let i = 0; i < 20; i++) token += chars[bytes[i] % chars.length];
  return token;
}

export function isValidQrAccess(access: GuestbookQrAccess): boolean {
  return !access.revoked && access.token.length === 20;
}

// ---------- Owner Management ----------

export function filterContributions(
  contributions: Contribution[],
  filter: { moderation?: ModerationState; type?: ContributionType; search?: string },
): Contribution[] {
  return contributions.filter((c) => {
    if (filter.moderation && c.moderation !== filter.moderation) return false;
    if (filter.type && c.type !== filter.type) return false;
    if (filter.search) {
      const q = filter.search.toLowerCase();
      if (!c.message.toLowerCase().includes(q) && !c.contributorName.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

export function canDeleteContribution(contribution: Contribution, isOwner: boolean): boolean {
  // Owner can delete their own invitation contributions. Requires confirmation in UI.
  return isOwner && typeof contribution.id === 'string';
}

export function deletionRequiresConfirmation(): boolean {
  return true;
}

// ---------- Export ----------

export interface ExportPlan {
  contributionIds: string[];
  includesMessages: boolean;
  includesPhotos: boolean;
  includesVideos: boolean;
  excludedPending: number;
  excludedRejected: number;
  excludedHidden: number;
}

export function planMemoryExport(contributions: Contribution[], format: 'photos' | 'media' | 'messages' | 'memory_book' | 'pdf_album'): ExportPlan {
  const approved = contributions.filter((c) => c.moderation === 'approved');
  return {
    contributionIds: approved.map((c) => c.id),
    includesMessages: format === 'messages' || format === 'memory_book' || format === 'pdf_album',
    includesPhotos: format === 'photos' || format === 'media' || format === 'memory_book' || format === 'pdf_album',
    includesVideos: format === 'media',
    excludedPending: contributions.filter((c) => c.moderation === 'pending').length,
    excludedRejected: contributions.filter((c) => c.moderation === 'rejected').length,
    excludedHidden: contributions.filter((c) => c.moderation === 'hidden').length,
  };
}

// ---------- Notifications ----------

export type GuestbookNotificationType = 'new_memory' | 'video_uploaded' | 'needs_approval' | 'milestone';

export interface GuestbookNotification {
  id: string;
  type: GuestbookNotificationType;
  invitationId: string;
  contributionId: string;
  dedupKey: string;
  createdAt: string;
}

export function createGuestbookNotification(
  type: GuestbookNotificationType,
  invitationId: string,
  contributionId: string,
): GuestbookNotification {
  return {
    id: `gbn-${Date.now()}`,
    type,
    invitationId,
    contributionId,
    dedupKey: `${type}:${contributionId}`,
    createdAt: new Date().toISOString(),
  };
}

export function shouldNotify(sentKeys: Set<string>, n: GuestbookNotification): boolean {
  if (sentKeys.has(n.dedupKey)) return false;
  sentKeys.add(n.dedupKey);
  return true;
}

export function checkMilestone(count: number, milestones: number[] = [10, 25, 50, 100]): number | null {
  return milestones.includes(count) ? count : null;
}

// ---------- Privacy & Consent ----------

export const GUESTBOOK_CONSENT_TEXT: Record<string, string> = {
  uz: 'Yuborgan xabaringiz va media fayllaringiz mehmon daftarida ko\'rsatilishi mumkin. Kim ko\'rishi guestbook sozlamalariga bog\'liq. Istasangiz olib tashlashni so\'rashingiz mumkin.',
  en: 'Your message and media may appear in the guestbook. Who can see it depends on the guestbook settings. You can ask for removal at any time.',
  ru: 'Ваше сообщение и медиафайлы могут появиться в книге гостей. Кто их видит, зависит от настроек. Вы можете запросить удаление в любое время.',
};

export function getConsentText(language: string): string {
  return GUESTBOOK_CONSENT_TEXT[language] || GUESTBOOK_CONSENT_TEXT.en;
}

// ---------- Security & Abuse Prevention ----------

export function checkContributionRateLimit(timestamps: string[], limit: number = 5, windowMs: number = 10 * 60 * 1000): boolean {
  const cutoff = Date.now() - windowMs;
  const recent = timestamps.filter((t) => new Date(t).getTime() > cutoff);
  return recent.length < limit;
}

export function sanitizeContributorName(name: string): string {
  return name.replace(/[<>]/g, '').trim().slice(0, 80);
}

export function isAllowedAttachmentMime(mimeType: string, allowVideos: boolean): boolean {
  return ALLOWED_PHOTO_TYPES.includes(mimeType) || (allowVideos && ALLOWED_VIDEO_TYPES.includes(mimeType));
}

export interface AbuseReport {
  id: string;
  contributionId: string;
  reason: string;
  reporterContact: string;
  createdAt: string;
  status: 'received' | 'reviewed';
}

export function createAbuseReport(contributionId: string, reason: string, reporterContact: string = ''): AbuseReport {
  return { id: `abuse-${Date.now()}`, contributionId, reason, reporterContact, createdAt: new Date().toISOString(), status: 'received' };
}

// ---------- Documentation ----------

export function getGuestbookDocumentation(): string {
  return `
# Digital Guestbook, Event Memories & Guest Contribution Platform

## Configuration

enable, requireApproval (default true), visibility, theme, allowPhotos, allowVideos, allowMessages, showNames, showDates, limits.

## Moderation

pending, approved, rejected, hidden. Only approved items show publicly.

## Visibility

private (owner only), invited_guests, public. Enforced on backend via RLS.

## QR Access

Random 20-char token URL: /guestbook/{token}. Revoke and regenerate supported.

## Export

Only approved contributions are exported. Pending/rejected/hidden counts reported.

## Consent

Consent text in uz, en, ru. Removal request supported.
`;
}
