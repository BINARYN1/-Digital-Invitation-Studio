import { supabase, isSupabaseConfigured } from './supabase';
import { checkAiStatus } from './ai';
import { supabaseError } from './errors';

/**
 * Server-side admin data.
 *
 * Nothing in this file invents a number. Every call either returns what the
 * database answered or throws an `AdminError` that the dashboard shows as is.
 * Permissions are enforced inside the database functions (see
 * `supabase/migrations/0002_admin_analytics.sql`); the role read here only
 * decides which screen to show.
 */

export type AdminRange = 7 | 30 | 90;

export type AdminErrorKind =
  | 'unconfigured'
  | 'signed-out'
  | 'unauthorised'
  | 'missing-schema'
  | 'network'
  | 'failed';

export class AdminError extends Error {
  readonly kind: AdminErrorKind;
  constructor(kind: AdminErrorKind, message: string) {
    super(message);
    this.name = 'AdminError';
    this.kind = kind;
  }
}

interface PostgrestLikeError {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
}

/**
 * Maps a PostgREST error to a kind the UI can explain. A missing migration is
 * not the same as an empty table: one is an unknown, the other is a zero.
 */
export function toAdminError(error: PostgrestLikeError | null, fallback?: string): AdminError {
  if (!error) return new AdminError('failed', fallback ?? "Noma'lum xato.");
  const code = error.code ?? '';
  const message = error.message ?? fallback ?? "Noma'lum xato.";
  if (code === '42501' || /not_authorised|permission denied/i.test(message)) {
    return new AdminError('unauthorised', "Bu amal uchun admin ruxsati yo'q.");
  }
  if (code === '42883' || code === 'PGRST202') {
    return new AdminError(
      'missing-schema',
      "Serverda admin funksiyalari topilmadi. 0002 migratsiyasi qo'llanmagan.",
    );
  }
  if (code === '42P01' || code === 'PGRST205') {
    return new AdminError(
      'missing-schema',
      "Serverda jadval topilmadi. 0001 va 0002 migratsiyalari qo'llanmagan.",
    );
  }
  if (code === '23503') {
    return new AdminError('failed', "Shablon ishlatilmoqda. Avval loyihalarni ko'chiring.");
  }
  // Standardise the rest through the shared error layer: one user-friendly
  // message shape, offline detection and sanitized developer logging.
  const mapped = supabaseError(error, { area: 'admin', action: 'request' });
  if (mapped.kind === 'network' || mapped.kind === 'offline') {
    return new AdminError('network', mapped.userMessage);
  }
  if (mapped.kind === 'permission') {
    return new AdminError('unauthorised', mapped.userMessage);
  }
  if (mapped.kind === 'auth') {
    return new AdminError('signed-out', mapped.userMessage);
  }
  return new AdminError('failed', mapped.userMessage);
}

export type AccessState =
  | 'loading'
  | 'unconfigured'
  | 'signed-out'
  | 'admin'
  | 'customer'
  | 'missing-schema'
  | 'failed';

export interface Access {
  state: AccessState;
  email: string | null;
  role: 'admin' | 'customer' | null;
  status: 'active' | 'suspended' | null;
  note: string | null;
}

/** Reads the signed-in profile. The RLS policy allows only the user's own row. */
export async function readAccess(): Promise<Access> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      state: 'unconfigured',
      email: null,
      role: null,
      status: null,
      note: 'VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY sozlanmagan.',
    };
  }
  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) {
    return {
      state: 'signed-out',
      email: null,
      role: null,
      status: null,
      note: 'Admin paneli server hisobini talab qiladi.',
    };
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('role,status')
    .eq('id', user.id)
    .maybeSingle<{ role: 'admin' | 'customer'; status: 'active' | 'suspended' }>();
  if (error) {
    const mapped = toAdminError(error);
    return {
      state: mapped.kind === 'missing-schema' ? 'missing-schema' : 'failed',
      email: user.email ?? null,
      role: null,
      status: null,
      note: mapped.message,
    };
  }
  if (!data) {
    return {
      state: 'customer',
      email: user.email ?? null,
      role: null,
      status: null,
      note: "Profil qatori topilmadi. 0001 migratsiyasidagi trigger ishlamagan bo'lishi mumkin.",
    };
  }
  return {
    state: data.role === 'admin' ? 'admin' : 'customer',
    email: user.email ?? null,
    role: data.role,
    status: data.status ?? 'active',
    note: data.role === 'admin' ? null : "Bu hisob admin emas.",
  };
}

export interface DailyPoint {
  day: string;
  views: number;
  unique_views: number;
  rsvps: number;
}

export interface TemplateUsage {
  template_id: string;
  name: string;
  category_id: string | null;
  archived: boolean;
  featured: boolean;
  invitations: number;
  published: number;
}

export interface AdminTotals {
  users: number;
  admins: number;
  suspended: number;
  invitations: number;
  published: number;
  drafts: number;
  guests: number;
  templates: number;
  templates_archived: number;
  categories: number;
  views: number;
  unique_views: number;
  rsvps: number;
  attending: number;
  new_invitations: number;
  new_published: number;
}

export interface Overview {
  days: number;
  from: string;
  totals: AdminTotals;
  daily: DailyPoint[];
  template_usage: TemplateUsage[];
}

function client() {
  if (!supabase) throw new AdminError('unconfigured', 'Supabase sozlanmagan.');
  return supabase;
}

export async function fetchOverview(range: AdminRange): Promise<Overview> {
  const { data, error } = await client().rpc('admin_overview', { p_days: range });
  if (error) throw toAdminError(error);
  if (!data) throw new AdminError('failed', "Server bo'sh javob qaytardi.");
  return data as Overview;
}

export interface ActivityRow {
  day: string;
  new_users: number;
  new_invitations: number;
  published: number;
  views: number;
  unique_views: number;
  rsvps: number;
}

export async function fetchActivity(range: AdminRange): Promise<ActivityRow[]> {
  const { data, error } = await client().rpc('admin_daily_activity', { p_days: range });
  if (error) throw toAdminError(error);
  return (data ?? []) as ActivityRow[];
}

export interface AdminUserRow {
  user_id: string;
  email: string;
  full_name: string;
  phone: string;
  role: 'admin' | 'customer';
  status: 'active' | 'suspended';
  created_at: string;
  invitations: number;
  published: number;
  views: number;
  last_activity: string | null;
}

export async function fetchUsers(search: string, limit = 50): Promise<AdminUserRow[]> {
  const { data, error } = await client().rpc('admin_users', { p_search: search, p_limit: limit });
  if (error) throw toAdminError(error);
  return (data ?? []) as AdminUserRow[];
}

export interface AdminInvitationRow {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'published';
  template_id: string | null;
  owner_id: string;
  owner_email: string;
  owner_name: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  views: number;
  unique_views: number;
  rsvps: number;
  attending: number;
}

export async function fetchInvitations(search: string, limit = 100): Promise<AdminInvitationRow[]> {
  const { data, error } = await client().rpc('admin_invitations', {
    p_search: search,
    p_limit: limit,
  });
  if (error) throw toAdminError(error);
  return (data ?? []) as AdminInvitationRow[];
}

export interface RsvpRow {
  id: string;
  invitation_id: string;
  invitation_title: string;
  name: string;
  answer: 'yes' | 'no' | 'maybe';
  seats: number;
  message: string;
  created_at: string;
}

export async function fetchRsvpFeed(limit = 50): Promise<RsvpRow[]> {
  const { data, error } = await client().rpc('admin_rsvp_feed', { p_limit: limit });
  if (error) throw toAdminError(error);
  return (data ?? []) as RsvpRow[];
}

export interface InvitationAnalytics {
  days: number;
  from: string;
  totals: {
    views: number;
    unique_views: number;
    all_views: number;
    rsvps: number;
    attending: number;
    declined: number;
    maybe: number;
  };
  daily: DailyPoint[];
  recent_views: { id: string; at: string; device: string }[];
}

export async function fetchInvitationAnalytics(
  id: string,
  range: AdminRange,
): Promise<InvitationAnalytics> {
  const { data, error } = await client().rpc('invitation_analytics', {
    p_id: id,
    p_days: range,
  });
  if (error) throw toAdminError(error);
  return data as InvitationAnalytics;
}

export async function updateTemplate(
  id: string,
  patch: {
    name?: string;
    description?: string;
    categoryId?: string | null;
    featured?: boolean;
    sortOrder?: number;
  },
): Promise<void> {
  const { error } = await client().rpc('admin_update_template', {
    p_id: id,
    p_name: patch.name ?? null,
    p_description: patch.description ?? null,
    p_category_id: patch.categoryId ?? null,
    p_featured: patch.featured ?? null,
    p_sort_order: patch.sortOrder ?? null,
  });
  if (error) throw toAdminError(error);
}

export async function setTemplateArchived(id: string, archived: boolean): Promise<void> {
  const { error } = await client().rpc('admin_archive_template', {
    p_id: id,
    p_archived: archived,
  });
  if (error) throw toAdminError(error);
}

export async function migrateTemplate(from: string, to: string): Promise<number> {
  const { data, error } = await client().rpc('admin_migrate_template', {
    p_from: from,
    p_to: to,
  });
  if (error) throw toAdminError(error);
  return typeof data === 'number' ? data : 0;
}

export async function upsertCategory(input: {
  id: string;
  name: string;
  description?: string;
  sortOrder?: number;
}): Promise<void> {
  const { error } = await client().rpc('admin_upsert_category', {
    p_id: input.id,
    p_name: input.name,
    p_description: input.description ?? '',
    p_sort_order: input.sortOrder ?? 0,
  });
  if (error) throw toAdminError(error);
}

export async function listTemplateRow(table: 'templates' | 'categories') {
  const { data, error } = await client()
    .from(table)
    .select('*')
    .order(table === 'categories' ? 'sort_order' : 'created_at', { ascending: true });
  if (error) throw toAdminError(error);
  return data ?? [];
}

export interface HealthCheck {
  id: string;
  label: string;
  state: 'ok' | 'warn' | 'fail' | 'unknown';
  detail: string;
}

/**
 * Real probes: a signed-in session, a table read, a storage list and the AI
 * proxy variable. Each one reports what actually happened.
 */
export async function probeHealth(): Promise<HealthCheck[]> {
  const checks: HealthCheck[] = [];
  if (!isSupabaseConfigured || !supabase) {
    return [
      {
        id: 'config',
        label: 'Supabase ulanishi',
        state: 'fail',
        detail: 'VITE_SUPABASE_URL yoki VITE_SUPABASE_ANON_KEY yo‘q.',
      },
    ];
  }

  checks.push({
    id: 'config',
    label: 'Supabase ulanishi',
    state: 'ok',
    detail: 'Manzil va anon kalit o‘rnatilgan.',
  });

  const started = performance.now();
  const { data: session, error: authError } = await supabase.auth.getSession();
  checks.push({
    id: 'auth',
    label: 'Auth xizmati',
    state: authError ? 'fail' : 'ok',
    detail: authError
      ? authError.message
      : `${session.session?.user.email ?? 'Mehmon sessiyasi'} · ${Math.round(performance.now() - started)} ms`,
  });

  const { error: tableError } = await supabase
    .from('invitations')
    .select('id', { count: 'exact', head: true });
  checks.push({
    id: 'tables',
    label: 'Jadvallar (0001)',
    state: tableError ? (toAdminError(tableError).kind === 'missing-schema' ? 'fail' : 'warn') : 'ok',
    detail: tableError ? toAdminError(tableError).message : 'invitations jadvali o‘qiladi.',
  });

  const { error: rpcError } = await supabase.rpc('admin_overview', { p_days: 7 });
  const rpcMapped = rpcError ? toAdminError(rpcError) : null;
  checks.push({
    id: 'rpc',
    label: 'Admin funksiyalari (0002)',
    state: rpcError
      ? rpcMapped?.kind === 'unauthorised'
        ? 'warn'
        : 'fail'
      : 'ok',
    detail: rpcError
      ? rpcMapped?.kind === 'unauthorised'
        ? 'Funksiya bor, lekin bu hisob admin emas.'
        : rpcMapped?.message ?? rpcError.message
      : 'admin_overview javob berdi.',
  });

  const { error: storageError } = await supabase.storage
    .from('invitation-media')
    .list('', { limit: 1 });
  checks.push({
    id: 'storage',
    label: 'Surat ombori',
    state: storageError ? 'warn' : 'ok',
    detail: storageError ? storageError.message : 'invitation-media bucket mavjud.',
  });

  const ai = await checkAiStatus();
  checks.push({
    id: 'ai',
    label: 'AI proksi',
    state: ai.available ? 'ok' : 'warn',
    detail: ai.available
      ? `${ai.endpoint} · ${ai.provider ?? 'AI'}${ai.model ? ` · ${ai.model}` : ''} orqali ishlaydi.`
      : (ai.reason ?? 'AI serveri ishlamaydi; matnni qo‘lda yozish mumkin.'),
  });

  return checks;
}
