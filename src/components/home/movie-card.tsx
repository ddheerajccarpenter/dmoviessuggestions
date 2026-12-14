import Link from "next/link";
import Image from "next/image";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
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
  const img = posterUrl(item.posterPath, "md");
  const href = item.mediaType === "tv" ? `/series/${item.id}` : `/movies/${item.id}`;

  return (
    <Link href={href} className="block focus-ring group">
      <article
        className={cn(
          "relative w-full cursor-pointer gpu-layer",
          "transition-transform duration-200 ease-[var(--ease-liquid-out)]",
          "hover:-translate-y-0.5",
          className
        )}
      >
        {/* Poster with optical glass inner edge rim */}
        <div
          className={cn(
            "relative aspect-[2/3] w-full overflow-hidden",
            "bg-subtle rounded-2xl shadow-card",
            "ring-1 ring-black/[0.08] dark:ring-white/[0.10]",
            "group-hover:ring-accent/45 group-hover:shadow-elevated transition-[box-shadow,border-color] duration-200"
          )}
        >
          {img ? (
            <Image
              src={img}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 215px"
              priority={priority}
              className={cn(
                "object-cover transition-transform duration-300 ease-[var(--ease-liquid-out)]",
                "group-hover:scale-[1.03]"
              )}
            />
          ) : (
            <div className="grid h-full place-items-center text-muted">
              <span className="text-xs font-medium">No Image</span>
            </div>
          )}

          {/* Subtle frosted glass inner edge bezel */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/25 dark:ring-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
          />

          {/* Series pill indicator */}
          {item.mediaType === "tv" && (
            <div className="absolute top-2 left-2 z-10 rounded-full bg-black/60 border border-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/95 backdrop-blur-md">
              Series
            </div>
          )}

          {/* Frosted rating pill */}
          {item.voteAverage != null && item.voteAverage > 0 && (
            <div
              className={cn(
                "absolute top-2 right-2 z-10 flex items-center gap-1 tabular-nums",
                "px-2 py-0.5 rounded-full text-[11px] font-semibold",
                "bg-black/65 text-white border border-white/15 backdrop-blur-md shadow-sm"
              )}
            >
              <FaIcon icon={faStar} className="h-2.5 w-2.5 text-amber-400" />
              {item.voteAverage.toFixed(1)}
            </div>
          )}
        </div>

        {/* Card footer */}
        <div className="mt-2.5 space-y-0.5 px-0.5">
          <h3 className="truncate text-sm font-medium text-default leading-snug group-hover:text-accent transition-colors duration-150">
            {item.title}
          </h3>
          <p className="text-xs text-muted tabular-nums">
            {item.year ?? (item.mediaType === "tv" ? "TV Series" : "")}
          </p>
        </div>
      </article>
    </Link>
  );
}
