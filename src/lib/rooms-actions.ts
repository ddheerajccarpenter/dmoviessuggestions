"use server";

import { supabaseAdmin } from "./supabase";
import { getProfile } from "./actions";
import { revalidatePath } from "next/cache";
import {
  discoverMedia,
  getPopularMovies,
  getMovieWatchProviders,
  getSeriesWatchProviders,
  getMovieVideos,
  getSeriesVideos,
  mapGenresForMediaType,
} from "./tmdb";
import type { MediaItem } from "@/types/movie";

const MOOD_TO_GENRES: Record<string, number[]> = {
  "Mind Blowing": [878, 9648],
  Emotional: [18, 10749],
  "Feel Good": [35, 10751],
  Dark: [27, 53],
  Suspenseful: [9648, 53],
  Intense: [28, 80, 53],
  "Thought Provoking": [18, 878],
  Funny: [35],
};

const GENRE_NAME_MAP: Record<number, string> = {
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
  10765: "Sci-Fi & Fantasy",
  10768: "War & Politics",
};

async function assertRoomMember(roomId: string, userId: string) {
  const { data: membership } = await supabaseAdmin
    .from("room_members")
    .select("id")
    .eq("room_id", roomId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!membership) {
    throw new Error("Unauthorized: not a member of this room");
  }
}

async function assertRoomHost(roomId: string, userId: string) {
  const { data: room } = await supabaseAdmin
    .from("rooms")
    .select("created_by")
    .eq("id", roomId)
    .maybeSingle();

  if (!room || room.created_by !== userId) {
    throw new Error("Unauthorized: only the room host can perform this action");
  }
}

async function generateRoomCode(): Promise<string> {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let attempts = 0;

  while (attempts < 50) {
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const { data } = await supabaseAdmin
      .from("rooms")
      .select("id")
      .eq("code", code)
      .maybeSingle();

    if (!data) return code;
    attempts++;
  }
  throw new Error("Failed to generate unique room code.");
}

export async function createRoom(name: string, isPrivate = true) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const trimmed = name.trim();
  if (!trimmed) throw new Error("Room name cannot be empty");

  const code = await generateRoomCode();

  const { data: room, error: roomError } = await supabaseAdmin
    .from("rooms")
    .insert({
      name: trimmed,
      code,
      created_by: profile.id,
      is_private: isPrivate,
      status: "waiting",
    })
    .select()
    .single();

  if (roomError) {
    console.error("[rooms] createRoom error:", roomError);
    throw new Error(roomError.message);
  }

  const { error: memberError } = await supabaseAdmin
    .from("room_members")
    .insert({
      room_id: room.id,
      user_id: profile.id,
    });

  if (memberError) {
    console.error("[rooms] createRoom auto-join error:", memberError);
    throw new Error(memberError.message);
  }

  revalidatePath("/rooms");
  return room;
}

export async function joinRoom(code: string) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const cleanCode = code.trim().toUpperCase();

  const { data: room, error: roomError } = await supabaseAdmin
    .from("rooms")
    .select("*")
    .eq("code", cleanCode)
    .maybeSingle();

  if (roomError || !room) {
    throw new Error("Room not found. Check the code and try again.");
  }

  const { data: existingMember } = await supabaseAdmin
    .from("room_members")
    .select("id")
    .eq("room_id", room.id)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!existingMember) {
    const { count } = await supabaseAdmin
      .from("room_members")
      .select("id", { count: "exact", head: true })
      .eq("room_id", room.id);

    if (count && count >= 10) {
      throw new Error("Room is full (max 10 members).");
    }

    const { error: joinError } = await supabaseAdmin
      .from("room_members")
      .insert({ room_id: room.id, user_id: profile.id });

    if (joinError) {
      console.error("[rooms] joinRoom error:", joinError);
      throw new Error(joinError.message);
    }
  }

  revalidatePath(`/rooms/${room.id}`);
  return room;
}

export async function leaveRoom(roomId: string) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from("room_members")
    .delete()
    .eq("room_id", roomId)
    .eq("user_id", profile.id);

  if (error) {
    console.error("[rooms] leaveRoom error:", error);
    throw new Error(error.message);
  }

  revalidatePath("/rooms");
}

export async function updateRoomStatus(
  roomId: string,
  status: "waiting" | "preferences" | "voting" | "finished",
  winner?: {
    mediaId: number;
    mediaType: "movie" | "tv";
    title: string;
    posterPath: string | null;
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  await assertRoomHost(roomId, profile.id);

  const updates: Record<string, unknown> = { status };

  if (winner) {
    updates.winner_media_id = winner.mediaId;
    updates.winner_media_type = winner.mediaType;
    updates.winner_title = winner.title;
    updates.winner_poster_path = winner.posterPath;
  } else if (status === "waiting") {
    updates.winner_media_id = null;
    updates.winner_media_type = null;
    updates.winner_title = null;
    updates.winner_poster_path = null;
  }

  const { error } = await supabaseAdmin
    .from("rooms")
    .update(updates)
    .eq("id", roomId);

  if (error) {
    console.error("[rooms] updateRoomStatus error:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/rooms/${roomId}`);
}

export async function submitPreferences(
  roomId: string,
  preferences: {
    moods: string[];
    genres: number[];
    languages: string[];
    runtime: string;
    movieType: "movie" | "tv" | "both";
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  await assertRoomMember(roomId, profile.id);

  const { error } = await supabaseAdmin.from("room_preferences").upsert(
    {
      room_id: roomId,
      user_id: profile.id,
      moods: preferences.moods,
      genres: preferences.genres,
      languages: preferences.languages,
      runtime: preferences.runtime,
      movie_type: preferences.movieType,
      submitted: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "room_id,user_id" }
  );

  if (error) {
    console.error("[rooms] submitPreferences error:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/rooms/${roomId}`);
}

export async function submitSwipe(
  roomId: string,
  swipe: {
    mediaId: number;
    mediaType: "movie" | "tv";
    title: string;
    posterPath: string | null;
    direction: "like" | "dislike" | "skip";
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  await assertRoomMember(roomId, profile.id);

  const { error } = await supabaseAdmin.from("room_swipes").upsert(
    {
      room_id: roomId,
      user_id: profile.id,
      media_id: swipe.mediaId,
      media_type: swipe.mediaType,
      title: swipe.title,
      poster_path: swipe.posterPath,
      direction: swipe.direction,
    },
    { onConflict: "room_id,user_id,media_id,media_type" }
  );

  if (error) {
    console.error("[rooms] submitSwipe error:", error);
    throw new Error(error.message);
  }
}

export async function submitVote(
  roomId: string,
  mediaId: number,
  vote: "watch" | "maybe" | "skip",
  mediaType: "movie" | "tv" = "movie"
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  await assertRoomMember(roomId, profile.id);

  const { error } = await supabaseAdmin.from("room_votes").upsert(
    {
      room_id: roomId,
      user_id: profile.id,
      media_id: mediaId,
      media_type: mediaType,
      vote,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "room_id,user_id,media_id,media_type" }
  );

  if (error) {
    console.error("[rooms] submitVote error:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/rooms/${roomId}`);
}

export async function getPastRooms() {
  const profile = await getProfile();
  if (!profile) return [];

  const { data: memberRooms } = await supabaseAdmin
    .from("room_members")
    .select("room_id")
    .eq("user_id", profile.id);

  if (!memberRooms || memberRooms.length === 0) return [];

  const roomIds = memberRooms.map((r) => r.room_id);

  const { data, error } = await supabaseAdmin
    .from("rooms")
    .select("*, room_members(user_id)")
    .in("id", roomIds)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[rooms] getPastRooms error:", error);
    return [];
  }

  return data || [];
}

export async function getRoomDetails(roomId: string) {
  const profile = await getProfile();
  if (!profile) return null;

  const { data: room, error: roomError } = await supabaseAdmin
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .maybeSingle();

  if (roomError || !room) return null;

  const [
    { data: members },
    { data: preferences },
    { data: votes },
    { count: swipesCount },
  ] = await Promise.all([
    supabaseAdmin
      .from("room_members")
      .select("*, profiles(*)")
      .eq("room_id", roomId),
    supabaseAdmin
      .from("room_preferences")
      .select("user_id, submitted, updated_at")
      .eq("room_id", roomId),
    supabaseAdmin.from("room_votes").select("*").eq("room_id", roomId),
    supabaseAdmin
      .from("room_swipes")
      .select("id", { count: "exact", head: true })
      .eq("room_id", roomId),
  ]);

  const memberList = members || [];
  const isMember = memberList.some((m) => m.user_id === profile.id);
  if (!isMember) return null;

  const latestPrefUpdate = (preferences || [])
    .map((p) => p.updated_at || "")
    .sort()
    .pop();

  return {
    room,
    members: memberList,
    preferences: preferences || [],
    votes: votes || [],
    revisionKey: `${room.status}:${latestPrefUpdate || ""}:${swipesCount || 0}`,
  };
}

export async function getRoomRecommendations(roomId: string) {
  const profile = await getProfile();
  if (!profile) return [];

  await assertRoomMember(roomId, profile.id);

  const [{ data: prefs }, { data: swipes }] = await Promise.all([
    supabaseAdmin
      .from("room_preferences")
      .select("*")
      .eq("room_id", roomId)
      .eq("submitted", true),
    supabaseAdmin.from("room_swipes").select("*").eq("room_id", roomId),
  ]);

  if (!prefs || prefs.length === 0) return [];

  const totalUsers = prefs.length;
  const genreCounts: Record<number, number> = {};
  const moodCounts: Record<string, number> = {};
  const languages: Set<string> = new Set();
  let maxRuntime = 180;
  let typeConsensus: "movie" | "tv" | "both" = "both";

  let movieCount = 0;
  let tvCount = 0;

  prefs.forEach((p) => {
    p.genres?.forEach((g: number) => {
      genreCounts[g] = (genreCounts[g] || 0) + 1;
    });

    p.moods?.forEach((m: string) => {
      moodCounts[m] = (moodCounts[m] || 0) + 1;
    });

    p.languages?.forEach((l: string) => {
      if (l !== "any") languages.add(l);
    });

    if (p.runtime === "90") maxRuntime = Math.min(maxRuntime, 95);
    else if (p.runtime === "120") maxRuntime = Math.min(maxRuntime, 125);

    if (p.movie_type === "movie") movieCount++;
    else if (p.movie_type === "tv") tvCount++;
  });

  if (movieCount > tvCount) typeConsensus = "movie";
  else if (tvCount > movieCount) typeConsensus = "tv";

  const sortedGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .map((x) => Number(x[0]));

  let candidates: MediaItem[] = [];

  const baseParams: Record<string, string | number | boolean> = {
    sort_by: "popularity.desc",
    page: 1,
  };

  if (languages.size > 0) {
    baseParams.with_original_language = Array.from(languages)[0];
  }

  try {
    if (typeConsensus === "movie") {
      const movieParams = {
        ...baseParams,
        "with_runtime.lte": maxRuntime,
        ...(sortedGenres.length > 0
          ? { with_genres: sortedGenres.slice(0, 2).join("|") }
          : {}),
      };
      candidates = await discoverMedia("movie", movieParams);
    } else if (typeConsensus === "tv") {
      const tvGenres = mapGenresForMediaType(sortedGenres.slice(0, 2), "tv");
      const tvParams = {
        ...baseParams,
        ...(tvGenres.length > 0 ? { with_genres: tvGenres.join("|") } : {}),
      };
      candidates = await discoverMedia("tv", tvParams);
    } else {
      const movieGenres = sortedGenres.slice(0, 2);
      const tvGenres = mapGenresForMediaType(movieGenres, "tv");
      const [movies, tvs] = await Promise.all([
        discoverMedia("movie", {
          ...baseParams,
          "with_runtime.lte": maxRuntime,
          ...(movieGenres.length > 0
            ? { with_genres: movieGenres.join("|") }
            : {}),
        }),
        discoverMedia("tv", {
          ...baseParams,
          ...(tvGenres.length > 0 ? { with_genres: tvGenres.join("|") } : {}),
        }),
      ]);
      candidates = [...movies, ...tvs].sort(
        (a, b) => (b.popularity || 0) - (a.popularity || 0)
      );
    }
  } catch (err) {
    console.error("[rooms] TMDB fetch error in recommendations:", err);
  }

  if (candidates.length === 0) {
    candidates = await getPopularMovies();
  }

  const enrichedRecommendations = candidates.map((item) => {
    let score = 50;
    const matchReasons: string[] = [];

    let genreOverlapCount = 0;
    item.genreIds?.forEach((gid) => {
      if (genreCounts[gid]) {
        genreOverlapCount += genreCounts[gid];
      }
    });

    if (genreOverlapCount > 0) {
      const avgGenreMatchPercent =
        (genreOverlapCount / (totalUsers * 2)) * 30;
      score += avgGenreMatchPercent;

      const matchedGenreNames = item.genreIds
        ?.filter((gid) => genreCounts[gid])
        .map((gid) => GENRE_NAME_MAP[gid])
        .filter(Boolean)
        .slice(0, 2);

      if (matchedGenreNames && matchedGenreNames.length > 0) {
        matchReasons.push(
          `Matches preferred genre(s): ${matchedGenreNames.join(" & ")}`
        );
      }
    }

    let moodMatches = 0;
    Object.entries(moodCounts).forEach(([mood, count]) => {
      const moodGenres = MOOD_TO_GENRES[mood];
      if (moodGenres) {
        const mappedMoodGenres = mapGenresForMediaType(
          moodGenres,
          item.mediaType
        );
        if (item.genreIds?.some((gid) => mappedMoodGenres.includes(gid))) {
          moodMatches += count;
        }
      }
    });

    if (moodMatches > 0) {
      score += (moodMatches / totalUsers) * 15;
      const topMoodMatched = Object.entries(moodCounts).filter(([mood]) => {
        const mg = MOOD_TO_GENRES[mood];
        if (!mg) return false;
        const mapped = mapGenresForMediaType(mg, item.mediaType);
        return item.genreIds?.some((gid) => mapped.includes(gid));
      })[0]?.[0];

      if (topMoodMatched) {
        matchReasons.push(`Fits the group's mood: "${topMoodMatched}"`);
      }
    }

    if (swipes) {
      const itemSwipes = swipes.filter(
        (s) =>
          s.media_id === item.id &&
          (s.media_type || item.mediaType) === item.mediaType
      );
      const likes = itemSwipes.filter((s) => s.direction === "like").length;
      const dislikes = itemSwipes.filter(
        (s) => s.direction === "dislike"
      ).length;

      if (likes > 0) {
        score += likes * 20;
        matchReasons.push(`${likes} member(s) swiped LIKE on this card`);
      }
      if (dislikes > 0) {
        score -= dislikes * 25;
      }
    }

    if (item.runtime && item.runtime <= maxRuntime) {
      score += 5;
    }

    const finalScore = Math.min(100, Math.max(10, Math.round(score)));

    if (matchReasons.length === 0) {
      matchReasons.push(
        "Matches the group's general trending film listings."
      );
    }

    return {
      ...item,
      matchScore: finalScore,
      reasons: matchReasons,
    };
  });

  return enrichedRecommendations
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 12);
}

export async function getWatchProviders(
  mediaId: number,
  mediaType: "movie" | "tv"
) {
  if (mediaType === "tv") {
    return await getSeriesWatchProviders(mediaId);
  }
  return await getMovieWatchProviders(mediaId);
}

export async function getMediaVideos(
  mediaId: number,
  mediaType: "movie" | "tv"
) {
  if (mediaType === "tv") {
    return await getSeriesVideos(mediaId);
  }
  return await getMovieVideos(mediaId);
}
