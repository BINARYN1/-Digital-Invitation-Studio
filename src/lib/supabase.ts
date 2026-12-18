import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase client, created only when the environment is configured.
 *
 * The key used here is the publishable / anon key: it is safe in the browser
 * because every table is protected by Row Level Security. The service-role key
 * is never referenced by the app.
 */
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured = Boolean(url && anonKey);

/** Public connection facts for storage requests; the anon key is publishable. */
export function supabaseConfig(): { url: string; anonKey: string } {
  return { url, anonKey };
}

/**
 * The browser may only ever hold the publishable key. A `service_role` JWT would
 * bypass every RLS policy, so a key that claims that role is refused instead of
 * being used — a loud failure is much safer than a silent privilege leak.
 */
function assertPublishableKey(key: string): void {
  const parts = key.split('.');
  if (parts.length !== 3) return; // newer `sb_publishable_...` keys are opaque
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))) as {
      role?: string;
    };
    if (payload.role === 'service_role') {
      throw new Error(
        'Xavfsizlik: VITE_SUPABASE_ANON_KEY service_role kalitini o‘z ichiga oladi. Uni frontenddan olib tashlang.',
      );
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Xavfsizlik:')) throw error;
    // A malformed key is reported by Supabase itself; nothing to do here.
  }
}

if (anonKey) assertPublishableKey(anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null;

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase sozlanmagan. .env fayliga VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY ni kiriting.',
    );
  }
  return supabase;
}
