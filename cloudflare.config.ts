import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersCacheConfig } from "@vinext/cloudflare/cache/config";

const cache = await createWorkersCacheConfig();

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: "moviessuggestions",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-14",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
      TMDB_API_KEY: bindings.secret(),
      TMDB_READ_ACCESS_TOKEN: bindings.secret(),
      NEXT_PUBLIC_SUPABASE_URL: bindings.secret(),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.secret(),
      SUPABASE_SERVICE_ROLE_KEY: bindings.secret(),
      GEMINI_API_KEY: bindings.secret(),
      RESEND_API_KEY: bindings.secret(),
      ADMIN_EMAILS: bindings.text(""),
      ADMIN_USER_IDS: bindings.text(""),
    },
  }),
});
