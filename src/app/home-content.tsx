import { Suspense } from "react";
import {
  CollectionsSpotlight,
  DiscoveryStrip,
  Hero,
  HeroSkeleton,
  MovieRow,
  MovieRowSkeleton,
} from "@/components/home";
import { RecentlyViewedRow } from "@/components/home/recently-viewed-row";
import { getCollections } from "@/lib/actions";
import {
  getTrending,
  getPopularMovies,
  getTopRatedMovies,
  getNowPlaying,
  getHiddenGems,
  isTmdbOfflineMode,
  TMDB_GENRES,
} from "@/lib/tmdb";
import type { MovieCardItem } from "@/components/home/movie-card";
import type { HeroSlide, MediaItem } from "@/types/movie";

const HERO_COUNT = 4;

function buildHeroFast(candidates: MediaItem[]): HeroSlide[] {
  const top = candidates.filter((c) => c.backdropPath || c.posterPath).slice(0, HERO_COUNT);
  return top.map((item) => {
    const genres = (item.genreIds || [])
      .map((id) => TMDB_GENRES[id])
      .filter(Boolean);
    return {
      ...item,
      genres,
    };
  });
}

// Keep descriptions, cast metadata and genre lists out of the client row payload.
function cardItems(items: MediaItem[]): MovieCardItem[] {
  return items.map(({ id, mediaType, title, year, posterPath, backdropPath, voteAverage }) => ({
    id, mediaType, title, year, posterPath, backdropPath, voteAverage,
  }));
}

async function PopularSection() {
  const items = await getPopularMovies();
  return <MovieRow title="Popular This Week" items={cardItems(items)} />;
}

async function NewReleasesSection() {
  const items = await getNowPlaying();
  return (
    <MovieRow
      title="New Releases"
      subtitle="Fresh in theaters and streaming"
      items={cardItems(items)}
    />
  );
}

async function TopRatedSection() {
  const items = await getTopRatedMovies();
  return (
    <MovieRow
      title="Top Rated"
      subtitle="The highest-acclaimed films of all time"
      items={cardItems(items)}
    />
  );
}

async function HiddenGemsSection() {
  const items = await getHiddenGems();
  return (
    <MovieRow
      title="Hidden Gems"
      subtitle="Overlooked films worth your time"
      items={cardItems(items)}
    />
  );
}

async function FeaturedSection() {
  const slides = buildHeroFast(await getTrending("week"));
  if (slides.length) return <Hero slides={slides} />;
  return (
    <p className="mx-auto mt-6 px-4 text-sm text-muted" role="status">
      Featured titles are unavailable. Browse the categories below.
    </p>
  );
}

async function TrendingSection() {
  const items = await getTrending("week");
  return (
    <>
      {isTmdbOfflineMode() && (
        <p className="mx-auto w-full max-w-page px-4 text-sm text-muted sm:px-6 lg:px-8 xl:px-12">
          Showing a limited selection while live listings are unavailable.
        </p>
      )}
      <MovieRow
        title="Trending Now"
        subtitle="What everyone is watching this week"
        items={cardItems(items)}
      />
    </>
  );
}

async function CollectionsSection() {
  const collections = await getCollections().catch(() => []);
  return <CollectionsSpotlight collections={collections} />;
}

export function HomeContent() {
  // Trending and the hero share the request via React cache. Each row can stream
  // independently, even when the collections service is slow.
  return (
    <div className="flex flex-col gap-7 pb-8 sm:gap-10">
      <Suspense fallback={<HeroSkeleton />}>
        <FeaturedSection />
      </Suspense>
      <DiscoveryStrip />
      <RecentlyViewedRow />
      <Suspense fallback={<MovieRowSkeleton />}>
        <TrendingSection />
      </Suspense>
      <Suspense fallback={<MovieRowSkeleton />}>
        <PopularSection />
      </Suspense>
      <Suspense fallback={null}>
        <CollectionsSection />
      </Suspense>
      <Suspense fallback={<MovieRowSkeleton />}>
        <NewReleasesSection />
      </Suspense>
      <Suspense fallback={<MovieRowSkeleton />}>
        <TopRatedSection />
      </Suspense>
      <Suspense fallback={<MovieRowSkeleton />}>
        <HiddenGemsSection />
      </Suspense>
    </div>
  );
}
