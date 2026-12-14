import { faFilm } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassCard } from "@/components/liquid-glass";

interface MediaTrailerProps {
  trailer: { key: string; site: string; type: string } | undefined;
  title: string;
}

export function MediaTrailer({ trailer, title }: MediaTrailerProps) {
  if (!trailer) return null;

  return (
    <section id="trailer-section" className="space-y-4 scroll-mt-24">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FaIcon icon={faFilm} className="h-4 w-4 text-accent" />
          <h2 className="text-lg sm:text-xl font-bold text-default tracking-tight">
            Official Trailer
          </h2>
        </div>
        <span className="text-xs text-muted">{trailer.type}</span>
      </div>

      <GlassCard material="clear" className="p-2 rounded-3xl overflow-hidden">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${trailer.key}`}
            title={`${title} Trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        </div>
      </GlassCard>
    </section>
  );
}
