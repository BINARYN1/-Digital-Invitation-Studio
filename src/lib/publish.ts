import type { Invitation, InvitationSnapshot, InvitationVersion } from './types';
import { isValidInvitationSlug, safePublicInvitationUrl } from './qr';
import { resolveTemplatePhoto } from './invitation';
import { formatLongDate } from './format';
import type { Language } from './i18n';
import { absoluteUrl, shareImage, SITE_NAME } from './site';

/**
 * Publish system helpers.
 *
 * Local-first and hosted publishing share one rule: a public page reads the
 * last published snapshot, never the editor draft. Unpublished edits stay
 * private until the host presses "Publish" again and a new version is made.
 */

const CYRILLIC: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i',
  й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
  у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '',
  э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h',
};

export function transliterate(input: string): string {
  return input
    .split('')
    .map((char) => CYRILLIC[char] ?? char)
    .join('');
}

/** Turns any typed label into the only shape an invitation URL accepts. */
export function normalizeSlugInput(input: string): string {
  return transliterate(input.trim().toLowerCase())
    .replace(/[‘’'`ʻʼ]/g, '')
    .replace(/o‘/g, 'o')
    .replace(/g‘/g, 'g')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 78)
    .replace(/-+$/g, '');
}

function fingerprint(parts: {
  title: string;
  slug: string;
  templateId: string;
  content: unknown;
  design: unknown;
  music: unknown;
  threeD: string;
}): string {
  return JSON.stringify([
    parts.title,
    parts.slug,
    parts.templateId,
    parts.content,
    parts.design,
    parts.music,
    parts.threeD,
  ]);
}

function currentFingerprint(invitation: Invitation, slug = invitation.slug): string {
  return fingerprint({
    title: invitation.title,
    slug,
    templateId: invitation.templateId,
    content: invitation.content,
    design: invitation.design,
    music: invitation.music,
    threeD: invitation.threeD,
  });
}

function snapshotFingerprint(snapshot: InvitationSnapshot): string {
  return fingerprint({
    title: snapshot.title,
    slug: snapshot.slug,
    templateId: snapshot.templateId ?? '',
    content: snapshot.content,
    design: snapshot.design,
    music: snapshot.music,
    threeD: snapshot.threeD,
  });
}

/** True when a published invitation has edits that guests cannot see yet. */
export function hasUnpublishedChanges(invitation: Invitation): boolean {
  if (invitation.status !== 'published' || !invitation.publishedSnapshot) return false;
  return currentFingerprint(invitation) !== snapshotFingerprint(invitation.publishedSnapshot);
}

/** The live copy guests read: the last published snapshot, never the draft. */
export function publicViewOf(invitation: Invitation): Invitation {
  const snapshot = invitation.publishedSnapshot;
  if (invitation.status !== 'published' || !snapshot) return invitation;
  return {
    ...invitation,
    title: snapshot.title,
    slug: snapshot.slug,
    templateId: snapshot.templateId ?? invitation.templateId,
    content: snapshot.content,
    design: snapshot.design,
    music: snapshot.music,
    threeD: snapshot.threeD,
  };
}

/** The slug that is actually live; draft slug edits do not affect it. */
export function publishedSlugOf(invitation: Invitation): string {
  if (invitation.status !== 'published') return invitation.slug;
  return invitation.publishedSnapshot?.slug ?? invitation.slug;
}

export function createSnapshot(
  invitation: Invitation,
  slug: string,
  version: number,
  publishedAt: string,
): InvitationSnapshot {
  return {
    title: invitation.title,
    slug,
    templateId: invitation.templateId,
    content: invitation.content,
    design: invitation.design,
    music: invitation.music,
    threeD: invitation.threeD,
    version,
    publishedAt,
  };
}

/** Next version number: 1 for the first publish, +1 for changed content/slug. */
export function nextPublishVersion(invitation: Invitation, slug: string): number {
  const base = invitation.publishedSnapshot?.version ?? invitation.revision ?? 0;
  if (!invitation.publishedSnapshot) return Math.max(1, base + 1);
  const changed =
    currentFingerprint(invitation, slug) !== snapshotFingerprint(invitation.publishedSnapshot);
  return changed ? base + 1 : Math.max(1, base);
}

export function appendVersion(
  invitation: Invitation,
  version: InvitationVersion,
): InvitationVersion[] {
  const list = [...(invitation.versions ?? []), version];
  return list.slice(-20);
}

export type SlugAvailability = 'invalid' | 'taken' | 'available';

/** Local uniqueness: another project's draft or live slug cannot be reused. */
export function checkSlugLocal(
  slug: string,
  invitationId: string,
  invitations: Invitation[],
): SlugAvailability {
  if (!isValidInvitationSlug(slug)) return 'invalid';
  const taken = invitations.some(
    (item) =>
      item.id !== invitationId &&
      (item.slug === slug || item.publishedSnapshot?.slug === slug),
  );
  return taken ? 'taken' : 'available';
}

/** Finds the local invitation a public URL refers to. */
export function findLocalPublicInvitation(
  invitations: Invitation[],
  slug: string,
  preview: boolean,
): Invitation | undefined {
  if (preview) {
    return invitations.find(
      (item) =>
        item.id === slug || item.slug === slug || item.publishedSnapshot?.slug === slug,
    );
  }
  return invitations.find(
    (item) => item.status === 'published' && publishedSlugOf(item) === slug,
  );
}

/**
 * A never-published invitation that was already marked published by an older
 * build receives a snapshot from its current fields, so its live page does not
 * change until the host edits it.
 */
export function withSnapshotMigration(invitation: Invitation): Invitation {
  if (invitation.status !== 'published' || invitation.publishedSnapshot) return invitation;
  const version = Math.max(1, invitation.revision ?? 1);
  const publishedAt = invitation.publishedAt ?? invitation.updatedAt ?? new Date().toISOString();
  const snapshot = createSnapshot(invitation, invitation.slug, version, publishedAt);
  return {
    ...invitation,
    revision: version,
    publishedSnapshot: snapshot,
    versions: appendVersion(invitation, {
      version,
      publishedAt,
      title: invitation.title,
      slug: invitation.slug,
    }),
  };
}

export interface OgMeta {
  title: string;
  description: string;
  url: string;
  canonical: string;
  image: string;
  type: 'article' | 'website';
  locale: string;
  ogLocale: string;
  jsonLd: Record<string, unknown>;
}

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function clamp(value: string, max: number): string {
  const text = clean(value);
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** SEO + Open Graph metadata for the public page and the publish preview. */
export function buildOgMeta(
  invitation: Invitation,
  slug: string,
  language: Language,
): OgMeta {
  const names = `${invitation.content.firstName}${
    invitation.content.secondName ? ` va ${invitation.content.secondName}` : ''
  }`.trim();
  const title = clamp(
    names
      ? `${names} — ${invitation.content.eventTitle || invitation.title}`
      : invitation.content.eventTitle || invitation.title || 'Taklifnoma',
    80,
  );
  const readableDate = invitation.content.dateISO
    ? formatLongDate(invitation.content.dateISO, language)
    : '';
  const description = clamp(
    [invitation.content.eventTitle, readableDate, invitation.content.venue, invitation.content.message]
      .filter(Boolean)
      .join(' · ') || invitation.title,
    180,
  );
  const canonical = safePublicInvitationUrl(slug) ?? absoluteUrl('/');
  const image =
    shareImage(resolveTemplatePhoto(invitation, 'cover')) ??
    absoluteUrl('/images/og-default.jpg');
  const ogLocale = language === 'ru' ? 'ru_RU' : language === 'en' ? 'en_US' : 'uz_UZ';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: title,
    startDate: invitation.content.dateISO || undefined,
    description,
    url: canonical,
    image,
    eventStatus: 'https://schema.org/EventScheduled',
    organizer: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
    location: invitation.content.venue
      ? {
          '@type': 'Place',
          name: invitation.content.venue,
          address: invitation.content.address || undefined,
        }
      : undefined,
  };
  return {
    title,
    description,
    url: canonical,
    canonical,
    image,
    type: 'article',
    locale: language,
    ogLocale,
    jsonLd,
  };
}

/**
 * Checks that the Open Graph image really loads in the browser. A data URL
 * cannot be read by a social crawler, so it counts as missing.
 */
export function verifyOgImage(url: string, timeoutMs = 5000): Promise<boolean> {
  if (!/^https?:\/\//i.test(url)) return Promise.resolve(false);
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(false);
      return;
    }
    const image = new Image();
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      image.onload = null;
      image.onerror = null;
      resolve(ok);
    };
    image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0);
    image.onerror = () => finish(false);
    window.setTimeout(() => finish(false), timeoutMs);
    image.src = url;
  });
}
