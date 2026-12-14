"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string | null;
  imageUrl: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoaded: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoaded: true,
  signOut: async () => {},
});

const emptySubscribe = () => () => {};

/**
 * Returns `false` on SSR and during React's hydration pass (even inside late-arriving
 * Suspense boundaries), flipping to `true` once hydration commits. Prevents
 * client auth state settled earlier in root from mismatching streamed SSR HTML.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function mapSupabaseUser(user: User | null): AuthUser | null {
  if (!user) return null;
  const meta = (user.user_metadata || {}) as Record<string, unknown>;
  const fullName =
    typeof meta.full_name === "string"
      ? meta.full_name
      : typeof meta.name === "string"
        ? meta.name
        : null;
  const imageUrl =
    typeof meta.avatar_url === "string"
      ? meta.avatar_url
      : typeof meta.picture === "string"
        ? meta.picture
        : null;

  return {
    id: user.id,
    email: user.email || "",
    fullName,
    imageUrl,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoaded, setIsLoaded] = useState(() => !createSupabaseBrowserClient());

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setIsLoaded(true);
      return;
    }

    let active = true;
    let sessionSettled = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "INITIAL_SESSION" && !session) {
        // Wait for getUser() verification before showing guest UI so a stale local
        // session doesn't briefly flash "Sign In" before resolving.
        return;
      }
      sessionSettled = true;
      setUser(mapSupabaseUser(session?.user ?? null));
      setIsLoaded(true);
    });

    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active || sessionSettled) return;
        setUser(error ? null : mapSupabaseUser(data.user));
        setIsLoaded(true);
      })
      .catch(() => {
        if (!active || sessionSettled) return;
        setUser(null);
        setIsLoaded(true);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoaded, signOut }),
    [user, isLoaded, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useSafeUser() {
  const hydrated = useHydrated();
  const { user, isLoaded } = useContext(AuthContext);
  return {
    isSignedIn: hydrated ? Boolean(user) : false,
    isLoaded: hydrated ? isLoaded : false,
    user: hydrated ? user : null,
  };
}

export function useSafeAuth() {
  const hydrated = useHydrated();
  const { user, isLoaded } = useContext(AuthContext);
  return {
    isSignedIn: hydrated ? Boolean(user) : false,
    isLoaded: hydrated ? isLoaded : false,
    userId: hydrated ? (user?.id ?? null) : null,
  };
}

export function useAuthActions() {
  const { signOut } = useContext(AuthContext);
  return { signOut };
}
