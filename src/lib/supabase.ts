import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { publicEnv } from './env';

/**
 * Supabase client, created only when the environment is configured.
 *
 * The key used here is the publishable / anon key: it is safe in the browser
 * because every table is protected by Row Level Security. The service-role key
 * is never referenced by the app; src/lib/env.ts refuses it at startup and
 * blanks it here so a client is never created with it.
 */
const env = publicEnv();
const url = env.supabaseUrl;
const anonKey = env.supabaseAnonKey;

export const isSupabaseConfigured = Boolean(env.supabaseConfigured);

/** Public connection facts for storage requests; the anon key is publishable. */
export function supabaseConfig(): { url: string; anonKey: string } {
  return { url, anonKey };
}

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
