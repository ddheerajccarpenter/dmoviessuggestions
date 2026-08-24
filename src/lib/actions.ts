"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { supabaseAdmin } from "./supabase";
import { getOrCreateProfile } from "./profile-sync";
import { revalidatePath } from "next/cache";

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
  878: "Sci-Fi", // shortened for visual elegance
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

export async function getProfile() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const email = user?.emailAddresses[0]?.emailAddress;

  return await getOrCreateProfile(userId, email);
}

export async function getWatchlists() {
  const { userId } = await auth();
  if (!userId) return [];

  const { data, error } = await supabaseAdmin
    .from("watchlists")
    .select("*, watchlist_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[actions] getWatchlists error:", error);
    return [];
  }

  return data || [];
}

export async function createWatchlist(name: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { data, error } = await supabaseAdmin
    .from("watchlists")
    .insert({
      user_id: userId,
      name,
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
  }
) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { data: existing, error: fetchErr } = await supabaseAdmin
    .from("watchlist_items")
    .select("id")
    .eq("watchlist_id", watchlistId)
    .eq("media_id", media.mediaId)
    .eq("media_type", media.mediaType)
    .maybeSingle();

  if (fetchErr) {
    console.error("[actions] toggleWatchlistItem check error:", fetchErr);
  }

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

    await logPlatformEvent("save", media.mediaId, undefined, {
      title: media.title,
      type: media.mediaType,
    });
  }

  revalidatePath("/watchlist");
  revalidatePath(`/movies/${media.mediaId}`);
  revalidatePath(`/series/${media.mediaId}`);
  return { success: true, added: !existing };
}

export async function getWatchlistsContainingItem(mediaId: number, mediaType: "movie" | "tv") {
  const { userId } = await auth();
  if (!userId) return [];

  const { data, error } = await supabaseAdmin
    .from("watchlists")
    .select("id, name, watchlist_items(media_id, media_type)")
    .eq("user_id", userId);

  if (error) {
    console.error("[actions] getWatchlistsContainingItem error:", error);
    return [];
  }

  return data.map((wl) => ({
    id: wl.id,
    name: wl.name,
    contains: wl.watchlist_items.some(
      (item: any) => item.media_id === mediaId && item.media_type === mediaType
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
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { error: swipeErr } = await supabaseAdmin.from("swipe_history").insert({
    user_id: userId,
    media_id: mediaId,
    media_type: mediaType,
    title,
    poster_path: posterPath,
    genre_ids: genreIds,
    direction,
  });

  if (swipeErr) {
    console.error("[actions] saveSwipe error:", swipeErr);
    throw new Error(swipeErr.message);
  }

  const { data: likedSwipes, error: fetchLikesErr } = await supabaseAdmin
    .from("swipe_history")
    .select("genre_ids")
    .eq("user_id", userId)
    .eq("direction", "like");

  if (fetchLikesErr) {
    console.error("[actions] Fetch likes error:", fetchLikesErr);
  }

  const tasteProfile: Record<string, number> = {};
  if (likedSwipes && likedSwipes.length > 0) {
    const genreCounts: Record<string, number> = {};
    let totalGenres = 0;

    likedSwipes.forEach((swipe: any) => {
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
        tasteProfile[genre] = Math.round((count / likedSwipes.length) * 100);
      });
    }
  }

  const { error: profileErr } = await supabaseAdmin
    .from("profiles")
    .update({ taste_profile: tasteProfile })
    .eq("id", userId);

  if (profileErr) {
    console.error("[actions] Update taste profile error:", profileErr);
  }

  await logPlatformEvent("swipe", mediaId, undefined, {
    title,
    direction,
    type: mediaType,
  });

  revalidatePath("/profile");
  return { success: true, tasteProfile };
}

export async function getSwipeHistory() {
  const { userId } = await auth();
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
  const { userId } = await auth();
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
  revalidatePath("/preferences");
  return { success: true };
}

export async function logPlatformEvent(
  eventType: string,
  mediaId?: number,
  query?: string,
  metadata: any = {}
) {
  const { userId } = await auth().catch(() => ({ userId: null }));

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
}

export async function getWatchTonightRecommendations(answers: {
  mood: string;
  type: string;
  language: string;
  runtime: string;
  group: string;
}) {
  const { discoverMedia } = await import("./tmdb");
  const { generateWatchTonightReasoning } = await import("./gemini");

  const typeParam = answers.type === "Series" ? "tv" : "movie";
  const tmdbParams: Record<string, any> = {
    sort_by: "popularity.desc",
  };

  if (answers.language === "intl") {
    tmdbParams.without_original_languages = "en";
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

  const genres = moodGenreMap[answers.mood];
  if (genres) {
    tmdbParams.with_genres = genres.join(",");
  }

  try {

    const candidates = await discoverMedia(typeParam, tmdbParams);
    if (candidates.length === 0) return [];

    const subset = candidates.slice(0, 3);
    const recommendations = await Promise.all(
      subset.map(async (movie) => {
        const evalResult = await generateWatchTonightReasoning(
          movie.title,
          movie.overview || "",
          answers
        );
        return {
          ...movie,
          matchScore: evalResult.matchScore,
          reasoning: evalResult.reasoning,
        };
      })
    );

    recommendations.sort((a, b) => b.matchScore - a.matchScore);

    if (recommendations.length > 0) {
      await logPlatformEvent("recommend", recommendations[0].id, undefined, {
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

export async function getSwipeCandidates() {
  const { userId } = await auth();
  if (!userId) return [];

  const { data: swiped, error } = await supabaseAdmin
    .from("swipe_history")
    .select("media_id")
    .eq("user_id", userId);

  if (error) {
    console.error("[actions] getSwipeCandidates swiped query error:", error);
  }

  const swipedIds = new Set((swiped || []).map((s: any) => s.media_id));

  const { getTrending, getPopularMovies } = await import("./tmdb");
  const [trending, popular] = await Promise.all([
    getTrending("week"),
    getPopularMovies(),
  ]);

  const combined = [...trending, ...popular];
  const candidatesMap = new Map<number, any>();

  combined.forEach((item) => {
    if (!swipedIds.has(item.id)) {
      candidatesMap.set(item.id, item);
    }
  });

  return Array.from(candidatesMap.values()).slice(0, 15);
}

export async function deleteWatchlist(watchlistId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from("watchlists")
    .delete()
    .eq("id", watchlistId)
    .eq("user_id", userId);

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
        description: "Vibrant, high-concept cinema that challenges the perception of time, space, and human memory.",
        is_featured: true,
      },
      {
        id: "seed-datenight",
        slug: "cozy-date-night",
        name: "Cozy Date Night",
        description: "Charming, heartwarming stories perfect for sharing with someone special on the couch.",
        is_featured: true,
      },
      {
        id: "seed-scifi",
        slug: "mind-bending-scifi",
        name: "Mind-Bending Sci-Fi",
        description: "Mind-expanding science fiction that questions reality, consciousness, and the future of human existence.",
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
    const seedCollections: Record<string, any> = {
      "christopher-nolan-masterpieces": {
        name: "Christopher Nolan Masterpieces",
        description: "Vibrant, high-concept cinema that challenges the perception of time, space, and human memory.",
        items: [
          { media_id: 27205, media_type: "movie", title: "Inception", poster_path: "/oYu2v012asWR553g07JW6qXzwuC.jpg", release_date: "2010-07-15", vote_average: 8.4 },
          { media_id: 157336, media_type: "movie", title: "Interstellar", poster_path: "/gEU2Qv6Gg27bYv2arwOIvSBdj5n.jpg", release_date: "2014-11-05", vote_average: 8.4 },
          { media_id: 155, media_type: "movie", title: "The Dark Knight", poster_path: "/qJ2tWw3nIMwIBrjHGw2chn6J1Xb.jpg", release_date: "2008-07-16", vote_average: 8.5 },
        ],
      },
      "cozy-date-night": {
        name: "Cozy Date Night",
        description: "Charming, heartwarming stories perfect for sharing with someone special on the couch.",
        items: [
          { media_id: 122906, media_type: "movie", title: "About Time", poster_path: "/l7628009Os1N178iUjH1PP779Sp.jpg", release_date: "2013-09-04", vote_average: 7.9 },
          { media_id: 313369, media_type: "movie", title: "La La Land", poster_path: "/uC6TTUh4NI6ACENan1x5Upqgqwb.jpg", release_date: "2016-11-29", vote_average: 7.9 },
        ],
      },
      "mind-bending-scifi": {
        name: "Mind-Bending Sci-Fi",
        description: "Mind-expanding science fiction that questions reality, consciousness, and the future of human existence.",
        items: [
          { media_id: 27205, media_type: "movie", title: "Inception", poster_path: "/oYu2v012asWR553g07JW6qXzwuC.jpg", release_date: "2010-07-15", vote_average: 8.4 },
          { media_id: 157336, media_type: "movie", title: "Interstellar", poster_path: "/gEU2Qv6Gg27bYv2arwOIvSBdj5n.jpg", release_date: "2014-11-05", vote_average: 8.4 },
          { media_id: 329865, media_type: "movie", title: "Arrival", poster_path: "/x2JSz321151627918237912.jpg", release_date: "2016-11-10", vote_average: 7.6 },
        ],
      },
    };

    const seed = seedCollections[slug];
    if (seed) {
      return {
        id: `seed-${slug}`,
        slug,
        name: seed.name,
        description: seed.description,
        collection_items: seed.items,
      };
    }

    return null;
  }

  return collection;
}

export async function changeUserRole(userId: string, newRole: "user" | "admin") {
  const adminProfile = await getProfile();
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

export async function createCollection(name: string, description: string, slug: string) {
  const adminProfile = await getProfile();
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
  const adminProfile = await getProfile();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { error } = await supabaseAdmin
    .from("collections")
    .delete()
    .eq("id", id);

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
  const adminProfile = await getProfile();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { error } = await supabaseAdmin.from("collection_items").insert({
    collection_id: collectionId,
    media_id: media.mediaId,
    media_type: media.mediaType,
    title: media.title,
    poster_path: media.posterPath,
    release_date: media.releaseDate,
    vote_average: media.voteAverage,
  });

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
  return { success: true };
}

export async function removeCollectionItem(itemId: string, collectionId: string) {
  const adminProfile = await getProfile();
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

export async function fetchMediaDetailsForAdmin(mediaId: number, mediaType: "movie" | "tv") {
  const adminProfile = await getProfile();
  if (!adminProfile || adminProfile.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const { getMovieDetail, getSeriesDetail } = await import("./tmdb");
  if (mediaType === "movie") {
    return await getMovieDetail(mediaId);
  } else {
    return await getSeriesDetail(mediaId);
  }
}
