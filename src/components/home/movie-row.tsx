"use client";

import { useCardReturn } from "@/lib/use-card-return";
import { useRef, useCallback, useEffect, useState, type MouseEvent } from "react";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import { MovieCard, type MovieCardItem } from "./movie-card";
import { MovieRowSkeleton } from "./skeletons";
import { GlassButton } from "@/components/liquid-glass";
import { LiquidReveal } from "@/components/ui/liquid-reveal";
import { cn } from "@/lib/utils";

export function MovieRow({
  title,
  subtitle,
  items,
  loading = false,
}: {
  title: string;
  subtitle?: string;
  items: MovieCardItem[];
  loading?: boolean;
}) {
  const cardReturn = useCardReturn("row:" + title + ":" + !!items.length);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const syncScrollEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncScrollEdges();
    el.addEventListener("scroll", syncScrollEdges, { passive: true });
    const ro = new ResizeObserver(syncScrollEdges);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", syncScrollEdges);
      ro.disconnect();
    };
  }, [syncScrollEdges, items.length]);

  const scrollBy = useCallback((dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.85);
    el.scrollBy({
      left: dir === "left" ? -amount : amount,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, []);

  if (loading) return <MovieRowSkeleton />;
  if (!items.length) return null;

  return (
    <LiquidReveal>
      <section
        aria-label={title}
        className="group/row relative row-contain"
      >
        {/* Header */}
        <div className="mb-3.5 flex items-end justify-between px-4 sm:px-6 lg:px-8 xl:px-12 mx-auto max-w-page">
          <div>
            <h2 className="text-xl font-bold text-default tracking-tight sm:text-2xl">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-muted mt-0.5">{subtitle}</p>
            )}
          </div>
          <span className="text-xs text-faint hidden sm:inline font-medium tabular-nums">
            {items.length} titles
          </span>
        </div>

        {/* Scroller Container */}
        <div {...cardReturn} className="relative mx-auto max-w-page px-4 sm:px-6 lg:px-8 xl:px-12">
          <ScrollButton
            dir="left"
            disabled={!canScrollLeft}
            onClick={() => scrollBy("left")}
          />

          <div
            ref={scrollerRef}
            className={cn(
              "scroll-rail scrollbar-none flex snap-x snap-mandatory gap-3.5 sm:gap-4 overflow-x-auto",
              "pb-4 pt-1"
            )}
          >
            {items.map((item) => (
              <div
                key={`${item.mediaType}-${item.id}`}
                className="w-[145px] flex-shrink-0 snap-start sm:w-[175px] md:w-[195px] lg:w-[215px]"
              >
                <MovieCard item={item} />
              </div>
            ))}
          </div>

          <ScrollButton
            dir="right"
            disabled={!canScrollRight}
            onClick={() => scrollBy("right")}
          />
        </div>
      </section>
    </LiquidReveal>
  );
}

function ScrollButton({
  dir,
  disabled,
  onClick,
}: {
  dir: "left" | "right";
  disabled?: boolean;
  onClick: (e: MouseEvent<HTMLElement>) => void;
}) {
  if (disabled) return null;
  const icon = dir === "left" ? faChevronLeft : faChevronRight;
  return (
    <div
      className={cn(
        "absolute top-[42%] z-20 hidden -translate-y-1/2 lg:block transition-[opacity,transform] duration-200 ease-[var(--ease-liquid-out)] group-focus-within/row:opacity-100 group-focus-within/row:scale-100 group-focus-within/row:pointer-events-auto",
        dir === "left" ? "left-2 sm:left-4" : "right-2 sm:right-4",
        "opacity-0 scale-90 pointer-events-none group-hover/row:opacity-100 group-hover/row:scale-100 group-hover/row:pointer-events-auto"
      )}
    >
      <GlassButton
        type="button"
        material="clear"
        size="md"
        onClick={onClick}
        aria-label={`Scroll ${dir}`}
        className="h-11 w-11 px-0 rounded-full"
      >
        <FaIcon icon={icon} className="h-4 w-4" />
      </GlassButton>
    </div>
  );
}
