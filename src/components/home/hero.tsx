"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  faChevronLeft,
  faChevronRight,
  faPlay,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import type { HeroSlide } from "@/types/movie";
import { backdropUrl } from "@/lib/image";
import { WatchlistButton } from "@/components/movie/watchlist-button";
import { BannerGlassEdge } from "@/components/ui/banner-glass-edge";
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
  const prev = useCallback(
    () => setActive((i) => (i - 1 + slides.length) % slides.length),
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
      className="relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured recommendations"
    >
      <BannerGlassEdge>
        <div className="relative h-[430px] sm:h-[490px] lg:h-[560px] w-full">
          {/* Stacked backdrop images */}
          {slides.map((slide, i) => {
            const img = backdropUrl(slide.backdropPath, "lg");
            if (!img) return null;
            return (
              <div
                key={`${slide.mediaType}-${slide.id}`}
                className={cn(
                  "absolute inset-0 transition-all duration-700 ease-[var(--ease-liquid-out)]",
                  i === active
                    ? "opacity-100 scale-100 z-[1]"
                    : "opacity-0 scale-[1.02] z-0 pointer-events-none"
                )}
                aria-hidden={i !== active}
              >
                <Image
                  src={img}
                  alt={slide.title}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 1536px) 100vw, 1500px"
                  className="object-cover object-top sm:object-center"
                />
              </div>
            );
          })}

          {/* Warm cinema legibility scrims inside the glass bezel */}
          <div
            className="absolute inset-0 z-[2] pointer-events-none"
            style={{
              background:
                "linear-gradient(to top, rgba(13,11,9,0.92) 0%, rgba(13,11,9,0.62) 34%, rgba(13,11,9,0.24) 64%, rgba(13,11,9,0.10) 100%), linear-gradient(to right, rgba(13,11,9,0.88) 0%, rgba(13,11,9,0.52) 44%, transparent 78%)",
            }}
          />

          {/* Slide Foreground Content */}
          <div className="absolute inset-x-0 bottom-0 z-[3] p-5 sm:p-8 lg:p-10">
            <div className="max-w-2xl">
              <div key={active} className="space-y-3">
                {/* Featured Liquid Glass Badge + Genres */}
                <div
                  className="flex flex-wrap items-center gap-2 liquid-rise"
                  style={{ "--d": "0.02s" } as React.CSSProperties}
                >
                  <GlassBadge
                    speed={0.35}
                    className="bg-amber-500/90 text-black text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                  >
                    Featured Pick
                  </GlassBadge>
                  {current.genres?.slice(0, 3).map((g) => (
                    <span
                      key={g}
                      className="rounded-full bg-white/12 backdrop-blur-md px-2.5 py-0.5 text-xs font-medium text-white/90 ring-1 ring-white/20"
                    >
                      {g}
                    </span>
                  ))}
                </div>

                {/* Title with signature liquid-wipe gradient reveal */}
                <h1
                  className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl leading-[1.08] tracking-tight drop-shadow-sm liquid-wipe"
                  style={{ "--d": "0.04s" } as React.CSSProperties}
                >
                  {current.title}
                </h1>

                {/* Metadata */}
                <div
                  className="flex items-center gap-3.5 text-sm font-medium text-white/80 liquid-rise tabular-nums"
                  style={{ "--d": "0.10s" } as React.CSSProperties}
                >
                  {current.voteAverage != null && (
                    <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
                      <FaIcon icon={faStar} className="h-3.5 w-3.5 text-amber-400" />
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
                <p
                  className="max-w-xl text-sm leading-relaxed text-white/80 line-clamp-2 sm:text-[15px] liquid-rise"
                  style={{ "--d": "0.15s" } as React.CSSProperties}
                >
                  {current.overview}
                </p>

                {/* Actions */}
                <div
                  className="pt-1.5 flex flex-wrap items-center gap-2.5 sm:gap-3 liquid-rise"
                  style={{ "--d": "0.20s" } as React.CSSProperties}
                >
                  <GlassButton
                    asChild
                    material="tinted"
                    className="bg-white text-black"
                    icon={<FaIcon icon={faPlay} className="h-3.5 w-3.5" />}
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
                    className="bg-white/14 !text-white data-[glass-tone=light]:!text-white border-white/25 hover:bg-white/22"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Slide HUD — top-right on phones, bottom-right on tablet/desktop */}
          {slides.length > 1 && (
            <div className="absolute right-4 top-4 sm:top-auto sm:right-6 sm:bottom-8 lg:right-8 lg:bottom-10 z-[3] flex items-center gap-2">
              <GlassButton
                type="button"
                size="sm"
                material="clear"
                onClick={prev}
                aria-label="Previous featured title"
                className="hidden sm:inline-flex h-8 w-8 px-0 rounded-full text-white bg-black/35 border-white/20 hover:bg-black/55"
              >
                <FaIcon icon={faChevronLeft} className="h-3 w-3" />
              </GlassButton>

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
                      "px-2.5 text-xs tabular-nums",
                      i === active ? "text-white font-bold" : "text-white/55"
                    )}
                  >
                    {i + 1}
                  </GlassButtonGroupItem>
                ))}
              </GlassButtonGroup>

              <GlassButton
                type="button"
                size="sm"
                material="clear"
                onClick={next}
                aria-label="Next featured title"
                className="hidden sm:inline-flex h-8 w-8 px-0 rounded-full text-white bg-black/35 border-white/20 hover:bg-black/55"
              >
                <FaIcon icon={faChevronRight} className="h-3 w-3" />
              </GlassButton>
            </div>
          )}
        </div>
      </BannerGlassEdge>
    </section>
  );
}
