import { Suspense } from "react";
import Image from "next/image";
import { Star, Clock, Calendar } from "lucide-react";
import {
  getMovieDetail,
  getMovieCredits,
  getMovieVideos,
  getMovieWatchProviders,
  getSimilarMovies,
} from "@/lib/tmdb";
import { backdropUrl, posterUrl } from "@/lib/image";
import { MovieRow } from "@/components/home";
import { WatchlistButton } from "@/components/movie/watchlist-button";
import { TrackView } from "@/components/movie/track-view";
import { TopCast } from "@/components/movie/top-cast";
import { MediaTrailer } from "@/components/movie/media-trailer";
import { GlassCard } from "@/components/liquid-glass";
import { logPlatformEvent } from "@/lib/actions";
import { notFound } from "next/navigation";

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    notFound();
  }

  return (
    <Suspense fallback={<MovieDetailSkeleton />}>
      <MovieDetailLoader id={numId} />
    </Suspense>
  );
}

async function MovieDetailLoader({ id }: { id: number }) {
  const movie = await getMovieDetail(id);
  if (!movie) {
    notFound();
  }

  await logPlatformEvent("view", id, undefined, {
    title: movie.title,
    type: "movie",
  });

  const [credits, videos, providers, similar] = await Promise.all([
    getMovieCredits(id),
    getMovieVideos(id),
    getMovieWatchProviders(id),
    getSimilarMovies(id),
  ]);

  const trailer = videos.find(
    (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
  );

  const backdrop = backdropUrl(movie.backdropPath, "lg");
  const poster = posterUrl(movie.posterPath, "md");

  return (
    <div className="flex flex-col gap-10 pb-12">
      {/* Hero Backdrop */}
      <section className="relative w-full h-[360px] sm:h-[440px] lg:h-[520px]">
        {backdrop ? (
          <Image
            src={backdrop}
            alt={movie.title}
            fill
            priority
            className="object-cover object-top"
          />
        ) : (
          <div className="w-full h-full bg-subtle" />
        )}
        {/* Gradient scrims */}
        <div
          className="absolute inset-0 z-[2]"
          style={{
            background:
              "linear-gradient(to top, var(--bg) 0%, color-mix(in srgb, var(--bg) 75%, transparent) 45%, transparent 80%), linear-gradient(to right, var(--bg) 0%, color-mix(in srgb, var(--bg) 50%, transparent) 40%, transparent 70%)",
          }}
        />

        {/* Title overlay */}
        <div className="absolute inset-x-0 bottom-0 z-[3] px-4 sm:px-6 mx-auto max-w-page flex flex-col md:flex-row items-end gap-6 pb-8">
          {poster && (
            <div className="relative w-28 sm:w-36 md:w-44 aspect-[2/3] flex-shrink-0 overflow-hidden rounded-xl shadow-elevated hidden sm:block">
              <Image
                src={poster}
                alt={movie.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div className="flex-1 space-y-3">
            <h1 className="text-3xl font-bold text-default sm:text-4xl lg:text-5xl leading-[1.1] tracking-tight">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="italic text-muted text-sm sm:text-base">
                &ldquo;{movie.tagline}&rdquo;
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
              {movie.voteAverage != null && (
                <span className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-default">
                    {movie.voteAverage.toFixed(1)}
                  </span>
                </span>
              )}
              {movie.year && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {movie.year}
                </span>
              )}
              {movie.runtime && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {movie.runtime} min
                </span>
              )}
            </div>

            <div className="pt-1 flex items-center gap-3">
              <TrackView
                id={movie.id}
                mediaType="movie"
                title={movie.title}
                posterPath={movie.posterPath}
                year={movie.year}
                voteAverage={movie.voteAverage}
              />
              <WatchlistButton
                mediaId={movie.id}
                mediaType="movie"
                title={movie.title}
                posterPath={movie.posterPath}
                releaseDate={movie.releaseDate}
                voteAverage={movie.voteAverage}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="px-4 sm:px-6 mx-auto max-w-page w-full grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <GlassCard material="clear" className="p-6 rounded-2xl space-y-3">
            <h2 className="text-lg font-semibold text-default">Overview</h2>
            <p className="text-[15px] leading-relaxed text-soft">
              {movie.overview || "No overview available."}
            </p>
          </GlassCard>

          {movie.genres.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {movie.genres.map((g) => (
                <GlassCard
                  key={g}
                  material="clear"
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted"
                >
                  {g}
                </GlassCard>
              ))}
            </div>
          )}

          <MediaTrailer trailer={trailer} title={movie.title} />
          <TopCast credits={credits} />
        </div>

        <div className="space-y-6">
          <GlassCard material="clear" className="p-5 rounded-2xl space-y-4">
            <h3 className="font-semibold text-sm text-default">
              Where to Watch
            </h3>
            {providers.length > 0 ? (
              <div className="space-y-3">
                <p className="text-xs text-muted">Available on streaming</p>
                <div className="flex flex-wrap gap-2">
                  {providers.map((p) => (
                    <div
                      key={p.provider_name}
                      title={p.provider_name}
                      className="relative w-10 h-10 overflow-hidden rounded-lg border border-default hover:border-accent transition-colors cursor-help"
                    >
                      <Image
                        src={`https://image.tmdb.org/t/p/original${p.logo_path}`}
                        alt={p.provider_name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">
                No streaming data available. Check local listings.
              </p>
            )}
          </GlassCard>
        </div>
      </section>

      {similar.length > 0 && (
        <MovieRow
          title="More Like This"
          subtitle="Similar recommendations based on genres and themes"
          items={similar}
        />
      )}
    </div>
  );
}

function MovieDetailSkeleton() {
  return (
    <div className="flex flex-col gap-10 pb-12">
      <div className="skeleton h-[360px] sm:h-[440px] w-full" />
      <div className="px-4 sm:px-6 mx-auto max-w-page w-full grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-3">
            <div className="skeleton h-6 w-32" />
            <div className="skeleton h-20 w-full" />
          </div>
          <div className="skeleton h-[300px] w-full rounded-xl" />
        </div>
        <div className="skeleton h-40 w-full rounded-xl" />
      </div>
    </div>
  );
}
