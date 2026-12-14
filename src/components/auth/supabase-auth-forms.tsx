"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { faFilm, faShieldHalved, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import {
  createSupabaseBrowserClient,
  hasPublicSupabaseConfig,
} from "@/lib/supabase/client";
import { GlassButton } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";

function GoogleGlyph() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function SupabaseGoogleAuthInner({ mode }: { mode: "sign-in" | "sign-up" }) {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const rawRedirect =
    searchParams.get("redirectTo") || searchParams.get("next") || "/";
  const nextPath =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/";
  const errorParam = searchParams.get("error");
  const isConfigured = hasPublicSupabaseConfig();

  const handleGoogleSignIn = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      toast.error("Supabase is not configured in environment variables");
      return;
    }

    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        nextPath
      )}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        toast.error(error.message || "Google sign-in failed");
        setLoading(false);
      }
    } catch (err) {
      console.error("[auth] Google sign-in error:", err);
      toast.error("Could not start Google sign-in");
      setLoading(false);
    }
  };

  if (!isConfigured) {
    return (
      <div className="py-8 text-center space-y-2 w-full">
        <h1 className="text-xl font-bold text-default">
          Supabase Auth Not Configured
        </h1>
        <p className="text-sm text-muted">
          Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env</code> and{" "}
          <code>.dev.vars</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 text-center py-2">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-subtle border border-default">
        <FaIcon icon={faFilm} className="h-5 w-5 text-accent" />
      </div>

      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-default">
          {mode === "sign-in"
            ? "Sign in to DMovies"
            : "Create your DMovies account"}
        </h1>
        <p className="text-sm text-muted">
          Save watchlists, tune your taste profile, and vote with friends.
        </p>
      </div>

      {errorParam && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-500">
          Google sign-in could not be completed. Verify your Google provider &amp;
          redirect URL settings in Supabase and try again.
        </div>
      )}

      <GlassButton
        type="button"
        material="tinted"
        size="lg"
        disabled={loading}
        onClick={handleGoogleSignIn}
        className="w-full justify-center bg-accent text-[color:var(--accent-contrast)]"
        icon={
          loading ? (
            <FaIcon icon={faSpinner} spin className="h-4 w-4" />
          ) : (
            <GoogleGlyph />
          )
        }
        iconPosition="start"
      >
        {loading ? "Redirecting to Google…" : "Continue with Google"}
      </GlassButton>

      <div className="flex items-center justify-center gap-1.5 text-xs text-muted">
        <FaIcon icon={faShieldHalved} className="h-3.5 w-3.5 text-emerald-500" />
        <span>Secured by Supabase Auth &amp; Google OAuth</span>
      </div>

      <p className="text-xs text-muted pt-1">
        {mode === "sign-in" ? (
          <>
            New here?{" "}
            <Link
              href="/sign-up"
              className="font-medium text-accent hover:underline"
            >
              Get started with Google
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-medium text-accent hover:underline"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

export function SupabaseGoogleAuthCard({
  mode = "sign-in",
}: {
  mode?: "sign-in" | "sign-up";
}) {
  return (
    <Suspense
      fallback={
        <div className="h-64 w-full rounded-2xl bg-surface animate-pulse" />
      }
    >
      <SupabaseGoogleAuthInner mode={mode} />
    </Suspense>
  );
}
