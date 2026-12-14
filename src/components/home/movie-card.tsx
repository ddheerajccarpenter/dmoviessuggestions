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
          "transition-transform duration-200 ease-out",
          "hover:-translate-y-1",
          className
        )}
      >
        {/* Poster */}
        <div
          className={cn(
            "relative aspect-[2/3] w-full overflow-hidden",
            "bg-subtle rounded-xl shadow-card",
            "ring-1 ring-black/[0.06] dark:ring-white/[0.06]",
            "group-hover:ring-accent/40 group-hover:shadow-elevated transition-all duration-200"
          )}
        >
          {img ? (
            <Image
              src={img}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 180px"
              priority={priority}
              className={cn(
                "object-cover transition-transform duration-300 ease-out",
                "group-hover:scale-[1.03]"
              )}
            />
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
                "bg-black/75 text-white backdrop-blur-sm shadow-sm"
              )}
            >
              <FaIcon icon={faStar} className="h-2.5 w-2.5 text-amber-400" />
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
