function readEnv(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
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
      return readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    },
    get serviceRoleKey() {
      return readEnv("SUPABASE_SERVICE_ROLE_KEY");
    },
  },
  clerk: {
    get publishableKey() {
      return readEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY");
    },
    get secretKey() {
      return readEnv("CLERK_SECRET_KEY");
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
    get clerkIds() {
      return readEnv("ADMIN_CLERK_IDS")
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

export function hasClerkConfigured(): boolean {
  return Boolean(env.clerk.publishableKey);
}

export function hasGeminiConfigured(): boolean {
  return Boolean(env.gemini.apiKey);
}
