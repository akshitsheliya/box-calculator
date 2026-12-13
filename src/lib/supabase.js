import { createClient } from '@supabase/supabase-js';

const cleanEnv = (val) =>
  val
    ?.trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\/+$/, '');

const supabaseUrl = cleanEnv(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = cleanEnv(import.meta.env.VITE_SUPABASE_ANON_KEY);

const isPlaceholder = (value) =>
  !value ||
  value === 'your_supabase_project_url' ||
  value === 'your_supabase_anon_key' ||
  value.includes('your_supabase_');

export const isSupabaseConfigured =
  !isPlaceholder(supabaseUrl) &&
  !isPlaceholder(supabaseAnonKey) &&
  /^https?:\/\/.+/.test(supabaseUrl);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Verifies whether Supabase is configured and reachable.
 * Never throws; returns { ok: boolean, mode: 'supabase' | 'local', message: string }.
 */
export async function checkSupabaseConnection() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      mode: 'local',
      message:
        'Supabase environment variables are missing or unconfigured. Running in offline LocalStorage mode.',
    };
  }

  try {
    const { error } = await supabase.from('companies').select('id').limit(1);
    if (error) {
      // Table might not exist yet or RLS/network issue -> graceful fallback
      return {
        ok: false,
        mode: 'local',
        message: `Supabase connection issue (${error.message}). Falling back to LocalStorage so your work is saved locally.`,
      };
    }

    return {
      ok: true,
      mode: 'supabase',
      message: 'Connected to Supabase Cloud Database.',
    };
  } catch (err) {
    return {
      ok: false,
      mode: 'local',
      message: `Unable to reach Supabase (${err?.message || 'Network error'}). Falling back to LocalStorage.`,
    };
  }
}
