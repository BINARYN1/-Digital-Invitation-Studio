import type {
  Guest,
  Invitation,
  InvitationContent,
  InvitationDesign,
  MusicSelection,
  RsvpAnswer,
  ThreeDMode,
} from './types';
import { TEMPLATES } from './templates/catalog';
import { supabase, requireSupabase, supabaseConfig } from './supabase';
import { AppError, isOnline, reportError, supabaseError } from './errors';
import {
  cachePublicInvitation,
  readCachedPublicInvitation,
  removeCachedPublicInvitation,
} from './public-cache';

/**
 * The hosted repository.
 *
 * Local-first stays the default: this module is only called when the project is
 * configured *and* a feature needs the cloud (accounts, a published invitation
 * opened on another device, RSVP and view writes). Nothing here fabricates a
 * result — every call returns what the server actually answered.
 */

interface InvitationRow {
  id: string;
  owner_id: string;
  slug: string;
  template_id: string | null;
  title: string;
  status: 'draft' | 'published';
  content: InvitationContent;
  design: InvitationDesign;
  music: MusicSelection;
  three_d: ThreeDMode;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewRsvp {
  guestId: string | null;
  name: string;
  answer: RsvpAnswer;
  seats: number;
  message: string;
}

export interface RemoteGuest {
  guestId: string;
  name: string;
  seats: number;
  group: string;
}

const KNOWN_TEMPLATE = new Set(TEMPLATES.map((template) => template.id));

function rowToInvitation(row: InvitationRow): Invitation {
  return {
    // The row id is the canonical cloud identity; the local id mirrors it so
    // RSVP and view inserts always target the same invitation.
    id: row.id,
    remoteId: row.id,
    slug: row.slug,
    templateId:
      row.template_id && KNOWN_TEMPLATE.has(row.template_id) ? row.template_id : TEMPLATES[0].id,
    title: row.title,
    status: row.status,
    content: row.content,
    design: row.design,
    music: row.music,
    threeD: row.three_d,
    guests: [],
    rsvps: [],
    views: [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}


/** A published invitation by slug — readable with the anon key via RLS. */
export async function fetchPublicInvitation(slug: string): Promise<Invitation | null> {
  // Offline: only the sanitized public copy saved on this device can be shown.
  if (!isOnline()) {
    return readCachedPublicInvitation(slug);
  }
  const client = requireSupabase();
  try {
    const { data, error } = await client
      .from('invitations')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle<InvitationRow>();
    if (error) throw supabaseError(error, { area: 'supabase', action: 'fetchPublicInvitation' });
    if (!data) {
      void removeCachedPublicInvitation(slug);
      return null;
    }
    const invitation = rowToInvitation(data);
    if (invitation.status === 'published') void cachePublicInvitation(invitation);
    return invitation;
  } catch (error) {
    // A network failure with a cached public copy should still open offline.
    const cached = await readCachedPublicInvitation(slug).catch(() => null);
    if (cached) return cached;
    throw error;
  }
}


export async function listOwnInvitations(): Promise<Invitation[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('invitations')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) throw supabaseError(error, { area: 'supabase', action: 'listOwnInvitations' });
  return ((data ?? []) as InvitationRow[]).map(rowToInvitation);
}

/**
 * Creates or updates the row that belongs to this invitation. The slug is the
 * conflict key, so re-publishing the same invitation never duplicates it.
 */
export async function pushInvitation(
  invitation: Invitation,
  ownerId: string,
): Promise<string> {
  const client = requireSupabase();
  const payload = {
    owner_id: ownerId,
    slug: invitation.slug,
    template_id: invitation.templateId,
    title: invitation.title,
    status: invitation.status,
    content: invitation.content,
    design: invitation.design,
    music: invitation.music,
    three_d: invitation.threeD,
    published_at: invitation.publishedAt,
  };

  const { data, error } = await client
    .from('invitations')
    .upsert(payload, { onConflict: 'slug' })
    .select('id')
    .single<{ id: string }>();
  if (error) throw supabaseError(error, { area: 'supabase', action: 'pushInvitation' });
  return data.id;
}

/** Guests are upserted by their personal token, so links stay stable. */
export async function pushGuests(invitationId: string, guests: Guest[]): Promise<void> {
  if (guests.length === 0) return;
  const client = requireSupabase();
  const rows = guests.map((guest) => ({
    invitation_id: invitationId,
    name: guest.name,
    token: guest.token,
    group_name: guest.group,
    seats: guest.seats,
  }));
  const { error } = await client.from('guests').upsert(rows, { onConflict: 'token' });
  if (error) throw supabaseError(error, { area: 'supabase', action: 'pushGuests' });
}

export async function fetchGuestByToken(
  slug: string,
  token: string,
): Promise<RemoteGuest | null> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('guest_by_token', { p_slug: slug, p_token: token });
  if (error) throw supabaseError(error, { area: 'supabase', action: 'fetchGuestByToken' });
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  return {
    guestId: row.guest_id as string,
    name: row.name as string,
    seats: row.seats as number,
    group: row.group_name as string,
  };
}

export async function insertRsvp(invitationId: string, rsvp: NewRsvp): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('rsvps').insert({
    invitation_id: invitationId,
    guest_id: rsvp.guestId,
    name: rsvp.name,
    answer: rsvp.answer,
    seats: rsvp.seats,
    message: rsvp.message,
  });
  if (!error) return;
  // The database allows one answer per personal guest link. Say so in the
  // guest's language instead of leaking the constraint message.
  if (error.code === '23505') {
    const duplicate = new AppError('conflict', undefined, {
      userMessage:
        'Bu havoladan javob allaqachon yuborilgan. Javobni o‘zgartirish uchun umumiy havoladan foydalaning.',
      technical: error.message ?? 'rsvp duplicate (23505)',
      code: error.code,
      retryable: false,
      original: error,
    });
    throw reportError(duplicate, { area: 'rsvp', action: 'insertRsvp' });
  }
  throw supabaseError(error, { area: 'rsvp', action: 'insertRsvp' });
}

export async function insertView(
  invitationId: string,
  view: {
    device: 'mobile' | 'tablet' | 'desktop';
    guestId: string | null;
    /** Random per-session key: counts unique visits without an IP. */
    viewerKey?: string | null;
  },
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('invitation_views').insert({
    invitation_id: invitationId,
    guest_id: view.guestId,
    device: view.device,
    viewer_key: view.viewerKey ?? null,
  });
  // The caller catches this; analytics must never break the guest page.
  if (error) throw supabaseError(error, { area: 'analytics', action: 'insertView' });
}

export interface OwnGuestRow {
  id: string;
  token: string;
  name: string;
  group_name: string;
  seats: number;
  created_at: string;
}

export interface OwnRsvpRow {
  id: string;
  guest_id: string | null;
  name: string;
  answer: RsvpAnswer;
  seats: number;
  message: string;
  created_at: string;
}

export interface OwnViewRow {
  id: string;
  guest_id: string | null;
  device: 'mobile' | 'tablet' | 'desktop';
  viewed_at: string;
  viewer_key: string | null;
}

export interface OwnRecords {
  guests: OwnGuestRow[];
  rsvps: OwnRsvpRow[];
  views: OwnViewRow[];
  /** True when the 500-row response cap was reached. */
  viewsCapped: boolean;
}

/**
 * Reads the real records of one invitation. RLS limits this to the owner (or an
 * admin), so the same call is safe for a customer session; an anonymous visitor
 * gets no rows. The guest token is never part of this payload.
 */
export async function fetchOwnRecords(invitationId: string): Promise<OwnRecords> {
  const client = requireSupabase();
  const [guests, rsvps, views] = await Promise.all([
    client
      .from('guests')
      .select('id,token,name,group_name,seats,created_at')
      .eq('invitation_id', invitationId)
      .order('created_at', { ascending: true })
      .limit(500),
    client
      .from('rsvps')
      .select('id,guest_id,name,answer,seats,message,created_at')
      .eq('invitation_id', invitationId)
      .order('created_at', { ascending: false })
      .limit(500),
    client
      .from('invitation_views')
      .select('id,guest_id,device,viewed_at,viewer_key')
      .eq('invitation_id', invitationId)
      .order('viewed_at', { ascending: false })
      .limit(500),
  ]);
  const error = guests.error ?? rsvps.error ?? views.error;
  if (error) throw supabaseError(error, { area: 'supabase', action: 'fetchOwnRecords' });
  return {
    guests: (guests.data ?? []) as OwnGuestRow[],
    rsvps: (rsvps.data ?? []) as OwnRsvpRow[],
    views: (views.data ?? []) as OwnViewRow[],
    viewsCapped: (views.data ?? []).length >= 500,
  };
}

/** Removes the hosted row of an invitation (owner-only through RLS). */
export async function removeRemoteInvitation(invitationId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('invitations').delete().eq('id', invitationId);
  if (error) throw supabaseError(error, { area: 'supabase', action: 'removeInvitation' });
}

/** Removes one guest link from the hosted copy (owner-only through RLS). */
export async function removeRemoteGuest(invitationId: string, token: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('guests')
    .delete()
    .eq('invitation_id', invitationId)
    .eq('token', token);
  if (error) throw supabaseError(error, { area: 'supabase', action: 'removeGuest' });
}

/** Uploads an image to the public media bucket and returns its URL. */
export async function uploadMedia(
  userId: string,
  path: string,
  blob: Blob,
): Promise<string> {
  const client = requireSupabase();
  // The name is generated by the app, but it still passes through a whitelist:
  // no slashes, no `..`, no control characters in the storage key.
  const safeName = path
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/\.{2,}/g, '.')
    .slice(-120);
  const objectPath = `${userId}/${safeName}`;
  const { error } = await client.storage
    .from('invitation-media')
    .upload(objectPath, blob, { upsert: true, contentType: blob.type || 'image/jpeg' });
  if (error) throw supabaseError(error, { area: 'media', action: 'uploadMedia' });
  const { data } = client.storage.from('invitation-media').getPublicUrl(objectPath);
  return data.publicUrl;
}

function safeStorageName(path: string): string {
  return path
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/\.{2,}/g, '.')
    .slice(-120);
}

/**
 * Same bucket and path rule as `uploadMedia`, with real byte progress.
 *
 * The browser sends the upload itself with XMLHttpRequest so `xhr.upload`
 * reports transferred bytes. Permission errors (expired session, missing
 * owner policy, bucket limit) are turned into clear messages.
 */
export async function uploadMediaWithProgress(
  userId: string,
  path: string,
  blob: Blob,
  onProgress?: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<string> {
  const client = requireSupabase();
  const { url, anonKey } = supabaseConfig();
  if (!url || !anonKey) {
    throw new AppError('auth', 'Supabase sozlanmagan. .env faylini tekshiring.', {
      technical: 'Missing Supabase URL or anon key',
      retryable: false,
    });
  }
  if (!userId) {
    throw new AppError('auth', 'Bulutga yuklash uchun hisobingizga kiring.', {
      technical: 'Missing upload userId',
      retryable: false,
    });
  }
  const { data: sessionData } = await client.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) {
    throw new AppError('auth', 'Hisob sessiyasi topilmadi. Qayta kiring.', {
      technical: 'Missing upload session token',
      retryable: false,
    });
  }
  const safeName = safeStorageName(path);
  const objectPath = `${userId}/${safeName}`;
  const endpoint = `${url.replace(/\/+$/, '')}/storage/v1/object/invitation-media/${encodeURIComponent(
    userId,
  )}/${encodeURIComponent(safeName)}`;

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('apikey', anonKey);
    xhr.setRequestHeader('x-upsert', 'true');
    xhr.setRequestHeader('Content-Type', blob.type || 'image/webp');
    xhr.timeout = 45000;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress?.(Math.min(1, event.loaded / event.total));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(1);
        const { data } = client.storage.from('invitation-media').getPublicUrl(objectPath);
        resolve(data.publicUrl);
        return;
      }
      let upstream = '';
      try {
        const parsed = JSON.parse(xhr.responseText) as { message?: string; error?: string };
        upstream = parsed.message || parsed.error || '';
      } catch {
        // Non-JSON body: use the status below.
      }
      const technical = `Storage upload HTTP ${xhr.status}${upstream ? `: ${upstream}` : ''}`;
      if (xhr.status === 401 || xhr.status === 403) {
        reject(
          new AppError(
            'permission',
            'Ruxsat yo‘q: bulut xotirasi bu yozuvga ruxsat bermadi. Hisobga qayta kiring yoki storage siyosatini tekshiring.',
            { technical, status: xhr.status, retryable: false },
          ),
        );
      } else if (xhr.status === 413) {
        reject(
          new AppError('validation', 'Fayl bulut xotirasining hajm chegarasidan katta.', {
            technical,
            status: xhr.status,
            retryable: false,
          }),
        );
      } else {
        const retryable = xhr.status === 408 || xhr.status === 429 || xhr.status >= 500;
        reject(
          new AppError(retryable ? 'server' : 'validation', undefined, {
            userMessage: retryable
              ? 'Bulut xotirasiga yuklab bo‘lmadi. Qayta urinib ko‘ring.'
              : upstream || `Bulut xotirasi so‘rovni rad etdi (HTTP ${xhr.status}).`,
            technical,
            status: xhr.status,
            retryable,
          }),
        );
      }
    };
    xhr.onerror = () =>
      reject(
        new AppError('network', 'Bulut xotirasiga ulanib bo‘lmadi. Surat mahalliy saqlandi.', {
          technical: 'XHR upload network error',
          retryable: true,
        }),
      );
    xhr.ontimeout = () =>
      reject(
        new AppError('timeout', 'Yuklash juda uzoq davom etdi. Qayta urinib ko‘ring.', {
          technical: 'XHR upload timed out after 45000 ms',
          retryable: true,
        }),
      );
    xhr.onabort = () => reject(new AppError('cancelled', 'Yuklash bekor qilindi.', { retryable: false }));
    if (signal) {
      if (signal.aborted) {
        reject(new AppError('cancelled', 'Yuklash bekor qilindi.', { retryable: false }));
        return;
      }
      signal.addEventListener('abort', () => xhr.abort(), { once: true });
    }
    xhr.send(blob);
  });
}

/** Deletes a previously uploaded media object by its public URL (owner-only RLS). */
export async function deleteMediaByUrl(url: string): Promise<boolean> {
  const match = /\/storage\/v1\/object\/public\/invitation-media\/([^?#]+)/.exec(url);
  if (!match) return false;
  const objectPath = decodeURIComponent(match[1]);
  const client = requireSupabase();
  const { error } = await client.storage.from('invitation-media').remove([objectPath]);
  if (error) throw supabaseError(error, { area: 'media', action: 'deleteMediaByUrl' });
  return true;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, base64] = dataUrl.split(',');
  const type = /:(.*?);/.exec(meta)?.[1] ?? 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type });
}

export function hasCloud(): boolean {
  return Boolean(supabase);
}
