import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

/** Cliente con la clave anon. Sus permisos los limita la RLS de supabase/schema.sql. */
export function supabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  cliente ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return cliente;
}
