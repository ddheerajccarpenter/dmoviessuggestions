export const env = {
  tmdb: {

    apiKey: process.env.TMDB_API_KEY ?? "",

    readAccessToken: process.env.TMDB_READ_ACCESS_TOKEN ?? "",
    baseUrl: process.env.TMDB_BASE_URL ?? "https://api.themoviedb.org/3",
  },
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",

    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  },
  clerk: {
    publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "",

    secretKey: process.env.CLERK_SECRET_KEY ?? "",
  },
  gemini: {

    apiKey: process.env.GEMINI_API_KEY ?? "",
  },
  resend: {

    apiKey: process.env.RESEND_API_KEY ?? "",
  },
  admin: {

    clerkIds: (process.env.ADMIN_CLERK_IDS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  },
};

export const tmdbToken = env.tmdb.readAccessToken || env.tmdb.apiKey;

export const hasTmdb = tmdbToken.length > 0;

export const hasSupabase = Boolean(env.supabase.url && env.supabase.anonKey);

export const hasClerk = Boolean(env.clerk.publishableKey);

export const hasGemini = Boolean(env.gemini.apiKey);
