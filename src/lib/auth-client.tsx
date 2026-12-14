"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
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
    let sessionReceived = false;

    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active || sessionReceived) return;
        if (error) {
          setUser(null);
        } else {
          setUser(mapSupabaseUser(data.user));
        }
        setIsLoaded(true);
      })
      .catch(() => {
        if (!active || sessionReceived) return;
        setUser(null);
        setIsLoaded(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      sessionReceived = true;
      setUser(mapSupabaseUser(session?.user ?? null));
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
  const { user, isLoaded } = useContext(AuthContext);
  return {
    isSignedIn: Boolean(user),
    isLoaded,
    user,
  };
}

export function useSafeAuth() {
  const { user, isLoaded } = useContext(AuthContext);
  return {
    isSignedIn: Boolean(user),
    isLoaded,
    userId: user?.id ?? null,
  };
}

export function useAuthActions() {
  const { signOut } = useContext(AuthContext);
  return { signOut };
}
