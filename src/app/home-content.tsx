import { Hero, MovieRow } from "@/components/home";
import { RecentlyViewedRow } from "@/components/home/recently-viewed-row";
import {
  getTrending,
  getPopularMovies,
  getTopRatedMovies,
  getNowPlaying,
  getHiddenGems,
  getMovieDetail,
} from "@/lib/tmdb";
import type { HeroSlide, MediaItem } from "@/types/movie";

const HERO_COUNT = 4;

async function buildHero(candidates: MediaItem[]): Promise<HeroSlide[]> {
  const withBackdrops = candidates.filter((c) => c.backdropPath);
  const top = withBackdrops.slice(0, HERO_COUNT);
  const enriched = await Promise.all(
    top.map(async (item) => {
      const detail = await getMovieDetail(item.id);
      if (!detail) {
        return { ...item, genres: [] } satisfies HeroSlide;
      }
      return {
        ...item,
        tagline: detail.tagline,
        genres: detail.genres,
      } satisfies HeroSlide;
    })
  );
  return enriched;
}

export async function HomeContent() {
  const [trendingR, popularR, nowPlayingR, topRatedR, hiddenGemsR] =
    await Promise.allSettled([
      getTrending("week"),
      getPopularMovies(),
      getNowPlaying(),
      getTopRatedMovies(),
      getHiddenGems(),
    ]);

  const trending =
    trendingR.status === "fulfilled" ? trendingR.value : [];
  const popular = popularR.status === "fulfilled" ? popularR.value : [];
  const nowPlaying =
    nowPlayingR.status === "fulfilled" ? nowPlayingR.value : [];
  const topRated = topRatedR.status === "fulfilled" ? topRatedR.value : [];
  const hiddenGems =
    hiddenGemsR.status === "fulfilled" ? hiddenGemsR.value : [];

  const heroSlides = await buildHero(trending);

  return (
    <div className="flex flex-col gap-10 pb-8 sm:gap-12">
      <Hero slides={heroSlides} />

      {/* Recently Viewed — reads from browser localStorage */}
      <RecentlyViewedRow />

      <MovieRow
        title="Trending Now"
        subtitle="What everyone's watching this week"
        items={trending}
      />

      <MovieRow
        title="Popular This Week"
        items={popular}
      />

      <MovieRow
        title="New Releases"
        subtitle="Fresh in theaters and streaming"
        items={nowPlaying}
      />

      <MovieRow
        title="Top Rated"
        subtitle="The highest-acclaimed films of all time"
        items={topRated}
      />

      <MovieRow
        title="Hidden Gems"
        subtitle="Overlooked films worth your time"
        items={hiddenGems}
      />
    </div>
  );
}
