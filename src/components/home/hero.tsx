"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, Star } from "lucide-react";
import type { HeroSlide } from "@/types/movie";
import { backdropUrl } from "@/lib/image";
import { WatchlistButton } from "@/components/movie/watchlist-button";
import {
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
} from "@/components/liquid-glass";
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

  const current = slides[active];
  const detailHref =
    current.mediaType === "tv" ? `/series/${current.id}` : `/movies/${current.id}`;

  return (
    <section
      className="relative w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured recommendations"
    >
      <div className="relative h-[440px] sm:h-[500px] lg:h-[580px] w-full">
        {/* Stacked backdrop images */}
        {slides.map((slide, i) => {
          const img = backdropUrl(slide.backdropPath, "lg");
          if (!img) return null;
          return (
            <div
              key={`${slide.mediaType}-${slide.id}`}
              className={cn(
                "absolute inset-0 transition-opacity duration-700 ease-out",
                i === active
                  ? "opacity-100 z-[1]"
                  : "opacity-0 z-0 pointer-events-none"
              )}
              aria-hidden={i !== active}
            >
              <Image
                src={img}
                alt={slide.title}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-top sm:object-center"
              />
            </div>
          );
        })}

        {/* Gradient Scrims */}
        <div
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, var(--bg) 0%, color-mix(in srgb, var(--bg) 85%, transparent) 22%, color-mix(in srgb, var(--bg) 40%, transparent) 55%, transparent 100%), linear-gradient(to right, color-mix(in srgb, var(--bg) 95%, transparent) 0%, color-mix(in srgb, var(--bg) 60%, transparent) 38%, transparent 75%)",
          }}
        />

        {/* Content Container */}
        <div className="absolute inset-x-0 bottom-0 z-[3] px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="mx-auto max-w-page pb-8 sm:pb-12">
            <div className="max-w-2xl">
              <div key={active} className="fade-in-up space-y-3">
                {/* Featured Liquid Glass Badge + Genres */}
                <div className="flex flex-wrap items-center gap-2">
                  <GlassBadge
                    speed={0.35}
                    className="bg-amber-500/90 text-black text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                  >
                    Featured Pick
                  </GlassBadge>
                  {current.genres?.slice(0, 3).map((g) => (
                    <span
                      key={g}
                      className="rounded-full bg-white/15 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm ring-1 ring-white/20"
                    >
                      {g}
                    </span>
                  ))}
                </div>

                {/* Title */}
                <h1 className="text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl leading-[1.08] tracking-tight drop-shadow-md">
                  {current.title}
                </h1>

                {/* Metadata */}
                <div className="flex items-center gap-3.5 text-sm font-medium text-white/80">
                  {current.voteAverage != null && (
                    <span className="flex items-center gap-1 text-amber-300">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {current.voteAverage.toFixed(1)}
                    </span>
                  )}
                  {current.year && <span>{current.year}</span>}
                  {current.tagline && (
                    <span className="hidden truncate italic text-white/60 sm:inline max-w-sm">
                      &ldquo;{current.tagline}&rdquo;
                    </span>
                  )}
                </div>

                {/* Overview */}
                <p className="max-w-xl text-sm leading-relaxed text-white/75 line-clamp-2 sm:text-[15px]">
                  {current.overview}
                </p>

                {/* Actions */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <GlassButton
                    asChild
                    material="tinted"
                    className="bg-white text-black"
                    icon={<Play className="h-4 w-4 fill-current" />}
                    iconPosition="start"
                  >
                    <Link href={detailHref}>View Details</Link>
                  </GlassButton>
                  <WatchlistButton
                    mediaId={current.id}
                    mediaType={current.mediaType || "movie"}
                    title={current.title}
                    posterPath={current.posterPath}
                    releaseDate={current.releaseDate || null}
                    voteAverage={current.voteAverage || null}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slide Indicators */}
        {slides.length > 1 && (
          <div className="absolute right-4 bottom-8 z-[3] sm:right-8 sm:bottom-12">
            <GlassButtonGroup
              size="sm"
              material="clear"
              aria-label="Hero slides"
            >
              {slides.map((s, i) => (
                <GlassButtonGroupItem
                  key={`${s.mediaType}-${s.id}`}
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={cn(
                    "px-2.5 text-xs",
                    i === active ? "text-white font-bold" : "text-white/55"
                  )}
                >
                  {i + 1}
                </GlassButtonGroupItem>
              ))}
            </GlassButtonGroup>
          </div>
        )}
      </div>
    </section>
  );
}
