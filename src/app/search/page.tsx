import { Suspense } from "react";
import { connection } from "next/server";
import { parseSearchQuery } from "@/lib/gemini";
import {
  searchMulti,
  discoverMedia,
  getTrending,
  getSimilarMovies,
  getSimilarSeries,
  mapGenresForMediaType,
} from "@/lib/tmdb";
import Link from "next/link";
import { MovieCard } from "@/components/home/movie-card";
import { SearchInput } from "./search-input";
import {
  faCompass,
  faMagnifyingGlass,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import type { MediaItem } from "@/types/movie";
import { logPlatformEvent } from "@/lib/actions";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";

const EXAMPLE_QUERIES = [
  "Movies like Inception",
  "Sci-fi thriller under 2 hours",
  "Emotional Korean drama series",
  "Feel-good comedy for date night",
];

const GENRE_MAP: Record<string, number> = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Music: 10402,
  Mystery: 9648,
  Romance: 10749,
  "Science Fiction": 878,
  "Sci-Fi": 878,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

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

const SITUATION_TO_GENRES: Record<string, number[]> = {
  "Date Night": [10749, 35],
  "Family Night": [10751, 16],
  "Solo Watching": [18, 53],
  "Friends Gathering": [35, 28],
  "Late Night Movies": [27, 53],
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    mood?: string;
    situation?: string;
    runtime?: string;
    language?: string;
    decade?: string;
  }>;
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-default sm:text-3xl">Search</h1>
          <p className="text-sm text-muted mt-1">
            Find titles directly or describe the mood, twist, or length you want.
          </p>
        </div>
        <Suspense
          fallback={
            <div className="h-12 w-full max-w-2xl bg-surface border border-default rounded-full" />
          }
        >
          <SearchInputLoader searchParams={searchParams} />
        </Suspense>
        <div className="flex flex-wrap items-center gap-2">
          {EXAMPLE_QUERIES.map((sample) => (
            <Link
              key={sample}
              href={`/search?q=${encodeURIComponent(sample)}`}
              className="rounded-full border border-default bg-subtle/60 hover:bg-accent-soft hover:border-accent/40 hover:text-accent px-3 py-1 text-xs font-medium text-muted transition-colors"
            >
              {sample}
            </Link>
          ))}
        </div>
      </div>

      <Suspense fallback={<SearchGridSkeleton />}>
        <SearchResultsLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchInputLoader({
  searchParams,
}: {
  searchParams: SearchPageProps["searchParams"];
}) {
  await connection();
  const params = await searchParams;
  return <SearchInput initialValue={params.q || ""} />;
}

async function SearchResultsLoader({
  searchParams,
}: {
  searchParams: SearchPageProps["searchParams"];
}) {
  await connection();
  const params = await searchParams;
  const query = params.q?.trim() || "";
  let results: MediaItem[] = [];
  let aiExplanation = "";

  if (query) {
    await logPlatformEvent("search", undefined, query);
  }

  const hasDirectFilters =
    params.mood ||
    params.situation ||
    params.runtime ||
    params.language ||
    params.decade;

  if (hasDirectFilters) {
    const tmdbParams: Record<string, string | number | boolean> = {
      sort_by: "popularity.desc",
    };
    let type: "movie" | "tv" = "movie";
    const explanations: string[] = [];
    const genreIds: number[] = [];

    if (params.runtime) {
      if (params.runtime === "series") {
        type = "tv";
        explanations.push("Binge-worthy Series");
      } else {
        tmdbParams["with_runtime.lte"] = Number(params.runtime);
        explanations.push(`Movies under ${params.runtime} minutes`);
      }
    }

    if (params.mood && MOOD_TO_GENRES[params.mood]) {
      genreIds.push(...MOOD_TO_GENRES[params.mood]);
      explanations.push(`Mood: ${params.mood}`);
    }
    if (params.situation && SITUATION_TO_GENRES[params.situation]) {
      genreIds.push(...SITUATION_TO_GENRES[params.situation]);
      explanations.push(`Situation: ${params.situation}`);
    }
    if (genreIds.length > 0) {
      tmdbParams.with_genres = mapGenresForMediaType(genreIds, type).join("|");
    }

    if (params.decade) {
      const dateField =
        type === "tv" ? "first_air_date" : "primary_release_date";
      if (params.decade === "modern") {
        tmdbParams[`${dateField}.gte`] = "2020-01-01";
        explanations.push("Modern Cinema");
      } else {
        const year = Number(params.decade);
        if (Number.isFinite(year)) {
          tmdbParams[`${dateField}.gte`] = `${year}-01-01`;
          tmdbParams[`${dateField}.lte`] = `${year + 9}-12-31`;
          explanations.push(`Cinema from the ${params.decade}s`);
        }
      }
    }

    if (params.language) {
      if (params.language === "intl") {
        tmdbParams.without_original_language = "en";
        explanations.push("International Cinema");
      } else {
        tmdbParams.with_original_language = params.language;
        explanations.push(`Language: ${params.language.toUpperCase()}`);
      }
    }

    aiExplanation = explanations.join(" · ");
    results = await discoverMedia(type, tmdbParams);
  } else if (query) {
    const isNaturalLanguage =
      query.split(" ").length > 2 ||
      /like|under|best|feel|watch|with|comedy|drama|scifi|thriller/i.test(
        query
      );

    if (isNaturalLanguage) {
      const parsed = await parseSearchQuery(query);
      aiExplanation = parsed.explanation;

      if (
        parsed.query_type === "similar_movies" &&
        parsed.similar_to_titles?.length
      ) {
        const searchResults = await searchMulti(parsed.similar_to_titles[0]);
        if (searchResults.length > 0) {
          const seed = searchResults[0];
          results =
            seed.mediaType === "tv"
              ? await getSimilarSeries(seed.id)
              : await getSimilarMovies(seed.id);
        }
      } else {
        const tmdbParams: Record<string, string | number | boolean> = {
          sort_by: "popularity.desc",
        };
        if (parsed.filters.genres?.length) {
          const ids = parsed.filters.genres
            .map((g) => GENRE_MAP[g])
            .filter(Boolean);
          if (ids.length > 0) tmdbParams.with_genres = ids.join("|");
        }
        if (parsed.filters.max_runtime)
          tmdbParams["with_runtime.lte"] = parsed.filters.max_runtime;
        if (parsed.filters.min_release_year)
          tmdbParams["primary_release_date.gte"] =
            `${parsed.filters.min_release_year}-01-01`;
        if (parsed.filters.max_release_year)
          tmdbParams["primary_release_date.lte"] =
            `${parsed.filters.max_release_year}-12-31`;
        if (parsed.filters.languages?.length)
          tmdbParams.with_original_language = parsed.filters.languages[0];
        results = await discoverMedia("movie", tmdbParams);
        if (results.length === 0) results = await searchMulti(query);
      }
    } else {
      results = await searchMulti(query);
    }
  } else {
    results = await getTrending("week");
    aiExplanation = "Trending this week";
  }

  if (results.length === 0) {
    return (
      <GlassCard
        material="clear"
        className="flex flex-col items-center justify-center py-16 px-6 text-center space-y-5 rounded-3xl max-w-xl mx-auto"
      >
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-subtle">
          <FaIcon icon={faMagnifyingGlass} className="h-5 w-5 text-muted" />
        </div>
        <div className="space-y-2 max-w-sm">
          <h3 className="text-lg font-semibold text-default">
            No results found
          </h3>
          <p className="text-sm text-muted">
            Try one of these natural queries or browse by mood in Discover.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 max-w-md pt-1">
          {EXAMPLE_QUERIES.map((sample) => (
            <Link
              key={sample}
              href={`/search?q=${encodeURIComponent(sample)}`}
              className="inline-flex min-h-11 items-center rounded-full border border-default bg-subtle hover:border-accent/50 hover:text-accent px-3.5 py-1.5 text-xs font-medium text-soft transition-colors"
            >
              {sample}
            </Link>
          ))}
        </div>
        <GlassButton
          asChild
          size="sm"
          material="clear"
          icon={<FaIcon icon={faCompass} className="h-3.5 w-3.5" />}
          iconPosition="start"
        >
          <Link href="/discover">Browse Discover</Link>
        </GlassButton>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      {aiExplanation && (
        <GlassCard
          material="clear"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-accent w-fit max-w-full break-words"
        >
          <FaIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5 shrink-0" />
          <span>{aiExplanation}</span>
        </GlassCard>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-6">
        {results.map((item) => (
          <MovieCard key={`${item.mediaType}-${item.id}`} item={item} />
        ))}
      </div>
    </div>
  );
}

function SearchGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="skeleton aspect-[2/3] w-full rounded-xl" />
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
