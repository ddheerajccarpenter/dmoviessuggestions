import "server-only";
import { cache } from "react";
import { env, getTmdbToken, hasTmdbConfigured } from "./env";
import type {
  Genre,
  MediaItem,
  MediaType,
  PagedResponse,
} from "@/types/movie";

const REVALIDATE_SECONDS = 60 * 60 * 6; // 6 hours
const FETCH_TIMEOUT_MS = 5000;

export const TMDB_GENRES: Record<number, string> = {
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

const MOVIE_TO_TV_GENRE: Record<number, number> = {
  28: 10759,
  12: 10759,
  878: 10765,
  14: 10765,
  10752: 10768,
  53: 9648,
  27: 9648,
  10749: 18,
  36: 99,
  10402: 18,
};

export function mapGenresForMediaType(
  genreIds: number[],
  type: "movie" | "tv"
): number[] {
  if (type === "movie") return Array.from(new Set(genreIds));
  return Array.from(
    new Set(genreIds.map((id) => MOVIE_TO_TV_GENRE[id] ?? id))
  );
}

interface TmdbRawItem {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  media_type?: MediaType;
  runtime?: number;
  popularity?: number;
}

function normalize(raw: TmdbRawItem, fallbackType?: MediaType): MediaItem {
  const mediaType = raw.media_type ?? fallbackType ?? "movie";
  const releaseDate = raw.release_date ?? raw.first_air_date ?? null;
  return {
    id: raw.id,
    title: raw.title ?? raw.name ?? "Untitled",
    originalTitle: raw.original_title ?? raw.original_name,
    overview: raw.overview ?? "",
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    releaseDate,
    year: releaseDate ? releaseDate.slice(0, 4) : null,
    voteAverage: typeof raw.vote_average === "number" ? raw.vote_average : null,
    voteCount: typeof raw.vote_count === "number" ? raw.vote_count : null,
    mediaType,
    genreIds: raw.genre_ids,
    runtime: raw.runtime ?? null,
    popularity: raw.popularity,
  };
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string | number | boolean> = {}
): Promise<T | null> {
  if (!hasTmdbConfigured()) return null;

  const token = getTmdbToken();
  const baseUrl = env.tmdb.baseUrl;
  const url = new URL(`${baseUrl}${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }

  const useBearer = token.includes(".");
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (useBearer) {
    headers.Authorization = `Bearer ${token}`;
  } else {
    url.searchParams.set("api_key", token);
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const res = await fetch(url.toString(), {
      headers,
      signal: controller.signal,
      next: { revalidate: REVALIDATE_SECONDS },
    });
    clearTimeout(timer);

    if (!res.ok) {
      console.warn(`[tmdb] ${res.status} on ${path}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err: unknown) {
    const errName = err instanceof Error ? err.name : "";
    if (errName !== "AbortError") {
      console.warn(
        `[tmdb] fetch failed for ${path}:`,
        err instanceof Error ? err.message : err
      );
    }
    return null;
  }
}

export { posterUrl, backdropUrl, type ImageSize } from "./image";

export const getTrending = cache(
  async (window: "day" | "week" = "week"): Promise<MediaItem[]> => {
    const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
      `/trending/all/${window}`,
      { language: "en-US" }
    );
    return data?.results?.map((r) => normalize(r)) ?? [];
  }
);

export const getPopularMovies = cache(async (page = 1): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/movie/popular`, {
    language: "en-US",
    page,
  });
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
});

export const getTopRatedMovies = cache(async (page = 1): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/movie/top_rated`, {
    language: "en-US",
    page,
  });
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
});

export const getNowPlaying = cache(async (page = 1): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/movie/now_playing`,
    { language: "en-US", page }
  );
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
});

export const getHiddenGems = cache(async (): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/discover/movie`, {
    language: "en-US",
    sort_by: "vote_average.desc",
    "vote_count.gte": 200,
    "vote_average.gte": 7.5,
    with_watch_providers: 8,
    page: 1,
  });
  const items = data?.results?.map((r) => normalize(r, "movie")) ?? [];
  return items.sort((a, b) => (a.popularity ?? 0) - (b.popularity ?? 0));
});

export const getCollectionByQuery = cache(
  async (query: string): Promise<MediaItem[]> => {
    const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/search/movie`, {
      query,
      language: "en-US",
      page: 1,
    });
    return data?.results?.map((r) => normalize(r, "movie")) ?? [];
  }
);

export const getMovieGenres = cache(async (): Promise<Genre[]> => {
  const data = await tmdbFetch<{ genres: Genre[] }>(`/genre/movie/list`, {
    language: "en",
  });
  return data?.genres ?? [];
});

export const getMovieDetail = cache(async (id: number) => {
  const raw = await tmdbFetch<
    TmdbRawItem & { genres: Genre[]; tagline?: string }
  >(`/movie/${id}`, { language: "en-US" });
  if (!raw) return null;
  return {
    ...normalize(raw, "movie"),
    tagline: raw.tagline,
    genres: raw.genres?.map((g) => g.name) ?? [],
  };
});

export const getMovieCredits = cache(async (id: number) => {
  const data = await tmdbFetch<{
    cast: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
  }>(`/movie/${id}/credits`, { language: "en-US" });
  return data?.cast?.slice(0, 10) ?? [];
});

export const getMovieVideos = cache(async (id: number) => {
  const data = await tmdbFetch<{
    results: { key: string; site: string; type: string }[];
  }>(`/movie/${id}/videos`, { language: "en-US" });
  return data?.results ?? [];
});

export const getMovieWatchProviders = cache(async (id: number) => {
  const data = await tmdbFetch<{
    results: Record<
      string,
      { flatrate?: { provider_name: string; logo_path: string }[] }
    >;
  }>(`/movie/${id}/watch/providers`);
  return data?.results?.US?.flatrate ?? [];
});

export const getSimilarMovies = cache(async (id: number): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/movie/${id}/similar`,
    { language: "en-US", page: 1 }
  );
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
});

export const getSeriesDetail = cache(async (id: number) => {
  const raw = await tmdbFetch<
    TmdbRawItem & {
      genres: Genre[];
      tagline?: string;
      number_of_seasons?: number;
      number_of_episodes?: number;
    }
  >(`/tv/${id}`, { language: "en-US" });
  if (!raw) return null;
  return {
    ...normalize(raw, "tv"),
    tagline: raw.tagline,
    genres: raw.genres?.map((g) => g.name) ?? [],
    seasons: raw.number_of_seasons ?? 1,
    episodes: raw.number_of_episodes ?? 0,
  };
});

export const getSeriesCredits = cache(async (id: number) => {
  const data = await tmdbFetch<{
    cast: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
  }>(`/tv/${id}/credits`, { language: "en-US" });
  return data?.cast?.slice(0, 10) ?? [];
});

export const getSeriesVideos = cache(async (id: number) => {
  const data = await tmdbFetch<{
    results: { key: string; site: string; type: string }[];
  }>(`/tv/${id}/videos`, { language: "en-US" });
  return data?.results ?? [];
});

export const getSeriesWatchProviders = cache(async (id: number) => {
  const data = await tmdbFetch<{
    results: Record<
      string,
      { flatrate?: { provider_name: string; logo_path: string }[] }
    >;
  }>(`/tv/${id}/watch/providers`);
  return data?.results?.US?.flatrate ?? [];
});

export const getSimilarSeries = cache(async (id: number): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/tv/${id}/similar`,
    { language: "en-US", page: 1 }
  );
  return data?.results?.map((r) => normalize(r, "tv")) ?? [];
});

export const searchMulti = cache(
  async (query: string, page = 1): Promise<MediaItem[]> => {
    const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/search/multi`, {
      query,
      language: "en-US",
      page,
    });
    return (
      data?.results
        ?.filter((r) => r.media_type === "movie" || r.media_type === "tv")
        .map((r) => normalize(r)) ?? []
    );
  }
);

const discoverMediaCached = cache(
  async (type: "movie" | "tv", serializedParams: string): Promise<MediaItem[]> => {
    const params = JSON.parse(serializedParams) as Record<
      string,
      string | number | boolean
    >;
    const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
      `/discover/${type}`,
      {
        language: "en-US",
        ...params,
      }
    );
    return data?.results?.map((r) => normalize(r, type)) ?? [];
  }
);

export async function discoverMedia(
  type: "movie" | "tv",
  params: Record<string, string | number | boolean>
): Promise<MediaItem[]> {
  return discoverMediaCached(type, JSON.stringify(params));
}
