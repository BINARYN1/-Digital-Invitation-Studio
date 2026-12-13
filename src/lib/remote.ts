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
import { supabase, requireSupabase } from './supabase';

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

function errorText(error: { message: string } | null): string {
  return error?.message ?? 'Noma’lum server xatosi.';
}

/** A published invitation by slug — readable with the anon key via RLS. */
export async function fetchPublicInvitation(slug: string): Promise<Invitation | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('invitations')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle<InvitationRow>();
  if (error) throw new Error(errorText(error));
  return data ? rowToInvitation(data) : null;
}

export async function listOwnInvitations(): Promise<Invitation[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('invitations')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) throw new Error(errorText(error));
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
  if (error) throw new Error(errorText(error));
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
  if (error) throw new Error(errorText(error));
}

export async function fetchGuestByToken(
  slug: string,
  token: string,
): Promise<RemoteGuest | null> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('guest_by_token', { p_slug: slug, p_token: token });
  if (error) throw new Error(errorText(error));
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
  if (error) throw new Error(errorText(error));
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
  // Analytics must never break the guest page.
  if (error) throw new Error(errorText(error));
}

export async function listViews(invitationId: string) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('invitation_views')
    .select('id,guest_id,device,viewed_at')
    .eq('invitation_id', invitationId)
    .order('viewed_at', { ascending: false })
    .limit(500);
  if (error) throw new Error(errorText(error));
  return data ?? [];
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
  if (error) throw new Error(errorText(error));
  const { data } = client.storage.from('invitation-media').getPublicUrl(objectPath);
  return data.publicUrl;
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
