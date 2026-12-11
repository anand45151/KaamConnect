import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';

let supabaseAdmin: SupabaseClient | null = null;

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(env.supabase.url && env.supabase.serviceRoleKey);
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseStorageConfigured()) {
    return null;
  }
  if (!supabaseAdmin) {
    supabaseAdmin = createClient(env.supabase.url, env.supabase.serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return supabaseAdmin;
}
