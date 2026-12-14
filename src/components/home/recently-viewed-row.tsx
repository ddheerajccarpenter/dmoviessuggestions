"use client";

import { useRecentlyViewed } from "@/hooks/use-recently-viewed";
import Link from "next/link";
import Image from "next/image";
import { posterUrl } from "@/lib/image";
import { faStar, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { GlassButton } from "@/components/liquid-glass";
import { LiquidReveal } from "@/components/ui/liquid-reveal";

export function RecentlyViewedRow() {
  const { items, removeItem, clear } = useRecentlyViewed();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  if (!items.length) return null;

  const handleClearAll = () => {
    if (showClearConfirm) {
      clear();
      setShowClearConfirm(false);
    } else {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 3000);
    }
  };

  return (
    <LiquidReveal>
      <section>
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8 xl:px-12">
        {/* Header with Clear All */}
        <div className="mb-3.5 flex items-end justify-between">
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
            className={showClearConfirm ? "bg-red-500/80 text-white" : ""}
          >
            {showClearConfirm ? "Confirm Clear All" : "Clear All"}
          </GlassButton>
        </div>

        {/* Scrollable row */}
        <div className="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none pb-4 pt-1">
          {items.map((item) => {
            const img = posterUrl(item.posterPath, "md");
            const href =
              item.mediaType === "tv"
                ? `/series/${item.id}`
                : `/movies/${item.id}`;

            return (
              <div
                key={`${item.mediaType}-${item.id}`}
                className="relative flex-shrink-0 w-[130px] sm:w-[155px] md:w-[170px] group"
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
                    "absolute -top-1.5 -right-1.5 z-20",
                    "h-6 w-6 px-0 rounded-full shadow-md",
                    "bg-neutral-900/85 text-white",
                    "opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150",
                    "hover:bg-red-600 focus:opacity-100"
                  )}
                >
                  <FaIcon icon={faXmark} className="h-2.5 w-2.5" />
                </GlassButton>

                <Link href={href} className="block focus-ring">
                  <div
                    className={cn(
                      "relative aspect-[2/3] w-full overflow-hidden rounded-2xl shadow-card",
                      "ring-1 ring-black/[0.08] dark:ring-white/[0.10]",
                      "group-hover:ring-accent/45 group-hover:shadow-elevated transition-[box-shadow,border-color] duration-200"
                    )}
                  >
                    {img ? (
                      <Image
                        src={img}
                        alt={item.title}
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

                    {/* Rating */}
                    {item.voteAverage != null && item.voteAverage > 0 && (
                      <div className="absolute top-2 right-2 z-10 flex items-center gap-1 tabular-nums px-2 py-0.5 rounded-full bg-black/65 border border-white/15 text-white text-[11px] font-semibold backdrop-blur-md">
                        <FaIcon icon={faStar} className="h-2.5 w-2.5 text-amber-400" />
                        {item.voteAverage.toFixed(1)}
                      </div>
                    )}
                  </div>

                  <div className="mt-2 space-y-0.5 px-0.5">
                    <h3 className="truncate text-sm font-medium text-default leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted">{item.year ?? ""}</p>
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
