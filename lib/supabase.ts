import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function normalizeUrl(value: string | undefined) {
  if (!value) return "";
  return value.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
}

const url = normalizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Null kalau env belum diisi, supaya aplikasi tetap bisa dipakai sebagai demo. */
export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null;

export const isSupabaseConfigured = Boolean(url && key);
