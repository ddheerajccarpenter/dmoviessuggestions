"use client";

import { useRecentlyViewed } from "@/hooks/use-recently-viewed";
import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import { posterUrl } from "@/lib/image";
import { faStar, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { GlassButton } from "@/components/liquid-glass";
import { LiquidReveal } from "@/components/ui/liquid-reveal";

export function RecentlyViewedRow() {
  const { items, removeItem, clear } = useRecentlyViewed();
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    };
  }, []);

  if (!items.length) return null;

  const handleClearAll = () => {
    if (confirmTimerRef.current) {
      clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = null;
    }
    if (showClearConfirm) {
      clear();
      setShowClearConfirm(false);
    } else {
      setShowClearConfirm(true);
      confirmTimerRef.current = setTimeout(() => {
        setShowClearConfirm(false);
        confirmTimerRef.current = null;
      }, 3000);
    }
  };

  return (
    <LiquidReveal>
      <section>
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8 xl:px-12">
        {/* Header with Clear All */}
        <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-default tracking-tight sm:text-2xl">
              Recently Viewed
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              Continue where you left off
            </p>
          </div>
          <GlassButton
            type="button"
            size="sm"
            material={showClearConfirm ? "tinted" : "clear"}
            onClick={handleClearAll}
            icon={<FaIcon icon={faTrash} className="h-3.5 w-3.5" />}
            iconPosition="start"
            className={cn("min-h-11", showClearConfirm && "bg-red-600 text-white")}
          >
            {showClearConfirm ? "Confirm Clear All" : "Clear All"}
          </GlassButton>
        </div>

        {/* Scrollable row */}
        <div className="scroll-rail snap-x snap-mandatory flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none pb-4 pt-1">
          {items.map((item) => {
            const img = posterUrl(item.posterPath, "md");
            const href =
              item.mediaType === "tv"
                ? `/series/${item.id}`
                : `/movies/${item.id}`;

            return (
              <div
                key={`${item.mediaType}-${item.id}`}
                className="relative flex-shrink-0 snap-start w-[130px] sm:w-[155px] md:w-[170px] group"
              >
                {/* Remove button */}
                <GlassButton
                  type="button"
                  size="sm"
                  material="tinted"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeItem(item.id, item.mediaType);
                  }}
                  aria-label={`Remove ${item.title} from recently viewed`}
                  className={cn(
                    "absolute top-1 left-1 z-20",
                    "size-11 px-0 rounded-full shadow-md",
                    "bg-neutral-900/85 text-white",
                    "opacity-90 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 transition-opacity duration-150",
                    "hover:bg-red-600 focus:opacity-100"
                  )}
                >
                  <FaIcon icon={faXmark} className="size-3.5" />
                </GlassButton>

                <Link href={href} prefetch={false} className="block focus-ring">
                  <div
                    className={cn(
                      "relative aspect-[2/3] w-full overflow-hidden rounded-2xl shadow-card",
                      "ring-1 ring-black/[0.08] dark:ring-white/[0.10]",
                      "group-hover:ring-accent/45 group-hover:shadow-elevated transition-[box-shadow,border-color] duration-200"
                    )}
                  >
                    {img ? (
                      <MediaImage
                        src={img}
                        alt=""
                        fill
                        sizes="170px"
                        className="object-cover transition-transform duration-300 ease-[var(--ease-liquid-out)] group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full bg-subtle flex items-center justify-center text-xs text-muted">
                        N/A
                      </div>
                    )}

                    {/* Optical glass inner edge */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/25 dark:ring-white/15"
                    />
                  </div>

                  <div className="mt-2 space-y-0.5 px-0.5">
                    <h3 className="line-clamp-2 text-sm font-medium text-default leading-snug">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-muted tabular-nums">
                      {item.year && <span>{item.year}</span>}
                      {item.year && item.voteAverage != null && item.voteAverage > 0 && (
                        <span aria-hidden>·</span>
                      )}
                      {item.voteAverage != null && item.voteAverage > 0 && (
                        <span className="inline-flex items-center gap-1 font-medium text-default">
                          <FaIcon icon={faStar} className="size-3 text-amber-500" />
                          {item.voteAverage.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
      </section>
    </LiquidReveal>
  );
}
