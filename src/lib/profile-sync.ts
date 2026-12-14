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
      return profile as Profile;
    }

    if (error && error.code !== "PGRST116") {
      console.error("[profile-sync] Error fetching profile:", error);
      return null;
    }

    const email =
      typeof emailOrLoader === "function"
        ? await emailOrLoader()
        : emailOrLoader;

    const isAdmin = env.admin.clerkIds.includes(userId);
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
