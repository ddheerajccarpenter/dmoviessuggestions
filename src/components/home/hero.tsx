"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import { faChevronLeft, faChevronRight, faPause, faPlay, faStar } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import type { HeroSlide } from "@/types/movie";
import { backdropUrl, posterUrl } from "@/lib/image";
import { WatchlistButton } from "@/components/movie/watchlist-button";
import { BannerGlassEdge } from "@/components/ui/banner-glass-edge";
import { useGlobalSearch } from "@/components/layout/global-search";
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
} from "@/components/liquid-glass";
import { GlassPill } from "@/components/ui/glass-pill";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 7000;

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const decoded = useRef(new Set<number>());
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [preload, setPreload] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);
  const { isOpen } = useGlobalSearch();
  const count = slides.length;
  const active = index < count ? index : 0;

  useEffect(() => {
    decoded.current.clear();
  }, [slides]);

  useEffect(() => {
    const el = section.current;
    if (!el || count < 2) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setPaused(motion.matches);
    updateMotion();
    let inView = false;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateVisibility();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", updateVisibility);
    motion.addEventListener("change", updateMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      motion.removeEventListener("change", updateMotion);
    };
  }, [count]);

  useEffect(() => {
    if (!visible || paused || hovered || pickerOpen || isOpen || count < 2) return;
    const next = (active + 1) % count;
    const warmup = setTimeout(() => setPreload(next), AUTOPLAY_MS - 3000);
    // Never replace a loaded slide with an undecoded black frame.
    let advance: ReturnType<typeof setTimeout>;
    let nextIndex = next;
    const advanceWhenReady = () => {
      if (decoded.current.has(nextIndex)) {
        setIndex(nextIndex);
        return;
      }
      nextIndex = (nextIndex + 1) % count;
      if (nextIndex === active) nextIndex = next;
      setPreload(nextIndex);
      advance = setTimeout(advanceWhenReady, 3000);
    };
    advance = setTimeout(advanceWhenReady, AUTOPLAY_MS);
    return () => {
      clearTimeout(warmup);
      clearTimeout(advance);
    };
  }, [active, count, visible, paused, hovered, pickerOpen, isOpen]);

  if (!count) return null;
  const current = slides[active];
  const href = current.mediaType === "tv" ? `/series/${current.id}` : `/movies/${current.id}`;
  function selectSlide(i: number) {
    setPaused(true);
    setIndex((i + count) % count);
  }

  return (
    <section
      ref={section}
      aria-roledescription="carousel"
      aria-label="Featured recommendations"
      onPointerDown={() => setPaused(true)}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (!event.target.closest("[data-playback]")) setPaused(true);
      }}
    >
      <BannerGlassEdge>
        <div className="hero-frame relative flex w-full flex-col justify-end">
          {slides.map((slide, i) => {
            if (i !== active && i !== preload) return null;
            const poster = posterUrl(slide.posterPath, "xl");
            const img = backdropUrl(slide.backdropPath, "lg") ?? poster;
            return img && (
              <MediaImage
                key={`${slide.mediaType}-${slide.id}`}
                src={img}
                onLoad={event => {
                  const image = event.currentTarget;
                  void image.decode().then(() => decoded.current.add(i)).catch(() => {
                    if (image.naturalWidth) decoded.current.add(i);
                  });
                }}
                loading={i === 0 && i === active ? undefined : "eager"}
                fallbackSrc={poster}
                alt=""
                fill
                priority={i === 0 && i === active}
                sizes="(max-width: 1536px) 100vw, 1440px"
                className={cn(
                  "object-cover transition-opacity duration-300",
                  !slide.backdropPath && "object-[50%_28%]",
                  i !== active && "opacity-0"
                )}
              />
            );
          })}
          <div aria-hidden className="hero-shade pointer-events-none absolute inset-0" />

          {count > 1 && (
            <div className="relative z-10 mb-auto flex items-center justify-end p-3 sm:p-5">
              <GlassButtonGroup
                size="sm"
                material="clear"
                aria-label="Featured slides"
              >
                <GlassButtonGroupItem
                  aria-label={paused ? "Play featured slides" : "Pause featured slides"}
                  data-playback=""
                  onClick={() => {
                    setHovered(false);
                    setPaused(!paused);
                  }}
                  className="min-h-11 px-3 text-white"
                >
                  <FaIcon icon={paused ? faPlay : faPause} className="size-3" />
                </GlassButtonGroupItem>

                <GlassButtonGroupItem
                  aria-label="Previous featured title"
                  onClick={() => selectSlide(active - 1)}
                  className="min-h-11 px-3 text-white"
                >
                  <FaIcon icon={faChevronLeft} className="size-3" />
                </GlassButtonGroupItem>

                <span className="inline-flex items-center px-2.5 text-xs font-semibold tabular-nums text-white sm:hidden">
                  {active + 1} / {count}
                </span>

                {slides.map((slide, i) => (
                  <GlassButtonGroupItem
                    key={`${slide.mediaType}-${slide.id}`}
                    aria-label={`Go to slide ${i + 1}: ${slide.title}`}
                    aria-current={i === active ? "true" : undefined}
                    onClick={() => selectSlide(i)}
                    className={cn(
                      "hidden sm:inline-flex min-h-11 min-w-11 px-2.5 text-xs tabular-nums",
                      i === active ? "bg-white/25 text-white font-bold" : "text-white/70"
                    )}
                  >
                    {i + 1}
                  </GlassButtonGroupItem>
                ))}

                <GlassButtonGroupItem
                  aria-label="Next featured title"
                  onClick={() => selectSlide(active + 1)}
                  className="min-h-11 px-3 text-white"
                >
                  <FaIcon icon={faChevronRight} className="size-3" />
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </div>
          )}

          <div className="relative z-10 max-w-2xl space-y-3 p-4 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white">
              <GlassPill
                surface="glass"
                material="tinted"
                className="bg-amber-500 text-black text-[11px] font-bold px-3 py-1 shadow-sm"
              >
                Featured Pick
              </GlassPill>
              {current.genres?.slice(0, 3).map((genre, i) => (
                <GlassButton
                  key={genre}
                  asChild
                  size="sm"
                  material="tinted"
                  pull={false}
                  className={cn(
                    "relative h-8 px-3 text-xs font-medium bg-black/55 text-white border border-white/20 after:absolute after:-inset-y-2 after:inset-x-0 after:content-['']",
                    i === 2 && "hidden sm:inline-flex"
                  )}
                >
                  <Link href={`/search?q=${encodeURIComponent(genre)}`} prefetch={false}>
                    {genre}
                  </Link>
                </GlassButton>
              ))}
            </div>
            <h1 aria-live={paused ? "polite" : "off"} className="[overflow-wrap:anywhere] text-3xl leading-[1.08] font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {current.title}
            </h1>
            <div className="flex items-center gap-3.5 text-sm font-medium text-white/90 tabular-nums">
              {current.voteAverage != null && current.voteAverage > 0 && (
                <GlassPill
                  smoked
                  blur={6}
                  className="gap-1.5 px-2.5 py-0.5 text-xs font-semibold text-amber-300"
                >
                  <FaIcon icon={faStar} className="size-3.5 text-amber-400" />
                  {current.voteAverage.toFixed(1)}
                </GlassPill>
              )}
              {current.year && <span>{current.year}</span>}
              {current.tagline && <span className="hidden max-w-sm truncate italic sm:inline">{current.tagline}</span>}
            </div>
            {current.overview && (
              <p className="line-clamp-2 max-w-xl text-sm leading-relaxed text-white/90 sm:text-[15px]">{current.overview}</p>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-1.5 sm:gap-3">
              <GlassButton
                asChild
                material="tinted"
                className="bg-white text-black font-semibold"
                icon={<FaIcon icon={faPlay} className="size-3.5" />}
                iconPosition="start"
              >
                <Link href={href} prefetch={false}>
                  View Details
                </Link>
              </GlassButton>
              <WatchlistButton
                compact
                onPickerChange={setPickerOpen}
                mediaId={current.id}
                mediaType={current.mediaType || "movie"}
                title={current.title}
                posterPath={current.posterPath}
                releaseDate={current.releaseDate || null}
                voteAverage={current.voteAverage || null}
                className="min-h-11 bg-black/55! text-white! border-white/25! data-[glass-tone=light]:text-neutral-900!"
              />
            </div>
          </div>
        </div>
      </BannerGlassEdge>
    </section>
  );
}
