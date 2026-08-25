import "server-only";
import { tmdbToken, hasTmdb } from "./env";
import type {
  Genre,
  MediaItem,
  MediaType,
  PagedResponse,
} from "@/types/movie";

const REVALIDATE_SECONDS = 60 * 60 * 6; // 6 hours
const FETCH_TIMEOUT_MS = 4000; // 4 second network timeout to prevent lag

// In-memory cache to make repeated requests instantaneous (0ms)
const memoryCache = new Map<string, { data: any; expiry: number }>();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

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

const TMDB_BASE =
  process.env.TMDB_BASE_URL ?? "https://api.themoviedb.org/3";

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string | number | boolean> = {}
): Promise<T | null> {
  if (!hasTmdb) return null;

  const url = new URL(`${TMDB_BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }

  const cacheKey = url.toString();
  const cached = memoryCache.get(cacheKey);
  if (cached && cached.expiry > Date.now()) {
    return cached.data as T;
  }

  const useBearer = tmdbToken.includes(".");
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (useBearer) {
    headers.Authorization = `Bearer ${tmdbToken}`;
  } else {
    url.searchParams.set("api_key", tmdbToken);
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
    const data = (await res.json()) as T;
    memoryCache.set(cacheKey, { data, expiry: Date.now() + CACHE_TTL_MS });
    return data;
  } catch (err: any) {
    if (err.name !== "AbortError") {
      console.warn(`[tmdb] fetch failed for ${path}:`, err?.message || err);
    }
    // Return cached stale data if available as fallback
    if (cached) return cached.data as T;
    return null;
  }
}

export { posterUrl, backdropUrl, type ImageSize } from "./image";

export async function getTrending(
  window: "day" | "week" = "week"
): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/trending/all/${window}`,
    { language: "en-US" }
  );
  return data?.results?.map((r) => normalize(r)) ?? [];
}

export async function getPopularMovies(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/movie/popular`,
    { language: "en-US", page }
  );
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
}

export async function getTopRatedMovies(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/movie/top_rated`,
    { language: "en-US", page }
  );
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
}

export async function getNowPlaying(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/movie/now_playing`,
    { language: "en-US", page }
  );
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
}

export async function getHiddenGems(): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/discover/movie`,
    {
      language: "en-US",
      sort_by: "vote_average.desc",
      "vote_count.gte": 200,
      "vote_average.gte": 7.5,
      "with_watch_providers": 8, // Netflix etc — broadens reach
      page: 1,
    }
  );
  const items = data?.results?.map((r) => normalize(r, "movie")) ?? [];
  return items.sort((a, b) => (a.popularity ?? 0) - (b.popularity ?? 0));
}

export async function getCollectionByQuery(query: string): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/search/movie`, {
    query,
    language: "en-US",
    page: 1,
  });
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
}

export async function getMovieGenres(): Promise<Genre[]> {
  const data = await tmdbFetch<{ genres: Genre[] }>(`/genre/movie/list`, {
    language: "en",
  });
  return data?.genres ?? [];
}

export async function getMovieDetail(id: number) {
  const raw = await tmdbFetch<
    TmdbRawItem & { genres: Genre[]; tagline?: string }
  >(`/movie/${id}`, { language: "en-US" });
  if (!raw) return null;
  return {
    ...normalize(raw, "movie"),
    tagline: raw.tagline,
    genres: raw.genres?.map((g) => g.name) ?? [],
  };
}

export async function getMovieCredits(id: number) {
  const data = await tmdbFetch<{ cast: { id: number; name: string; character: string; profile_path: string | null }[] }>(
    `/movie/${id}/credits`,
    { language: "en-US" }
  );
  return data?.cast?.slice(0, 10) ?? [];
}

export async function getMovieVideos(id: number) {
  const data = await tmdbFetch<{ results: { key: string; site: string; type: string }[] }>(
    `/movie/${id}/videos`,
    { language: "en-US" }
  );
  return data?.results ?? [];
}

export async function getMovieWatchProviders(id: number) {
  const data = await tmdbFetch<{ results: Record<string, { flatrate?: { provider_name: string; logo_path: string }[] }> }>(
    `/movie/${id}/watch/providers`
  );
  return data?.results?.US?.flatrate ?? [];
}

export async function getSimilarMovies(id: number): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/movie/${id}/similar`,
    { language: "en-US", page: 1 }
  );
  return data?.results?.map((r) => normalize(r, "movie")) ?? [];
}

export async function getSeriesDetail(id: number) {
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
}

export async function getSeriesCredits(id: number) {
  const data = await tmdbFetch<{ cast: { id: number; name: string; character: string; profile_path: string | null }[] }>(
    `/tv/${id}/credits`,
    { language: "en-US" }
  );
  return data?.cast?.slice(0, 10) ?? [];
}

export async function getSeriesVideos(id: number) {
  const data = await tmdbFetch<{ results: { key: string; site: string; type: string }[] }>(
    `/tv/${id}/videos`,
    { language: "en-US" }
  );
  return data?.results ?? [];
}

export async function getSeriesWatchProviders(id: number) {
  const data = await tmdbFetch<{ results: Record<string, { flatrate?: { provider_name: string; logo_path: string }[] }> }>(
    `/tv/${id}/watch/providers`
  );
  return data?.results?.US?.flatrate ?? [];
}

export async function getSimilarSeries(id: number): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(
    `/tv/${id}/similar`,
    { language: "en-US", page: 1 }
  );
  return data?.results?.map((r) => normalize(r, "tv")) ?? [];
}

export async function searchMulti(query: string, page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/search/multi`, {
    query,
    language: "en-US",
    page,
  });
  return data?.results?.filter(r => r.media_type === "movie" || r.media_type === "tv").map((r) => normalize(r)) ?? [];
}

export async function discoverMedia(
  type: "movie" | "tv",
  params: Record<string, string | number | boolean>
): Promise<MediaItem[]> {
  const data = await tmdbFetch<PagedResponse<TmdbRawItem>>(`/discover/${type}`, {
    language: "en-US",
    ...params,
  });
  return data?.results?.map((r) => normalize(r, type)) ?? [];
}
