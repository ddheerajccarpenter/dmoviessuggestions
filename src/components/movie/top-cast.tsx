import Image from "next/image";
import { faUsers } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

interface TopCastProps {
  credits: CastMember[];
}

export function TopCast({ credits }: TopCastProps) {
  if (!credits || credits.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FaIcon icon={faUsers} className="h-4 w-4 text-accent" />
          <h2 className="text-lg sm:text-xl font-bold text-default tracking-tight">
            Top Cast
          </h2>
        </div>
        <span className="text-xs text-muted">{credits.length} billed</span>
      </div>

      <div className="flex gap-3.5 overflow-x-auto scrollbar-none scroll-rail pb-2 pt-0.5">
        {credits.map((actor) => (
          <div
            key={actor.id}
            className="w-28 sm:w-32 flex-shrink-0 group space-y-2"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-subtle ring-1 ring-black/10 dark:ring-white/15 group-hover:ring-accent/50 transition-[box-shadow,border-color] duration-200 shadow-card">
              {actor.profile_path ? (
                <Image
                  src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                  alt={actor.name}
                  fill
                  sizes="(max-width: 640px) 112px, 128px"
                  className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full grid place-items-center text-muted text-xs font-medium">
                  {actor.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </div>
              )}
            </div>
            <div className="px-0.5 space-y-0.5">
              <p className="text-xs font-semibold text-default line-clamp-2 leading-snug">
                {actor.name}
              </p>
              <p className="text-[11px] text-muted line-clamp-2 leading-snug">
                {actor.character || "Cast"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
