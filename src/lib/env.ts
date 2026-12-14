import { readRuntimeEnv } from "./cf-env";

function readEnv(key: string, fallback = ""): string {
  return readRuntimeEnv(key, fallback);
}

export const env = {
  tmdb: {
    get apiKey() {
      return readEnv("TMDB_API_KEY");
    },
    get readAccessToken() {
      return readEnv("TMDB_READ_ACCESS_TOKEN");
    },
    get baseUrl() {
      return readEnv("TMDB_BASE_URL", "https://api.themoviedb.org/3");
    },
  },
  supabase: {
    get url() {
      return readEnv("NEXT_PUBLIC_SUPABASE_URL");
    },
    get anonKey() {
      return (
        readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
        readEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
      );
    },
    get serviceRoleKey() {
      return (
        readEnv("SUPABASE_SERVICE_ROLE_KEY") ||
        readEnv("SUPABASE_SECRET_KEY")
      );
    },
  },
  gemini: {
    get apiKey() {
      return readEnv("GEMINI_API_KEY");
    },
  },
  resend: {
    get apiKey() {
      return readEnv("RESEND_API_KEY");
    },
  },
  admin: {
    get emails() {
      return readEnv("ADMIN_EMAILS")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    },
    get userIds() {
      return readEnv("ADMIN_USER_IDS")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    },
  },
};

export function getTmdbToken(): string {
  return env.tmdb.readAccessToken || env.tmdb.apiKey;
}

export function hasTmdbConfigured(): boolean {
  return getTmdbToken().length > 0;
}

export function hasSupabaseConfigured(): boolean {
  return Boolean(env.supabase.url && env.supabase.anonKey);
}

export function hasSupabaseAdminConfigured(): boolean {
  return Boolean(env.supabase.url && env.supabase.serviceRoleKey);
}

export function hasSupabaseAuthConfigured(): boolean {
  return hasSupabaseConfigured();
}

export function hasGeminiConfigured(): boolean {
  return Boolean(env.gemini.apiKey);
}
