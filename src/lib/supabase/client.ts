import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;
let cachedKey = "";

function getPublicSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return { url, anonKey };
}

export function hasPublicSupabaseConfig(): boolean {
  const { url, anonKey } = getPublicSupabaseConfig();
  return Boolean(url && anonKey);
}

export function createSupabaseBrowserClient(): SupabaseClient | null {
  const { url, anonKey } = getPublicSupabaseConfig();
  if (!url || !anonKey) return null;

  const nextKey = `${url}|${anonKey}`;
  if (!browserClient || cachedKey !== nextKey) {
    browserClient = createBrowserClient(url, anonKey);
    cachedKey = nextKey;
  }
  return browserClient;
}
