"use server";

import { listNameError } from "./ui-state";
import type { Decision } from "./swipe-queue";
import { cache } from "react";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "./supabase";
import { createSupabaseServerClient } from "./supabase/server";
import { getOrCreateProfile } from "./profile-sync";
import { hasSupabaseConfigured } from "./env";
import { generateWatchTonightBatchReasoning } from "./gemini";
import {
  discoverMedia,
  getMovieDetail,
  getPopularMovies,
  getTopRatedMovies,
  getTrending,
  mapGenresForMediaType,
} from "./tmdb";

const GENRE_MAP: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10762: "Kids",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
};

function scheduleAnalytics(
  eventType: string,
  userId: string | null,
  mediaId?: number,
  query?: string,
  metadata: Record<string, unknown> = {}
) {
  const task = async () => {
    const { error } = await supabaseAdmin.from("platform_analytics").insert({
      event_type: eventType,
      user_id: userId,
      media_id: mediaId,
      query,
      metadata,
    });
    if (error) {
      console.error("[analytics] Event log failed:", error);
    }
  };

  try {
    after(task);
  } catch {
    void task();
  }
}

const getAuthUserCached = cache(async () => {
  if (!hasSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
});

export async function getServerAuthUser() {
  return await getAuthUserCached();
}

async function safeAuthUserId(): Promise<string | null> {
  const user = await getAuthUserCached();
  return user?.id ?? null;
}

const getProfileCached = cache(async () => {
  const user = await getAuthUserCached();
  if (!user) return null;

  return await getOrCreateProfile(user.id, user.email);
});

export async function getProfile() {
  return await getProfileCached();
}

export async function getWatchlists() {
  const userId = await safeAuthUserId();
  if (!userId) return [];

  const { data, error } = await supabaseAdmin
    .from("watchlists")
    .select("*, watchlist_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[actions] getWatchlists error:", error);
    return null;
  }

  return data || [];
}

export async function createWatchlist(name: string) {
  const userId = await safeAuthUserId();
  if (!userId) throw new Error("Unauthorized");

  const trimmed = name.trim();
  const { data: names, error: nameError } = await supabaseAdmin.from("watchlists").select("name").eq("user_id", userId);
  if (nameError || listNameError(trimmed, names ?? [])) throw new Error("Choose a different list name");

  await getProfileCached();

  const { data, error } = await supabaseAdmin
    .from("watchlists")
    .insert({
      user_id: userId,
      name: trimmed,
      is_default: false,
    })
    .select()
    .single();

  if (error) {
    console.error("[actions] createWatchlist error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/watchlist");
  return data;
}

export async function toggleWatchlistItem(
  watchlistId: string,
  media: {
    mediaId: number;
    mediaType: "movie" | "tv";
    title: string;
    posterPath: string | null;
    releaseDate: string | null;
    voteAverage: number | null;
  },
  desired?: boolean
) {
  const userId = await safeAuthUserId();
  if (!userId) throw new Error("Unauthorized");

  const { data: ownedWatchlist, error: ownerErr } = await supabaseAdmin
    .from("watchlists")
    .select("id")
    .eq("id", watchlistId)
    .eq("user_id", userId)
    .maybeSingle();

  if (ownerErr || !ownedWatchlist) {
    throw new Error("Watchlist not found or unauthorized");
  }

  const { data: existing, error: fetchErr } = await supabaseAdmin
    .from("watchlist_items")
    .select("id")
    .eq("watchlist_id", watchlistId)
    .eq("media_id", media.mediaId)
    .eq("media_type", media.mediaType)
    .maybeSingle();

  if (fetchErr) {
    throw new Error("Cannot check membership");
  }
  if (desired === !!existing) return { success: true, added: desired };

  if (existing) {
    const { error: deleteErr } = await supabaseAdmin
      .from("watchlist_items")
      .delete()
      .eq("id", existing.id);

    if (deleteErr) {
      console.error("[actions] toggleWatchlistItem delete error:", deleteErr);
      throw new Error(deleteErr.message);
    }
  } else {
    const { error: insertErr } = await supabaseAdmin
      .from("watchlist_items")
      .insert({
        watchlist_id: watchlistId,
        media_id: media.mediaId,
        media_type: media.mediaType,
        title: media.title,
        poster_path: media.posterPath,
        release_date: media.releaseDate,
        vote_average: media.voteAverage,
      });

    if (insertErr) {
      console.error("[actions] toggleWatchlistItem insert error:", insertErr);
      throw new Error(insertErr.message);
    }

    scheduleAnalytics("save", userId, media.mediaId, undefined, {
      title: media.title,
      type: media.mediaType,
    });
  }

  revalidatePath("/watchlist");
  revalidatePath(`/movies/${media.mediaId}`);
  revalidatePath(`/series/${media.mediaId}`);
  return { success: true, added: !existing };
}

export async function getWatchlistsContainingItem(
  mediaId: number,
  mediaType: "movie" | "tv"
) {
  const userId = await safeAuthUserId();
  if (!userId) return [];

  const { data, error } = await supabaseAdmin
    .from("watchlists")
    .select("id, name, watchlist_items(media_id, media_type)")
    .eq("watchlist_items.media_id", mediaId)
    .eq("watchlist_items.media_type", mediaType)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error("Cannot load lists");
  }

  return data.map((wl) => ({
    id: wl.id,
    name: wl.name,
    contains: wl.watchlist_items.some(
      (item: { media_id: number; media_type: string }) =>
        item.media_id === mediaId && item.media_type === mediaType
    ),
  }));
}

export async function saveSwipe(
  mediaId: number,
  mediaType: "movie" | "tv",
  title: string,
  posterPath: string | null,
  genreIds: number[],
  direction: "like" | "dislike"
) {
  const owner = await safeAuthUserId();
  if (!owner) throw new Error("Unauthorized");
  return saveSwipeBatch(owner, [{ id: crypto.randomUUID(), mediaId, mediaType, title, posterPath, genreIds, direction }]);
}

export async function saveSwipeBatch(owner: string, decisions: Decision[]) {
  const userId = await safeAuthUserId();
  if (!userId || userId !== owner) throw new Error("Sign in again");
  if (!Array.isArray(decisions) || !decisions.length || decisions.length > 12) throw new Error("Invalid batch");
  await getProfileCached();
  const rows = decisions.map(item => ({
    id: item.id,
    user_id: userId,
    media_id: item.mediaId,
    media_type: item.mediaType,
    title: item.title,
    poster_path: item.posterPath,
    genre_ids: item.genreIds,
    direction: item.direction,
  }));
  const { data: inserted, error: swipeErr } = await supabaseAdmin.from("swipe_history")
    .upsert(rows, { onConflict: "id", ignoreDuplicates: true }).select("id");
  if (swipeErr) throw new Error("Could not save decisions");
  for (const row of rows) {
    if (inserted?.some(item => item.id === row.id)) {
      scheduleAnalytics("swipe", userId, row.media_id, undefined, {
        title: row.title, direction: row.direction, type: row.media_type,
      });
    }
  }

  // Passes cannot change the distribution of liked genres.
  if (!rows.some(row => row.direction === "like")) {
    revalidatePath("/profile");
    return { success: true };
  }

  const { data: likedSwipes, error: fetchLikesErr } = await supabaseAdmin
    .from("swipe_history")
    .select("genre_ids")
    .eq("user_id", userId)
    .eq("direction", "like");

  if (fetchLikesErr) {
    throw new Error("Could not refresh likes");
  }

  const tasteProfile: Record<string, number> = {};
  if (likedSwipes && likedSwipes.length > 0) {
    const genreCounts: Record<string, number> = {};
    let totalGenres = 0;

    likedSwipes.forEach((swipe: { genre_ids?: number[] | null }) => {
      const ids = swipe.genre_ids || [];
      ids.forEach((id: number) => {
        const name = GENRE_MAP[id];
        if (name) {
          genreCounts[name] = (genreCounts[name] || 0) + 1;
          totalGenres++;
        }
      });
    });

    if (totalGenres > 0) {
      Object.entries(genreCounts).forEach(([genre, count]) => {
        tasteProfile[genre] = Math.min(
          100,
          Math.round((count / likedSwipes.length) * 100)
        );
      });
    }
  }

  const { error: profileErr } = await supabaseAdmin
    .from("profiles")
    .update({ taste_profile: tasteProfile })
    .eq("id", userId);

  if (profileErr) throw new Error("Could not update taste profile");

  revalidatePath("/profile");
  revalidatePath("/favorites");
  return { success: true, tasteProfile };
}

export async function getSwipeHistory() {
  const userId = await safeAuthUserId();
  if (!userId) return [];

  const { data, error } = await supabaseAdmin
    .from("swipe_history")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[actions] getSwipeHistory error:", error);
    return [];
  }

  return data || [];
}

export async function updatePreferences(preferences: {
  runtimes: string[];
  languages: string[];
  decades: string[];
}) {
  const userId = await safeAuthUserId();
  if (!userId) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from("profiles")
    .update({ preferences })
    .eq("id", userId);

  if (error) {
    console.error("[actions] updatePreferences error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/profile");
  return { success: true };
}

export async function logPlatformEvent(
  eventType: string,
  mediaId?: number,
  query?: string,
  metadata: Record<string, unknown> = {}
) {
  const userId = await safeAuthUserId().catch(() => null);
  scheduleAnalytics(eventType, userId, mediaId, query, metadata);
}

export async function getWatchTonightRecommendations(answers: {
  mood: string;
  type: string;
  language: string;
  runtime: string;
  group: string;
}) {
  const typeParam = answers.type === "Series" ? "tv" : "movie";
  const tmdbParams: Record<string, string | number | boolean> = {
    sort_by: "popularity.desc",
  };

  if (answers.language === "intl") {
    tmdbParams.without_original_language = "en";
  } else {
    const langCodes: Record<string, string> = {
      English: "en",
      Hindi: "hi",
      Korean: "ko",
      Japanese: "ja",
      Spanish: "es",
    };
    const code = langCodes[answers.language];
    if (code) {
      tmdbParams.with_original_language = code;
    }
  }

  if (typeParam === "movie") {
    if (answers.runtime === "Under 90 Minutes") {
      tmdbParams["with_runtime.lte"] = 90;
    } else if (answers.runtime === "Under 2 Hours") {
      tmdbParams["with_runtime.lte"] = 120;
    }
  }

  const moodGenreMap: Record<string, number[]> = {
    "Mind Blowing": [878, 9648],
    "Feel Good": [35, 10751],
    Emotional: [18, 10749],
    Suspenseful: [9648, 53],
    Dark: [27, 53],
    Intense: [28, 80, 53],
  };

  const rawGenres = moodGenreMap[answers.mood];
  if (rawGenres) {
    const mapped = mapGenresForMediaType(rawGenres, typeParam);
    tmdbParams.with_genres = mapped.join("|");
  }

  try {
    let candidates = await discoverMedia(typeParam, tmdbParams);

    if (candidates.length === 0 && tmdbParams["with_runtime.lte"]) {
      const relaxed = { ...tmdbParams };
      delete relaxed["with_runtime.lte"];
      candidates = await discoverMedia(typeParam, relaxed);
    }

    if (candidates.length === 0) return [];

    const subset = candidates.slice(0, 3);
    const reasoningMap = await generateWatchTonightBatchReasoning(
      subset.map((m) => ({
        id: m.id,
        title: m.title,
        overview: m.overview || "",
      })),
      answers
    );

    const recommendations = subset
      .map((movie) => {
        const evalResult = reasoningMap.get(movie.id) ?? {
          matchScore: 86,
          reasoning: `Recommended for your ${answers.mood.toLowerCase()} mood.`,
        };
        return {
          ...movie,
          matchScore: evalResult.matchScore,
          reasoning: evalResult.reasoning,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    if (recommendations.length > 0) {
      const userId = await safeAuthUserId().catch(() => null);
      scheduleAnalytics("recommend", userId, recommendations[0].id, undefined, {
        title: recommendations[0].title,
        answers,
      });
    }

    return recommendations;
  } catch (err) {
    console.error("[actions] getWatchTonightRecommendations failed:", err);
    return [];
  }
}

export async function getSwipeCandidates(excludeKeys: string[] = []) {
  const userId = await safeAuthUserId();
  if (!userId) return [];

  const [{ data: swiped, error }, trending, popular1, topRated] =
    await Promise.all([
      supabaseAdmin
        .from("swipe_history")
        .select("media_id, media_type")
        .eq("user_id", userId),
      getTrending("week"),
      getPopularMovies(1),
      getTopRatedMovies(1),
    ]);

  if (error) {
    throw new Error("Could not load swipe history");
  }

  const excluded = new Set<string>(excludeKeys);
  (swiped || []).forEach((s: { media_id: number; media_type?: string }) => {
    excluded.add(`${s.media_type || "movie"}:${s.media_id}`);
  });

  const combined = [...trending, ...popular1, ...topRated];
  const candidatesMap = new Map<string, (typeof combined)[number]>();

  combined.forEach((item) => {
    const key = `${item.mediaType}:${item.id}`;
    if (!excluded.has(key) && !candidatesMap.has(key)) {
      candidatesMap.set(key, item);
    }
  });

  return Array.from(candidatesMap.values()).slice(0, 15);
}

export async function deleteWatchlist(watchlistId: string) {
  const userId = await safeAuthUserId();
  if (!userId) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from("watchlists")
    .delete()
    .eq("id", watchlistId)
    .eq("user_id", userId)
    .eq("is_default", false);

  if (error) {
    console.error("[actions] deleteWatchlist error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/watchlist");
  return { success: true };
}

export async function getCollections() {
  const { data, error } = await supabaseAdmin
    .from("collections")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return [
      {
        id: "seed-nolan",
        slug: "christopher-nolan-masterpieces",
        name: "Christopher Nolan Masterpieces",
        description:
          "Vibrant, high-concept cinema that challenges the perception of time, space, and human memory.",
        is_featured: true,
      },
      {
        id: "seed-datenight",
        slug: "cozy-date-night",
        name: "Cozy Date Night",
        description:
          "Charming, heartwarming stories perfect for sharing with someone special on the couch.",
        is_featured: true,
      },
      {
        id: "seed-scifi",
        slug: "mind-bending-scifi",
        name: "Mind-Bending Sci-Fi",
        description:
          "Mind-expanding science fiction that questions reality, consciousness, and the future of human existence.",
        is_featured: true,
      },
    ];
  }

  return data;
}

export async function getCollectionBySlug(slug: string) {
  const { data: collection, error } = await supabaseAdmin
    .from("collections")
    .select("*, collection_items(*)")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !collection) {
    const seedCollections: Record<
      string,
      { name: string; description: string; movieIds: number[] }
    > = {
      "christopher-nolan-masterpieces": {
        name: "Christopher Nolan Masterpieces",
        description:
          "Vibrant, high-concept cinema that challenges the perception of time, space, and human memory.",
        movieIds: [27205, 157336, 155, 1124, 872585],
      },
      "cozy-date-night": {
        name: "Cozy Date Night",
        description:
          "Charming, heartwarming stories perfect for sharing with someone special on the couch.",
        movieIds: [122906, 313369, 38, 194],
      },
      "mind-bending-scifi": {
        name: "Mind-Bending Sci-Fi",
        description:
          "Mind-expanding science fiction that questions reality, consciousness, and the future of human existence.",
        movieIds: [27205, 157336, 329865, 603, 545611],
      },
    };

    const seed = seedCollections[slug];
    if (seed) {
      const details = await Promise.all(
        seed.movieIds.map((id) => getMovieDetail(id))
      );
      const items = details
        .filter((d): d is NonNullable<typeof d> => d !== null)
        .map((m) => ({
          media_id: m.id,
          media_type: "movie" as const,
          title: m.title,
          poster_path: m.posterPath,
          release_date: m.releaseDate,
          vote_average: m.voteAverage,
        }));

      return {
        id: `seed-${slug}`,
        slug,
        name: seed.name,
        description: seed.description,
        collection_items: items,
      };
    }

    return null;
  }

  return collection;
}

export async function changeUserRole(
  userId: string,
  newRole: "user" | "admin"
) {
  const adminProfile = await getProfileCached();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { error } = await supabaseAdmin
    .from("profiles")
    .update({ role: newRole })
    .eq("id", userId);

  if (error) {
    console.error("[actions] changeUserRole error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/users");
  return { success: true };
}

export async function createCollection(
  name: string,
  description: string,
  slug: string
) {
  const adminProfile = await getProfileCached();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { data, error } = await supabaseAdmin
    .from("collections")
    .insert({ name, description, slug })
    .select()
    .single();

  if (error) {
    console.error("[actions] createCollection error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/collections");
  revalidatePath("/collections");
  return data;
}

export async function deleteCollection(id: string) {
  const adminProfile = await getProfileCached();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { error } = await supabaseAdmin.from("collections").delete().eq("id", id);

  if (error) {
    console.error("[actions] deleteCollection error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/collections");
  revalidatePath("/collections");
  return { success: true };
}

export async function addCollectionItem(
  collectionId: string,
  media: {
    mediaId: number;
    mediaType: "movie" | "tv";
    title: string;
    posterPath: string | null;
    releaseDate: string | null;
    voteAverage: number | null;
  }
) {
  const adminProfile = await getProfileCached();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { data: insertedItem, error } = await supabaseAdmin
    .from("collection_items")
    .insert({
      collection_id: collectionId,
      media_id: media.mediaId,
      media_type: media.mediaType,
      title: media.title,
      poster_path: media.posterPath,
      release_date: media.releaseDate,
      vote_average: media.voteAverage,
    })
    .select()
    .single();

  if (error) {
    console.error("[actions] addCollectionItem error:", error);
    throw new Error(error.message);
  }

  const { data } = await supabaseAdmin
    .from("collections")
    .select("slug")
    .eq("id", collectionId)
    .single();

  if (data?.slug) {
    revalidatePath(`/collections/${data.slug}`);
  }
  revalidatePath("/admin/collections");
  return insertedItem;
}

export async function removeCollectionItem(itemId: string, collectionId: string) {
  const adminProfile = await getProfileCached();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { error } = await supabaseAdmin
    .from("collection_items")
    .delete()
    .eq("id", itemId);

  if (error) {
    console.error("[actions] removeCollectionItem error:", error);
    throw new Error(error.message);
  }

  const { data } = await supabaseAdmin
    .from("collections")
    .select("slug")
    .eq("id", collectionId)
    .single();

  if (data?.slug) {
    revalidatePath(`/collections/${data.slug}`);
  }
  revalidatePath("/admin/collections");
  return { success: true };
}

export async function fetchMediaDetailsForAdmin(
  mediaId: number,
  mediaType: "movie" | "tv"
) {
  const adminProfile = await getProfileCached();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { getSeriesDetail } = await import("./tmdb");
  if (mediaType === "movie") {
    return await getMovieDetail(mediaId);
  } else {
    return await getSeriesDetail(mediaId);
  }
}
