import "server-only";
import { supabaseAdmin } from "./supabase";
import { env } from "./env";

export interface Profile {
  id: string;
  email: string;
  role: "user" | "admin";
  taste_profile: Record<string, number>;
  preferences: {
    runtimes: string[];
    languages: string[];
    decades: string[];
  };
  created_at: string;
}

function isConfiguredAdmin(userId: string, email?: string): boolean {
  if (env.admin.userIds.includes(userId)) return true;
  if (email && env.admin.emails.includes(email.trim().toLowerCase())) {
    return true;
  }
  return false;
}

export async function getOrCreateProfile(
  userId: string,
  emailOrLoader?: string | (() => Promise<string | undefined>)
): Promise<Profile | null> {
  try {
    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (profile) {
      const existing = profile as Profile;
      const shouldBeAdmin = isConfiguredAdmin(userId, existing.email);
      if (shouldBeAdmin && existing.role !== "admin") {
        const { data: promoted } = await supabaseAdmin
          .from("profiles")
          .update({ role: "admin" })
          .eq("id", userId)
          .select("*")
          .single();
        if (promoted) return promoted as Profile;
      }
      return existing;
    }

    if (error && error.code !== "PGRST116") {
      console.error("[profile-sync] Error fetching profile:", error);
      return null;
    }

    const email =
      typeof emailOrLoader === "function"
        ? await emailOrLoader()
        : emailOrLoader;

    const isAdmin = isConfiguredAdmin(userId, email);
    const newProfile = {
      id: userId,
      email: email || "",
      role: isAdmin ? "admin" : "user",
      taste_profile: {},
      preferences: { runtimes: [], languages: [], decades: [] },
    };

    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("profiles")
      .insert(newProfile)
      .select("*")
      .single();

    if (insertError) {
      console.error("[profile-sync] Error inserting profile:", insertError);
      return null;
    }

    const { error: watchlistError } = await supabaseAdmin
      .from("watchlists")
      .insert({
        user_id: userId,
        name: "My Watchlist",
        is_default: true,
      });

    if (watchlistError) {
      console.error(
        "[profile-sync] Error creating default watchlist:",
        watchlistError
      );
    }

    return inserted as Profile;
  } catch (err) {
    console.error("[profile-sync] Unexpected crash in sync:", err);
    return null;
  }
}
