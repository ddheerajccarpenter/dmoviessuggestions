import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

if (!env.supabase.url || !env.supabase.anonKey) {
  console.warn("Supabase credentials missing. Supabase integration will be disabled or throw errors.");
}

export const supabase = createClient(
  env.supabase.url || "https://placeholder-url.supabase.co",
  env.supabase.anonKey || "placeholder-key"
);

export const supabaseAdmin = createClient(
  env.supabase.url || "https://placeholder-url.supabase.co",
  env.supabase.serviceRoleKey || "placeholder-key",
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);
