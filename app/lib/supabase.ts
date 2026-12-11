import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

/**
 * The anon key is public by design: every table is protected by row level
 * security in Postgres, not by this key being secret.
 */
export const supabase = supabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, detectSessionInUrl: true },
    })
  : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Add .env.local and restart.");
  }
  return supabase;
}
