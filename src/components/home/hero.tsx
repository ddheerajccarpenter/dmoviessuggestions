"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, Star } from "lucide-react";
import type { HeroSlide } from "@/types/movie";
import { backdropUrl } from "@/lib/image";
import { WatchlistButton } from "@/components/movie/watchlist-button";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 7000;

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const next = useCallback(
    () => setActive((i) => (i + 1) % slides.length),
    [slides.length]
  );
  const goTo = useCallback((i: number) => setActive(i), []);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    timerRef.current = setTimeout(next, AUTOPLAY_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [active, paused, next, slides.length]);

  if (!slides.length) return null;

  return (
    <section
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured recommendations"
    >
      <div className="relative h-[420px] overflow-hidden sm:h-[480px] lg:h-[560px]">
        {/* Stacked images */}
        {slides.map((slide, i) => {
          const img = backdropUrl(slide.backdropPath, "lg");
          if (!img) return null;
          return (
            <div
              key={slide.id}
              className={cn(
                "absolute inset-0 transition-opacity duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]",
                i === active ? "opacity-100" : "opacity-0"
              )}
              aria-hidden={i !== active}
            >
              <Image
                src={img}
                alt={slide.title}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          );
        })}

        {/* Gradient scrims */}
        <div
          className="absolute inset-0 z-[2]"
          style={{
            background:
              "linear-gradient(to top, var(--bg) 0%, color-mix(in srgb, var(--bg) 70%, transparent) 40%, transparent 70%), linear-gradient(to right, var(--bg) 0%, color-mix(in srgb, var(--bg) 55%, transparent) 35%, transparent 65%)",
          }}
        />

        {/* Content */}
        <div className="absolute inset-x-0 bottom-0 z-[3] px-4 sm:px-6">
          <div className="mx-auto max-w-page pb-8 sm:pb-10">
            <div className="max-w-xl">
              <div key={active} className="fade-in-up">
                {/* Genre tags */}
                {slides[active].genres?.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {slides[active].genres.slice(0, 3).map((g) => (
                      <span
                        key={g}
                        className="rounded-md bg-white/10 backdrop-blur-sm px-2.5 py-1 text-xs font-medium text-white/80"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                {/* Title */}
                <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl leading-[1.1] tracking-tight">
                  {slides[active].title}
                </h1>

                {/* Metadata */}
                <div className="mt-3 flex items-center gap-4 text-sm text-white/70">
                  {slides[active].voteAverage != null && (
                    <span className="flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {slides[active].voteAverage.toFixed(1)}
                    </span>
                  )}
                  {slides[active].year && (
                    <span>{slides[active].year}</span>
                  )}
                  {slides[active].tagline && (
                    <span className="hidden truncate italic text-white/50 sm:inline max-w-xs">
                      {slides[active].tagline}
                    </span>
                  )}
                </div>

                {/* Overview */}
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/60 line-clamp-2 sm:text-[15px]">
                  {slides[active].overview}
                </p>

                {/* CTAs */}
                <div className="mt-6 flex items-center gap-3">
                  <Link
                    href={
                      slides[active].mediaType === "tv"
                        ? `/series/${slides[active].id}`
                        : `/movies/${slides[active].id}`
                    }
                    className={cn(
                      "focus-ring flex items-center gap-2 px-5 py-2.5 rounded-lg",
                      "bg-white text-black",
                      "text-sm font-semibold",
                      "transition-all duration-150 hover:bg-white/90 active:scale-95",
                    )}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    View Details
                  </Link>
                  <WatchlistButton
                    mediaId={slides[active].id}
                    mediaType={slides[active].mediaType || "movie"}
                    title={slides[active].title}
                    posterPath={slides[active].posterPath}
                    releaseDate={slides[active].releaseDate || null}
                    voteAverage={slides[active].voteAverage || null}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slide indicators */}
        {slides.length > 1 && (
          <div className="absolute right-4 bottom-8 z-[3] flex gap-1.5 sm:right-6 sm:bottom-10">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  "focus-ring h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  i === active
                    ? "w-8 bg-white"
                    : "w-3 bg-white/30 hover:bg-white/50"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
