import { Suspense } from "react";
import { Hero, MovieRow, MovieRowSkeleton } from "@/components/home";
import { RecentlyViewedRow } from "@/components/home/recently-viewed-row";
import {
  getTrending,
  getPopularMovies,
  getTopRatedMovies,
  getNowPlaying,
  getHiddenGems,
  TMDB_GENRES,
} from "@/lib/tmdb";
import type { HeroSlide, MediaItem } from "@/types/movie";

const HERO_COUNT = 4;

function buildHeroFast(candidates: MediaItem[]): HeroSlide[] {
  const withBackdrops = candidates.filter((c) => c.backdropPath);
  const top = withBackdrops.slice(0, HERO_COUNT);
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

// Async Row Component wrappers for smooth parallel streaming
async function TrendingSection() {
  const items = await getTrending("week");
  return (
    <MovieRow
      title="Trending Now"
      subtitle="What everyone's watching this week"
      items={items}
    />
  );
}

async function PopularSection() {
  const items = await getPopularMovies();
  return <MovieRow title="Popular This Week" items={items} />;
}

async function NewReleasesSection() {
  const items = await getNowPlaying();
  return (
    <MovieRow
      title="New Releases"
      subtitle="Fresh in theaters and streaming"
      items={items}
    />
  );
}

async function TopRatedSection() {
  const items = await getTopRatedMovies();
  return (
    <MovieRow
      title="Top Rated"
      subtitle="The highest-acclaimed films of all time"
      items={items}
    />
  );
}

async function HiddenGemsSection() {
  const items = await getHiddenGems();
  return (
    <MovieRow
      title="Hidden Gems"
      subtitle="Overlooked films worth your time"
      items={items}
    />
  );
}

export async function HomeContent() {
  // Fetch initial trending items for the hero
  const trending = await getTrending("week");
  const heroSlides = buildHeroFast(trending);

  return (
    <div className="flex flex-col gap-10 pb-8 sm:gap-12">
      <Hero slides={heroSlides} />

      {/* Recently Viewed — reads from browser localStorage */}
      <RecentlyViewedRow />

      <Suspense fallback={<MovieRowSkeleton />}>
        <TrendingSection />
      </Suspense>

      <Suspense fallback={<MovieRowSkeleton />}>
        <PopularSection />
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
