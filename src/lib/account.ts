import { isSupabaseConfigured, supabase } from './supabase';
import { authErrorMessage, supabaseError } from './errors';
import type { NotificationPreferences, PlatformSettings, ThemePreference } from './types';

/**
 * Account/profile operations for the signed-in Supabase user.
 *
 * Every read and write is scoped to the authenticated user's own id and every
 * query still goes through RLS (`profiles: read own or admin`,
 * `profiles: update own safe fields`). The UI never accepts a target user id
 * from the browser, so one account cannot change another account's settings.
 */

export interface AccountResult {
  error: string | null;
  message?: string;
  warning?: string;
}

export interface RemoteProfile {
  fullName: string;
  phone: string;
  avatar: string;
  preferences: Partial<AccountPreferences> | null;
}

export interface AccountPreferences {
  theme: ThemePreference;
  language: PlatformSettings['language'];
  notifications: NotificationPreferences;
  studioName: string;
  motion: PlatformSettings['motion'];
  quality: PlatformSettings['quality'];
}

export interface SessionDetails {
  userId: string;
  email: string;
  emailConfirmed: boolean;
  provider: string;
  createdAt: string | null;
  lastSignInAt: string | null;
  expiresAt: number | null;
  device: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  system: string;
}

type PgErrorLike = { message?: string; code?: string; details?: string; hint?: string } | null;

function messageOf(error: PgErrorLike, fallback = 'Server xatosi.'): string {
  if (!error) return fallback;
  const message = error.message ?? fallback;
  if (/Encryption key not found|invalid api key/i.test(message)) return fallback;
  // Account calls are PostgREST/auth requests; the shared mapper gives the
  // same user-friendly text everywhere and logs one sanitized report in dev.
  const mapped = supabaseError(error, { area: 'account', action: 'profile-or-auth-request' });
  const text = mapped.message;
  if (mapped.kind === 'server' && /Failed to fetch|network|fetch failed|Load failed/i.test(message)) {
    return 'Serverga ulanib bo‘lmadi. Internet va Supabase sozlamalarini tekshiring.';
  }
  if (mapped.kind === 'permission') {
    return 'Ruxsat yo‘q: bu amal faqat o‘z profilingizga ruxsat etilgan.';
  }
  return text;
}

function isSchemaGap(error: PgErrorLike): boolean {
  if (!error) return false;
  const text = `${error.message ?? ''} ${error.details ?? ''}`;
  return (
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    error.code === '42501' ||
    /column .* does not exist|could not find the .* column|permission denied/i.test(text)
  );
}

function preferencesFromSettings(settings: PlatformSettings): AccountPreferences {
  return {
    theme: settings.theme,
    language: settings.language,
    notifications: { ...settings.notifications },
    studioName: settings.studioName,
    motion: settings.motion,
    quality: settings.quality,
  };
}

/** Reads the signed-in user's own profile row. Missing 0005 columns are tolerated. */
export async function readRemoteProfile(
  userId: string,
): Promise<{ profile: RemoteProfile | null; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { profile: null, error: 'Supabase sozlanmagan.' };
  }
  if (!userId) return { profile: null, error: 'Hisob topilmadi.' };
  const full = await supabase
    .from('profiles')
    .select('full_name, phone, avatar_url, preferences')
    .eq('id', userId)
    .maybeSingle<{
      full_name: string | null;
      phone: string | null;
      avatar_url: string | null;
      preferences: Partial<AccountPreferences> | null;
    }>();
  if (!full.error) {
    const row = full.data;
    if (!row) return { profile: null, error: 'Serverda profil qatori topilmadi.' };
    return {
      profile: {
        fullName: row.full_name ?? '',
        phone: row.phone ?? '',
        avatar: row.avatar_url ?? '',
        preferences: row.preferences && typeof row.preferences === 'object' ? row.preferences : null,
      },
      error: null,
    };
  }
  if (!isSchemaGap(full.error)) return { profile: null, error: messageOf(full.error) };
  // 0005_account_settings.sql is not applied yet: still read the base columns.
  const base = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', userId)
    .maybeSingle<{ full_name: string | null; phone: string | null }>();
  if (base.error) return { profile: null, error: messageOf(base.error) };
  if (!base.data) return { profile: null, error: 'Serverda profil qatori topilmadi.' };
  return {
    profile: {
      fullName: base.data.full_name ?? '',
      phone: base.data.phone ?? '',
      avatar: '',
      preferences: null,
    },
    error: null,
  };
}

/**
 * Saves the signed-in user's own profile. Always updates by `id = auth.uid()`
 * from the live session; RLS is the second line of defence.
 */
export async function saveRemoteProfile(
  userId: string,
  input: {
    fullName: string;
    phone: string;
    avatar: string;
    settings: PlatformSettings;
  },
): Promise<{ error: string | null; warning: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase sozlanmagan.', warning: null };
  }
  if (!userId) return { error: 'Ruxsat yo‘q: hisob sessiyasi topilmadi.', warning: null };
  const payload = {
    full_name: input.fullName.trim().slice(0, 120),
    phone: input.phone.trim().slice(0, 40),
    avatar_url: input.avatar.trim().slice(0, 500),
    preferences: preferencesFromSettings(input.settings),
  };
  const full = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('id')
    .maybeSingle<{ id: string }>();
  if (!full.error) {
    if (!full.data) {
      return {
        error: null,
        warning: 'Profil saqlandi, lekin serverda profil qatori topilmadi (signup trigger ishlamagan bo‘lishi mumkin).',
      };
    }
    return { error: null, warning: null };
  }
  if (!isSchemaGap(full.error)) return { error: messageOf(full.error), warning: null };
  // Base schema only (0001/0002): full_name + phone are still the user's own fields.
  const base = await supabase
    .from('profiles')
    .update({ full_name: payload.full_name, phone: payload.phone })
    .eq('id', userId)
    .select('id')
    .maybeSingle<{ id: string }>();
  if (base.error) return { error: messageOf(base.error), warning: null };
  return {
    error: null,
    warning:
      'Ism va telefon serverga saqlandi. Avatar va boshqa sozlamalarni bulutda saqlash uchun 0005_account_settings.sql migratsiyasini qo‘llang.',
  };
}

export async function requestEmailChange(newEmail: string): Promise<AccountResult> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase sozlanmagan.' };
  const email = newEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'To‘g‘ri email manzil kiriting.' };
  }
  const { data: sessionData } = await supabase.auth.getSession();
  const current = sessionData.session?.user.email ?? '';
  if (!current) return { error: 'Emailni o‘zgartirish uchun hisobingizga kiring.' };
  if (current.toLowerCase() === email) {
    return { error: 'Yangi email joriy email bilan bir xil.' };
  }
  const { error } = await supabase.auth.updateUser({ email });
  if (error) return { error: authErrorMessage(error, { area: 'auth', action: 'request-email-change' }) };
  return {
    error: null,
    message:
      'Tasdiqlash havolasi yuborildi. Email o‘zgarishi uchun yangi manzildagi havolani bosing (sozlamaga qarab eski manzil ham tasdiq so‘rashi mumkin).',
  };
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<AccountResult> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase sozlanmagan.' };
  if (!currentPassword) return { error: 'Joriy parolni kiriting.' };
  if (newPassword.length < 8) return { error: 'Yangi parol kamida 8 belgidan iborat bo‘lsin.' };
  if (currentPassword === newPassword) {
    return { error: 'Yangi parol joriy paroldan farq qilsin.' };
  }
  const { data: sessionData } = await supabase.auth.getSession();
  const email = sessionData.session?.user.email ?? '';
  if (!email) return { error: 'Parolni o‘zgartirish uchun hisobingizga kiring.' };
  const verify = await supabase.auth.signInWithPassword({ email, password: currentPassword });
  if (verify.error) {
    const raw = verify.error.message ?? '';
    return {
      error: /invalid login credentials/i.test(raw)
        ? 'Joriy parol noto‘g‘ri.'
        : messageOf(verify.error),
    };
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: authErrorMessage(error, { area: 'auth', action: 'change-password' }) };
  return { error: null, message: 'Parol o‘zgartirildi. Keyingi kirishda yangi paroldan foydalaning.' };
}

/** Current session only: Supabase's user API has no endpoint to list other devices. */
export async function readSessionDetails(): Promise<SessionDetails | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  const session = data.session;
  const user = session?.user;
  if (!session || !user) return null;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const mobile = /Mobi|Android|iPhone|iPod/i.test(ua);
  const tablet = /iPad|Tablet/i.test(ua);
  let browser = 'Brauzer';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/OPR\//i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua)) browser = 'Google Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Mozilla Firefox';
  else if (/Safari\//i.test(ua)) browser = 'Safari';
  let system = 'Noma’lum tizim';
  if (/Windows/i.test(ua)) system = 'Windows';
  else if (/Android/i.test(ua)) system = 'Android';
  else if (/iPhone|iPad|iOS/i.test(ua)) system = 'iOS';
  else if (/Mac OS X|Macintosh/i.test(ua)) system = 'macOS';
  else if (/Linux/i.test(ua)) system = 'Linux';
  return {
    userId: user.id,
    email: user.email ?? '',
    emailConfirmed: Boolean(user.email_confirmed_at),
    provider: user.app_metadata?.provider ?? 'email',
    createdAt: user.created_at ?? null,
    lastSignInAt: user.last_sign_in_at ?? null,
    expiresAt: session.expires_at ?? null,
    device: tablet ? 'tablet' : mobile ? 'mobile' : 'desktop',
    browser,
    system,
  };
}

/**
 * Deletes the signed-in account after re-authenticating with the password.
 * Requires `0005_account_settings.sql` (`delete_own_account` RPC), because
 * deleting an auth user needs privileges the browser anon key must never hold.
 */
export async function deleteOwnAccount(password: string): Promise<AccountResult> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase sozlanmagan.' };
  if (!password) return { error: 'Tasdiqlash uchun joriy parolni kiriting.' };
  const { data: sessionData } = await supabase.auth.getSession();
  const email = sessionData.session?.user.email ?? '';
  if (!email) return { error: 'Hisob sessiyasi topilmadi. Qayta kiring.' };
  const verify = await supabase.auth.signInWithPassword({ email, password });
  if (verify.error) {
    const friendly = authErrorMessage(verify.error, { area: 'auth', action: 'delete-account-verify' });
    return { error: /invalid login credentials/i.test(verify.error.message ?? '') ? 'Parol noto‘g‘ri.' : friendly };
  }
  const { error } = await supabase.rpc('delete_own_account');
  if (error) {
    const text = `${error.message ?? ''} ${error.details ?? ''}`;
    if (error.code === 'PGRST202' || error.code === '42883' || /delete_own_account/i.test(text)) {
      return {
        error:
          'Serverda hisobni o‘chirish funksiyasi topilmadi. 0005_account_settings.sql migratsiyasini qo‘llang. Akkaunt o‘chirilmadi.',
      };
    }
    return { error: messageOf(error) };
  }
  await supabase.auth.signOut({ scope: 'local' });
  return { error: null };
}
