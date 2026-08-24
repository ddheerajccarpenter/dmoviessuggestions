import { Film } from "lucide-react";

interface MediaTrailerProps {
  trailer: any;
  title: string;
}

export function MediaTrailer({ trailer, title }: MediaTrailerProps) {
  if (!trailer) return null;

  return (
    <div className="space-y-3">
      <h2 className="font-semibold text-lg text-default sm:text-xl border-b border-accent pb-2 flex items-center gap-2">
        <Film className="h-4 w-4" />
        TRAILER
      </h2>
      <div className="relative aspect-video w-full overflow-hidden border border-border rounded-xl shadow-sm">
        <iframe
          src={`https://www.youtube.com/embed/${trailer.key}`}
          title={`${title} Trailer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      </div>
    </div>
  );
}
