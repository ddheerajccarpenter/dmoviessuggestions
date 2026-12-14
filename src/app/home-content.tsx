import { Suspense } from "react";
import {
  CollectionsSpotlight,
  DiscoveryStrip,
  Hero,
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
  const [trending, collections] = await Promise.all([
    getTrending("week"),
    getCollections().catch(() => []),
  ]);
  const heroSlides = buildHeroFast(trending);
  const offline = isTmdbOfflineMode();

  return (
    <div className="flex flex-col gap-9 pb-10 sm:gap-12">
      <Hero slides={heroSlides} />

      <DiscoveryStrip />

      {offline && (
        <div className="mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8 xl:px-12 -mt-4">
          <div className="rounded-2xl border border-default bg-surface/80 backdrop-blur-md px-4 py-2.5 text-xs text-muted flex items-center justify-between gap-3">
            <span>
              TMDB API is unreachable from this local network — displaying curated offline preview catalog (live TMDB loads automatically on Cloudflare Workers).
            </span>
          </div>
        </div>
      )}

      {/* Recently Viewed — reads from browser localStorage */}
      <RecentlyViewedRow />

      <MovieRow
        title="Trending Now"
        subtitle="What everyone is watching this week"
        items={trending}
      />

      <Suspense fallback={<MovieRowSkeleton />}>
        <PopularSection />
      </Suspense>

      <CollectionsSpotlight collections={collections} />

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
