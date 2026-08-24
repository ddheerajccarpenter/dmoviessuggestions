import Image from "next/image";

interface TopCastProps {
  credits: any[];
}

export function TopCast({ credits }: TopCastProps) {
  if (!credits || credits.length === 0) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-default">
        Top Cast
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {credits.map((actor) => (
          <div
            key={actor.id}
            className="flex flex-col items-center text-center group"
          >
            <div className="relative w-16 h-16 overflow-hidden mb-2 rounded-full bg-subtle ring-1 ring-black/[0.06] dark:ring-white/[0.06] group-hover:ring-accent transition-all">
              {actor.profile_path ? (
                <Image
                  src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                  alt={actor.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted text-xs">
                  N/A
                </div>
              )}
            </div>
            <span className="text-xs font-medium text-default truncate w-full">
              {actor.name}
            </span>
            <span className="text-[11px] text-muted truncate w-full">
              {actor.character}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
