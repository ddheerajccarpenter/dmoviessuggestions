"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import type { MediaItem } from "@/types/movie";
import { posterUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

export function MovieCard({
  item,
  className,
  priority = false,
}: {
  item: MediaItem;
  className?: string;
  priority?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const img = posterUrl(item.posterPath, "md");
  const href = item.mediaType === "tv" ? `/series/${item.id}` : `/movies/${item.id}`;

  return (
    <Link href={href} className="block focus-ring group">
      <article
        className={cn(
          "relative w-full cursor-pointer",
          "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "hover:-translate-y-1 hover:shadow-card",
          className
        )}
      >
        {/* Poster */}
        <div
          className={cn(
            "relative aspect-[2/3] w-full overflow-hidden",
            "bg-subtle rounded-xl",
            "ring-1 ring-black/[0.06] dark:ring-white/[0.06]",
            "group-hover:ring-accent/40 transition-all duration-300"
          )}
        >
          {img ? (
            <>
              {!loaded && <div className="skeleton absolute inset-0 z-0" />}
              <Image
                src={img}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 180px"
                priority={priority}
                onLoad={() => setLoaded(true)}
                className={cn(
                  "object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  "group-hover:scale-[1.03]",
                  loaded ? "opacity-100" : "opacity-0"
                )}
              />
            </>
          ) : (
            <div className="grid h-full place-items-center text-muted">
              <span className="text-xs font-medium">No Image</span>
            </div>
          )}

          {/* Rating badge */}
          {item.voteAverage != null && item.voteAverage > 0 && (
            <div
              className={cn(
                "absolute top-2 right-2 z-10 flex items-center gap-1",
                "px-1.5 py-0.5 rounded-md text-xs font-semibold",
                "bg-black/70 text-white backdrop-blur-sm"
              )}
            >
              <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
              {item.voteAverage.toFixed(1)}
            </div>
          )}
        </div>

        {/* Card footer */}
        <div className="mt-2.5 space-y-0.5 px-0.5">
          <h3 className="truncate text-sm font-medium text-default leading-snug">
            {item.title}
          </h3>
          <p className="text-xs text-muted">
            {item.year ?? (item.mediaType === "tv" ? "TV Series" : "")}
          </p>
        </div>
      </article>
    </Link>
  );
}
