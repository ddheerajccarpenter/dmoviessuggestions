"use client";

import { useState } from "react";
import { faArrowUpRightFromSquare, faFilm, faPlay } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassButton, GlassCard } from "@/components/liquid-glass";

interface MediaTrailerProps {
  trailer: { key: string; site: string; type: string } | undefined;
  title: string;
}

export function MediaTrailer({ trailer, title }: MediaTrailerProps) {
  const [playing, setPlaying] = useState(false);

  if (!trailer) return null;

  const isYouTube = !trailer.site || trailer.site === "YouTube";
  const thumbUrl = isYouTube
    ? `https://i.ytimg.com/vi/${trailer.key}/hqdefault.jpg`
    : null;
  const watchUrl = isYouTube
    ? `https://www.youtube.com/watch?v=${trailer.key}`
    : null;

  return (
    <section id="trailer-section" className="space-y-4 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FaIcon icon={faFilm} className="h-4 w-4 text-accent" />
          <h2 className="text-lg sm:text-xl font-bold text-default tracking-tight">
            {trailer.type === "Teaser" ? "Official Teaser" : "Official Trailer"}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">{trailer.type}</span>
          {watchUrl && (
            <GlassButton
              asChild
              size="sm"
              material="clear"
              icon={<FaIcon icon={faArrowUpRightFromSquare} className="h-3 w-3" />}
              iconPosition="end"
              className="relative h-9 px-3 text-xs after:absolute after:-inset-1 after:content-['']"
            >
              <a href={watchUrl} target="_blank" rel="noopener noreferrer">
                YouTube
              </a>
            </GlassButton>
          )}
        </div>
      </div>

      <GlassCard material="clear" className="p-2 rounded-3xl overflow-hidden">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-neutral-950">
          {playing ? (
            <iframe
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`}
              title={`${title} ${trailer.type || "Trailer"}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          ) : (
            <div className="relative flex h-full w-full items-center justify-center">
              {thumbUrl && (
                <img
                  src={thumbUrl}
                  alt={`${title} trailer thumbnail`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-85"
                />
              )}
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20"
              />
              <GlassButton
                type="button"
                size="lg"
                material="tinted"
                onClick={() => setPlaying(true)}
                aria-label={`Play ${title} ${trailer.type || "Trailer"}`}
                icon={<FaIcon icon={faPlay} className="h-4 w-4" />}
                iconPosition="start"
                className="relative z-10 min-h-12 bg-white text-neutral-950 font-semibold shadow-elevated"
              >
                Play {trailer.type || "Trailer"}
              </GlassButton>
            </div>
          )}
        </div>
      </GlassCard>
    </section>
  );
}
