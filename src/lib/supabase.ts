import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

let cachedAdminKey = "";
let cachedAdminClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  const url = env.supabase.url || "https://placeholder-url.supabase.co";
  const key = env.supabase.serviceRoleKey || "placeholder-key";
  const cacheKey = `${url}|${key}`;

  if (!cachedAdminClient || cachedAdminKey !== cacheKey) {
    if (!env.supabase.url || !env.supabase.serviceRoleKey) {
      console.warn(
        "[supabase] Credentials missing. Supabase admin calls will fail until configured."
      );
    }
    cachedAdminClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedAdminKey = cacheKey;
  }

  return cachedAdminClient;
}

export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const client = getSupabaseAdmin();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
