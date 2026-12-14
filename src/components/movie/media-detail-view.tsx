import type { CSSProperties } from "react";
import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import {
  faArrowUpRightFromSquare,
  faCalendar,
  faClock,
  faGlobe,
  faLayerGroup,
  faStar,
  faTv,
} from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import { BannerGlassEdge } from "@/components/ui/banner-glass-edge";
import { LiquidReveal } from "@/components/ui/liquid-reveal";
import { backdropUrl, posterUrl } from "@/lib/image";
import type { MediaItem } from "@/types/movie";
import type { WatchOffers } from "@/lib/tmdb";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { GlassPill } from "@/components/ui/glass-pill";
import { MovieRow } from "@/components/home";
import { WatchlistButton } from "./watchlist-button";
import { TrackView } from "./track-view";
import { TopCast } from "./top-cast";
import { MediaTrailer } from "./media-trailer";
import { DetailActionButtons, DetailBackButton } from "./detail-actions";

const LANG_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  ko: "Korean",
  ja: "Japanese",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  zh: "Chinese",
  ta: "Tamil",
  te: "Telugu",
  ml: "Malayalam",
};

function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function formatDate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export interface MediaDetailData {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  tagline?: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  year: string | null;
  voteAverage: number | null;
  voteCount?: number | null;
  runtime?: number | null;
  status?: string;
  originalLanguage?: string;
  genres: string[];
  director?: string | null;
  creator?: string | null;
  seasons?: number;
  episodes?: number;
}

export function MediaDetailView({
  media,
  credits,
  trailer,
  watchOffers,
  similar,
}: {
  media: MediaDetailData;
  credits: {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
  }[];
  trailer: { key: string; site: string; type: string } | undefined;
  watchOffers: WatchOffers;
  similar: MediaItem[];
}) {
  const backdrop = backdropUrl(media.backdropPath, "lg") || posterUrl(media.posterPath, "lg");
  const poster = posterUrl(media.posterPath, "md");
  const formattedRuntime = formatRuntime(media.runtime);
  const formattedDate = formatDate(media.releaseDate);
  const languageLabel = media.originalLanguage
    ? LANG_NAMES[media.originalLanguage] || media.originalLanguage.toUpperCase()
    : null;
  const isUpcoming =
    media.status &&
    !["Released", "Returning Series", "Ended"].includes(media.status);

  const facts: { label: string; value: string }[] = [
    {
      label: "Format",
      value: media.mediaType === "tv" ? "TV Series" : "Feature Film",
    },
    ...(media.status ? [{ label: "Status", value: media.status }] : []),
    ...(formattedDate ? [{ label: "Release Date", value: formattedDate }] : []),
    ...(media.mediaType === "tv" && media.seasons
      ? [
          {
            label: "Run",
            value: `${media.seasons} ${
              media.seasons === 1 ? "Season" : "Seasons"
            }${media.episodes ? ` · ${media.episodes} eps` : ""}`,
          },
        ]
      : formattedRuntime
        ? [{ label: "Runtime", value: formattedRuntime }]
        : []),
    ...(languageLabel ? [{ label: "Language", value: languageLabel }] : []),
    ...(media.director
      ? [{ label: "Director", value: media.director }]
      : media.creator
        ? [{ label: "Created By", value: media.creator }]
        : []),
  ];

  const modeLabel =
    watchOffers.mode === "stream"
      ? "Available to Stream"
      : watchOffers.mode === "rent"
        ? "Available to Rent"
        : watchOffers.mode === "buy"
          ? "Available to Buy"
          : null;

  return (
    <div className="flex flex-col gap-10 sm:gap-12 pb-12">
      <TrackView
        id={media.id}
        mediaType={media.mediaType}
        title={media.title}
        posterPath={media.posterPath}
        year={media.year}
        voteAverage={media.voteAverage}
      />

      {/* Cinematic Hero inside Liquid Glass Edge Frame */}
      <BannerGlassEdge>
        <section className="relative w-full min-h-[410px] sm:min-h-[470px] lg:min-h-[540px] flex flex-col justify-between overflow-hidden">
          {backdrop ? (
            <MediaImage
              src={backdrop}
              fallbackSrc={posterUrl(media.posterPath, "lg")}
              alt=""
              fill
              priority
              sizes="(max-width: 1536px) 100vw, 1500px"
              className="object-cover object-top sm:object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-950" />
          )}

          {/* Cinematic dark gradient scrims for crisp readability in both themes */}
          <div
            className="absolute inset-0 z-[1] pointer-events-none"
            style={{
              background:
                "linear-gradient(to top, rgba(13,11,9,0.94) 0%, rgba(13,11,9,0.68) 38%, rgba(13,11,9,0.34) 68%, rgba(13,11,9,0.14) 100%), linear-gradient(to right, rgba(13,11,9,0.90) 0%, rgba(13,11,9,0.54) 45%, transparent 82%)",
            }}
          />

          {/* Top Back Navigation */}
          <div className="relative z-[3] w-full px-5 sm:px-8 pt-5 sm:pt-7">
            <DetailBackButton />
          </div>

          {/* Hero Foreground Content */}
          <div className="relative z-[3] w-full px-5 sm:px-8 pb-7 sm:pb-10 pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-7">
              {/* Poster (visible on both mobile & desktop) */}
              {poster && (
                <div className="relative w-24 text-white sm:w-36 md:w-44 aspect-[2/3] flex-shrink-0 overflow-hidden rounded-2xl shadow-elevated ring-1 ring-white/25 bg-neutral-900 liquid-rise">
                  <MediaImage
                    src={poster}
                    alt={media.title}
                    fill
                    priority
                    sizes="(max-width: 640px) 96px, 176px"
                    className="object-cover"
                  />
                </div>
              )}

              <div className="flex-1 min-w-0 space-y-3.5">
                {/* Eyebrow pills + Genres */}
                <div
                  className="flex flex-wrap items-center gap-2 liquid-rise"
                  style={{ "--d": "0.03s" } as CSSProperties}
                >
                  <GlassPill
                    material="tinted"
                    className="bg-amber-500/95 text-black text-[11px] font-bold px-2.5 py-0.5"
                  >
                    {media.mediaType === "tv" ? "TV Series" : "Film"}
                  </GlassPill>
                  {media.status && (
                    <GlassPill
                      smoked
                      blur={8}
                      className="px-2.5 py-0.5 text-[11px] font-medium"
                    >
                      {media.status}
                    </GlassPill>
                  )}
                  {media.genres.slice(0, 3).map((g) => (
                    <GlassButton
                      key={g}
                      asChild
                      size="sm"
                      material="tinted"
                      pull={false}
                      className="relative h-8 px-3 text-[11px] font-medium bg-black/50 text-white border border-white/20 after:absolute after:-inset-y-2 after:inset-x-0 after:content-['']"
                    >
                      <Link href={`/search?q=${encodeURIComponent(g)}`} prefetch={false}>
                        {g}
                      </Link>
                    </GlassButton>
                  ))}
                </div>

                {/* Title + Tagline */}
                <div className="space-y-1.5">
                  <h1
                    className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.08] tracking-tight drop-shadow-sm liquid-wipe"
                    style={{ "--d": "0.05s" } as CSSProperties}
                  >
                    {media.title}
                  </h1>
                  {media.tagline && (
                    <p
                      className="text-white/75 text-sm sm:text-base liquid-rise"
                      style={{ "--d": "0.09s" } as CSSProperties}
                    >
                      &ldquo;{media.tagline}&rdquo;
                    </p>
                  )}
                </div>

                {/* Meta Stats */}
                <div
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-medium text-white/85 tabular-nums liquid-rise"
                  style={{ "--d": "0.12s" } as CSSProperties}
                >
                  {media.voteAverage != null && media.voteAverage > 0 && (
                    <GlassPill
                      smoked
                      blur={8}
                      className="gap-1.5 px-2.5 py-1"
                    >
                      <FaIcon icon={faStar} className="h-3.5 w-3.5 text-amber-400" />
                      <span className="font-bold text-white">
                        {media.voteAverage.toFixed(1)}
                      </span>
                      {media.voteCount != null && media.voteCount > 0 && (
                        <span className="text-[11px] text-white/60">
                          ({media.voteCount.toLocaleString()})
                        </span>
                      )}
                    </GlassPill>
                  )}
                  {media.year && (
                    <span className="inline-flex items-center gap-1.5">
                      <FaIcon icon={faCalendar} className="h-3.5 w-3.5 text-white/70" />
                      {media.year}
                    </span>
                  )}
                  {media.mediaType === "tv" && media.seasons ? (
                    <span className="inline-flex items-center gap-1.5">
                      <FaIcon icon={faLayerGroup} className="h-3.5 w-3.5 text-white/70" />
                      {media.seasons} {media.seasons === 1 ? "Season" : "Seasons"}
                      {media.episodes ? ` · ${media.episodes} eps` : ""}
                    </span>
                  ) : (
                    formattedRuntime && (
                      <span className="inline-flex items-center gap-1.5">
                        <FaIcon icon={faClock} className="h-3.5 w-3.5 text-white/70" />
                        {formattedRuntime}
                      </span>
                    )
                  )}
                  {languageLabel && (
                    <span className="inline-flex items-center gap-1.5">
                      <FaIcon icon={faGlobe} className="h-3.5 w-3.5 text-white/70" />
                      {languageLabel}
                    </span>
                  )}
                  {(media.director || media.creator) && (
                    <span className="text-white/75">
                      {media.director ? `Dir. ${media.director}` : `By ${media.creator}`}
                    </span>
                  )}
                </div>

                {/* Action Bar */}
                <div
                  className="pt-1.5 flex flex-wrap items-center gap-2.5 sm:gap-3 liquid-rise"
                  style={{ "--d": "0.18s" } as CSSProperties}
                >
                  <DetailActionButtons
                    hasTrailer={Boolean(trailer)}
                    title={media.title}
                  />
                  <WatchlistButton
                    compact
                    mediaId={media.id}
                    mediaType={media.mediaType}
                    title={media.title}
                    posterPath={media.posterPath}
                    releaseDate={media.releaseDate}
                    voteAverage={media.voteAverage}
                    className="bg-black/55 text-white border border-white/25 hover:bg-black/70 data-[glass-tone=light]:text-neutral-900"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </BannerGlassEdge>

      {/* Main Content Grid (aligned with TopNav & MovieRow) */}
      <LiquidReveal>
        <section className="mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8 xl:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 space-y-10 min-w-0">
          {/* Synopsis */}
          <GlassCard material="clear" className="p-6 sm:p-7 rounded-3xl space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-default tracking-tight">
              Synopsis
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-soft max-w-[70ch]">
              {media.overview || "No synopsis is available for this title yet."}
            </p>
            {media.genres.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2">
                {media.genres.map((g) => (
                  <GlassButton
                    key={g}
                    asChild
                    size="sm"
                    material="clear"
                    className="relative h-9 px-3.5 text-xs font-medium after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']"
                  >
                    <Link href={`/search?q=${encodeURIComponent(g)}`} prefetch={false}>
                      {g}
                    </Link>
                  </GlassButton>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Trailer */}
          <MediaTrailer trailer={trailer} title={media.title} />

          {/* Cast Rail */}
          <TopCast credits={credits} />
        </div>

        {/* Right Consolidated Info & Streaming Sidebar */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <GlassCard material="clear" className="p-6 rounded-3xl space-y-6">
            {/* Where to Watch */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FaIcon icon={faTv} className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-bold text-default">
                    Where to Watch
                  </h3>
                </div>
                {watchOffers.region && (
                  <GlassPill material="clear" tint={0.55} className="px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                    {watchOffers.region}
                  </GlassPill>
                )}
              </div>

              {watchOffers.providers.length > 0 ? (
                <div className="space-y-3">
                  {modeLabel && (
                    <p className="text-xs text-muted">{modeLabel}</p>
                  )}
                  <div className="flex flex-wrap gap-2.5">
                    {watchOffers.providers.map((p) => (
                      <GlassPill
                        key={p.provider_name}
                        material="clear"
                        tint={0.55}
                        blur={8}
                        className="gap-2 rounded-xl pr-3 p-1 justify-start"
                      >
                        <div className="relative h-8 w-8 overflow-hidden rounded-lg shrink-0">
                          <MediaImage
                            src={`https://image.tmdb.org/t/p/original${p.logo_path}`}
                            alt={p.provider_name}
                            fill
                            sizes="32px"
                            className="object-cover"
                          />
                        </div>
                        <span className="text-xs font-medium text-default">
                          {p.provider_name}
                        </span>
                      </GlassPill>
                    ))}
                  </div>
                  {watchOffers.link && (
                    <GlassButton
                      asChild
                      size="sm"
                      material="clear"
                      icon={<FaIcon icon={faArrowUpRightFromSquare} className="h-3 w-3" />}
                      iconPosition="end"
                    >
                      <a
                        href={watchOffers.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View all watch options
                      </a>
                    </GlassButton>
                  )}
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-muted">
                  {isUpcoming
                    ? `Currently ${media.status?.toLowerCase()} — streaming and ticket availability will appear closer to release.`
                    : "No streaming providers are currently listed for this region."}
                </p>
              )}
            </div>

            <hr className="border-default" />

            {/* Key Facts */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-default">Details</h3>
              <dl className="space-y-2.5 text-xs">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-baseline justify-between gap-4"
                  >
                    <dt className="text-muted shrink-0">{fact.label}</dt>
                    <dd className="text-default font-medium text-right [overflow-wrap:anywhere]">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </GlassCard>
        </aside>
      </section>
      </LiquidReveal>

      {/* More Like This */}
      {similar.length > 0 && (
        <MovieRow
          title="More Like This"
          subtitle="Similar recommendations based on genres and themes"
          items={similar}
        />
      )}
    </div>
  );
}
