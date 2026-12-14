import "server-only";
import { cache } from "react";
import { env, getTmdbToken, hasTmdbConfigured } from "./env";
import {
  FALLBACK_CATALOG,
  FALLBACK_GENRES,
  filterFallbackCatalog,
} from "./tmdb-fallback";
import type {
  Genre,
  MediaItem,
  MediaType,
  PagedResponse,
} from "@/types/movie";

const REVALIDATE_SECONDS = 60 * 60 * 6; // 6 hours
const FETCH_TIMEOUT_MS =
  process.env.NODE_ENV === "development" ? 2500 : 4000;
const UNREACHABLE_COOLDOWN_MS = 30_000;

let tmdbUnreachableUntil = 0;

export function isTmdbOfflineMode(): boolean {
  return !hasTmdbConfigured() || Date.now() < tmdbUnreachableUntil;
}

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
  if (Date.now() < tmdbUnreachableUntil) return null;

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

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const fetchPromise = fetch(url.toString(), {
      headers,
      signal: controller.signal,
      next: { revalidate: REVALIDATE_SECONDS },
    });

    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error("TMDB_TIMEOUT"));
      }, FETCH_TIMEOUT_MS);
    });

    const res = await Promise.race([fetchPromise, timeoutPromise]);
    if (timer) clearTimeout(timer);

    if (!res.ok) {
      console.warn(`[tmdb] ${res.status} on ${path}`);
      return null;
    }
    tmdbUnreachableUntil = 0;
    return (await res.json()) as T;
  } catch (err: unknown) {
    if (timer) clearTimeout(timer);
    tmdbUnreachableUntil = Date.now() + UNREACHABLE_COOLDOWN_MS;
    const msg = err instanceof Error ? err.message : String(err);
    if (msg !== "TMDB_TIMEOUT") {
      console.warn(`[tmdb] unreachable for ${path}, using local fallback:`, msg);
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
    if (data?.results?.length) {
      return data.results.map((r) => normalize(r));
    }
    if (isTmdbOfflineMode()) {
      return [...FALLBACK_CATALOG].sort(
        (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0)
      );
    }
    return [];
  }
);

export const getPopularMovies = cache(async (page = 1): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/movie/popular`, {
    language: "en-US",
    page,
  });
  if (data?.results?.length) {
    return data.results.map((r) => normalize(r, "movie"));
  }
  if (isTmdbOfflineMode()) {
    return FALLBACK_CATALOG.filter((i) => i.mediaType === "movie").sort(
      (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0)
    );
  }
  return [];
});

export const getTopRatedMovies = cache(async (page = 1): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/movie/top_rated`, {
    language: "en-US",
    page,
  });
  if (data?.results?.length) {
    return data.results.map((r) => normalize(r, "movie"));
  }
  if (isTmdbOfflineMode()) {
    return FALLBACK_CATALOG.filter((i) => i.mediaType === "movie").sort(
      (a, b) => (b.voteAverage ?? 0) - (a.voteAverage ?? 0)
    );
  }
  return [];
});

export const getNowPlaying = cache(async (page = 1): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/movie/now_playing`,
    { language: "en-US", page }
  );
  if (data?.results?.length) {
    return data.results.map((r) => normalize(r, "movie"));
  }
  if (isTmdbOfflineMode()) {
    return FALLBACK_CATALOG.filter((i) => i.mediaType === "movie").sort(
      (a, b) => Number(b.year || 0) - Number(a.year || 0)
    );
  }
  return [];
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
  if (data?.results?.length) {
    const items = data.results.map((r) => normalize(r, "movie"));
    return items.sort((a, b) => (a.popularity ?? 0) - (b.popularity ?? 0));
  }
  if (isTmdbOfflineMode()) {
    return FALLBACK_CATALOG.filter((i) => i.mediaType === "movie").sort(
      (a, b) => (a.popularity ?? 0) - (b.popularity ?? 0)
    );
  }
  return [];
});

export const getCollectionByQuery = cache(
  async (query: string): Promise<MediaItem[]> => {
    const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/search/movie`, {
      query,
      language: "en-US",
      page: 1,
    });
    if (data?.results?.length) {
      return data.results.map((r) => normalize(r, "movie"));
    }
    if (isTmdbOfflineMode()) {
      const q = query.toLowerCase();
      return FALLBACK_CATALOG.filter(
        (i) => i.mediaType === "movie" && i.title.toLowerCase().includes(q)
      );
    }
    return [];
  }
);

export const getMovieGenres = cache(async (): Promise<Genre[]> => {
  const data = await tmdbFetch<{ genres: Genre[] }>(`/genre/movie/list`, {
    language: "en",
  });
  return data?.genres ?? (isTmdbOfflineMode() ? FALLBACK_GENRES : []);
});

export const getMovieDetail = cache(async (id: number) => {
  const raw = await tmdbFetch<
    TmdbRawItem & {
      genres: Genre[];
      tagline?: string;
      status?: string;
      original_language?: string;
      budget?: number;
      revenue?: number;
    }
  >(`/movie/${id}`, { language: "en-US" });
  if (raw) {
    return {
      ...normalize(raw, "movie"),
      tagline: raw.tagline,
      status: raw.status,
      originalLanguage: raw.original_language,
      budget: raw.budget,
      revenue: raw.revenue,
      genres: raw.genres?.map((g) => g.name) ?? [],
    };
  }
  if (isTmdbOfflineMode()) {
    const fb = FALLBACK_CATALOG.find(
      (i) => i.id === id && i.mediaType === "movie"
    );
    if (fb) {
      return {
        ...fb,
        tagline: fb.tagline,
        status: "Released",
        originalLanguage: fb.originalLanguage || "en",
        budget: 0,
        revenue: 0,
        genres: fb.genres ?? [],
      };
    }
  }
  return null;
});

const getMovieCreditsBundle = cache(async (id: number) => {
  return await tmdbFetch<{
    cast: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
    crew: {
      id: number;
      name: string;
      job: string;
      department?: string;
    }[];
  }>(`/movie/${id}/credits`, { language: "en-US" });
});

export const getMovieCredits = cache(async (id: number) => {
  const data = await getMovieCreditsBundle(id);
  return data?.cast?.slice(0, 12) ?? [];
});

export const getMovieDirector = cache(async (id: number): Promise<string | null> => {
  const data = await getMovieCreditsBundle(id);
  const director = data?.crew?.find((c) => c.job === "Director");
  return director?.name ?? null;
});

export const getMovieVideos = cache(async (id: number) => {
  const data = await tmdbFetch<{
    results: { key: string; site: string; type: string }[];
  }>(`/movie/${id}/videos`, { language: "en-US" });
  if (data?.results) return data.results;
  if (isTmdbOfflineMode()) {
    const fb = FALLBACK_CATALOG.find(
      (i) => i.id === id && i.mediaType === "movie"
    );
    if (fb?.trailerKey) {
      return [{ key: fb.trailerKey, site: "YouTube", type: "Trailer" }];
    }
  }
  return [];
});

export interface WatchProviderEntry {
  provider_name: string;
  logo_path: string;
}

export interface WatchOffers {
  providers: WatchProviderEntry[];
  mode: "stream" | "rent" | "buy" | null;
  region: string | null;
  link: string | null;
}

type RawWatchRegion = {
  link?: string;
  flatrate?: WatchProviderEntry[];
  rent?: WatchProviderEntry[];
  buy?: WatchProviderEntry[];
};

function normalizeProviderName(name: string): string {
  return name
    .replace(/\s*(Amazon|Apple TV|Roku Premium|Paramount\+?)\s*Channel$/i, "")
    .replace(/\s+with\s+Showtime$/i, "")
    .replace(/\s+Plus$/i, "+")
    .trim()
    .toLowerCase();
}

function dedupeProviders(list: WatchProviderEntry[]): WatchProviderEntry[] {
  const seenNames = new Set<string>();
  const seenLogos = new Set<string>();
  const out: WatchProviderEntry[] = [];
  for (const item of list) {
    const key = normalizeProviderName(item.provider_name);
    if (seenNames.has(key) || (item.logo_path && seenLogos.has(item.logo_path))) {
      continue;
    }
    seenNames.add(key);
    if (item.logo_path) seenLogos.add(item.logo_path);
    out.push(item);
  }
  return out;
}

function pickWatchOffers(
  results: Record<string, RawWatchRegion> | undefined
): WatchOffers {
  if (!results) return { providers: [], mode: null, region: null, link: null };
  const preferredRegions = ["IN", "US", "GB", ...Object.keys(results)];
  for (const region of preferredRegions) {
    const entry = results[region];
    if (!entry) continue;
    if (entry.flatrate?.length) {
      return {
        providers: dedupeProviders(entry.flatrate),
        mode: "stream",
        region,
        link: entry.link ?? null,
      };
    }
    if (entry.rent?.length) {
      return {
        providers: dedupeProviders(entry.rent),
        mode: "rent",
        region,
        link: entry.link ?? null,
      };
    }
    if (entry.buy?.length) {
      return {
        providers: dedupeProviders(entry.buy),
        mode: "buy",
        region,
        link: entry.link ?? null,
      };
    }
  }
  return { providers: [], mode: null, region: null, link: null };
}

export const getMovieWatchOffers = cache(async (id: number): Promise<WatchOffers> => {
  const data = await tmdbFetch<{ results: Record<string, RawWatchRegion> }>(
    `/movie/${id}/watch/providers`
  );
  return pickWatchOffers(data?.results);
});

export const getMovieWatchProviders = cache(async (id: number) => {
  const offers = await getMovieWatchOffers(id);
  return offers.providers;
});

export const getSimilarMovies = cache(async (id: number): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/movie/${id}/similar`,
    { language: "en-US", page: 1 }
  );
  if (data?.results?.length) {
    return data.results.map((r) => normalize(r, "movie"));
  }
  if (isTmdbOfflineMode()) {
    return FALLBACK_CATALOG.filter(
      (i) => i.mediaType === "movie" && i.id !== id
    ).slice(0, 8);
  }
  return [];
});

export const getSeriesDetail = cache(async (id: number) => {
  const raw = await tmdbFetch<
    TmdbRawItem & {
      genres: Genre[];
      tagline?: string;
      status?: string;
      original_language?: string;
      number_of_seasons?: number;
      number_of_episodes?: number;
      created_by?: { id: number; name: string }[];
    }
  >(`/tv/${id}`, { language: "en-US" });
  if (raw) {
    return {
      ...normalize(raw, "tv"),
      tagline: raw.tagline,
      status: raw.status,
      originalLanguage: raw.original_language,
      genres: raw.genres?.map((g) => g.name) ?? [],
      seasons: raw.number_of_seasons ?? 1,
      episodes: raw.number_of_episodes ?? 0,
      creator: raw.created_by?.[0]?.name ?? null,
    };
  }
  if (isTmdbOfflineMode()) {
    const fb = FALLBACK_CATALOG.find((i) => i.id === id && i.mediaType === "tv");
    if (fb) {
      return {
        ...fb,
        tagline: fb.tagline,
        status: "Returning Series",
        originalLanguage: fb.originalLanguage || "en",
        genres: fb.genres ?? [],
        seasons: fb.seasons ?? 1,
        episodes: fb.episodes ?? 10,
        creator: null,
      };
    }
  }
  return null;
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
  return data?.cast?.slice(0, 12) ?? [];
});

export const getSeriesVideos = cache(async (id: number) => {
  const data = await tmdbFetch<{
    results: { key: string; site: string; type: string }[];
  }>(`/tv/${id}/videos`, { language: "en-US" });
  if (data?.results) return data.results;
  if (isTmdbOfflineMode()) {
    const fb = FALLBACK_CATALOG.find((i) => i.id === id && i.mediaType === "tv");
    if (fb?.trailerKey) {
      return [{ key: fb.trailerKey, site: "YouTube", type: "Trailer" }];
    }
  }
  return [];
});

export const getSeriesWatchOffers = cache(async (id: number): Promise<WatchOffers> => {
  const data = await tmdbFetch<{ results: Record<string, RawWatchRegion> }>(
    `/tv/${id}/watch/providers`
  );
  return pickWatchOffers(data?.results);
});

export const getSeriesWatchProviders = cache(async (id: number) => {
  const offers = await getSeriesWatchOffers(id);
  return offers.providers;
});

export const getSimilarSeries = cache(async (id: number): Promise<MediaItem[]> => {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/tv/${id}/similar`,
    { language: "en-US", page: 1 }
  );
  if (data?.results?.length) {
    return data.results.map((r) => normalize(r, "tv"));
  }
  if (isTmdbOfflineMode()) {
    return FALLBACK_CATALOG.filter(
      (i) => i.mediaType === "tv" && i.id !== id
    );
  }
  return [];
});

export const searchMulti = cache(
  async (query: string, page = 1): Promise<MediaItem[]> => {
    const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/search/multi`, {
      query,
      language: "en-US",
      page,
    });
    if (data?.results) {
      return data.results
        .filter((r) => r.media_type === "movie" || r.media_type === "tv")
        .map((r) => normalize(r));
    }
    if (isTmdbOfflineMode()) {
      const q = query.trim().toLowerCase();
      if (!q) return FALLBACK_CATALOG.slice(0, 12);
      const matches = FALLBACK_CATALOG.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.overview.toLowerCase().includes(q) ||
          (i.genres || []).some((g) => g.toLowerCase().includes(q))
      );
      return matches.length > 0 ? matches : FALLBACK_CATALOG.slice(0, 8);
    }
    return [];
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
    if (data?.results) {
      return data.results.map((r) => normalize(r, type));
    }
    if (isTmdbOfflineMode()) {
      return filterFallbackCatalog(type, params);
    }
    return [];
  }
);

export async function discoverMedia(
  type: "movie" | "tv",
  params: Record<string, string | number | boolean>
): Promise<MediaItem[]> {
  return discoverMediaCached(type, JSON.stringify(params));
}
