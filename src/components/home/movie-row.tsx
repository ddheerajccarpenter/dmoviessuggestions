"use client";

import { useRef, useState, useCallback, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MediaItem } from "@/types/movie";
import { MovieCard } from "./movie-card";
import { MovieRowSkeleton } from "./skeletons";
import { cn } from "@/lib/utils";

export function MovieRow({
  title,
  subtitle,
  items,
  loading = false,
}: {
  title: string;
  subtitle?: string;
  items: MediaItem[];
  loading?: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const scrollBy = useCallback((dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.85);
    el.scrollBy({
      left: dir === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }, []);

  if (loading) return <MovieRowSkeleton />;
  if (!items.length) return null;

  return (
    <section
      className="group/row relative row-contain"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Header */}
      <div className="mb-4 flex items-end justify-between px-4 sm:px-6 mx-auto max-w-page">
        <div>
          <h2 className="text-lg font-semibold text-default sm:text-xl">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-muted mt-0.5">{subtitle}</p>
          )}
        </div>
        <span className="text-xs text-faint hidden sm:inline">
          {items.length} titles
        </span>
      </div>

      {/* Scroller */}
      <div className="relative">
        <ScrollButton
          dir="left"
          visible={hovered}
          onClick={() => scrollBy("left")}
        />

        <div
          ref={scrollerRef}
          className={cn(
            "scroll-rail scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto",
            "px-4 pb-2 sm:gap-4 sm:px-6"
          )}
        >
          {items.map((item, i) => (
            <div
              key={item.id}
              className="w-[140px] flex-shrink-0 snap-start sm:w-[165px] lg:w-[180px]"
            >
              <MovieCard item={item} priority={i < 4} />
            </div>
          ))}
        </div>

        <ScrollButton
          dir="right"
          visible={hovered}
          onClick={() => scrollBy("right")}
        />
      </div>
    </section>
  );
}

function ScrollButton({
  dir,
  visible,
  onClick,
}: {
  dir: "left" | "right";
  visible: boolean;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
}) {
  const Icon = dir === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Scroll ${dir}`}
      className={cn(
        "focus-ring absolute top-1/2 z-10 hidden -translate-y-1/2",
        "grid h-10 w-10 place-items-center gpu-layer",
        "rounded-full bg-elevated/95 backdrop-blur-md text-default shadow-card border border-default",
        "transition-all duration-200",
        dir === "left" ? "left-2" : "right-2",
        "lg:grid",
        visible
          ? "opacity-100 scale-100"
          : "opacity-0 scale-90 pointer-events-none",
        "hover:bg-surface-hover active:scale-95"
      )}
    >
      <Icon className="h-5 w-5" strokeWidth={2} />
    </button>
  );
}
