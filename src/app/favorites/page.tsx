import { redirect } from "next/navigation";
import { getProfile, getSwipeHistory } from "@/lib/actions";
import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import { posterUrl } from "@/lib/image";
import { faCompass, faHeart } from "@fortawesome/free-solid-svg-icons";
import { Suspense } from "react";
import { connection } from "next/server";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";

export default function FavoritesPage() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-default">Favorites</h1>
        <p className="text-sm text-muted mt-1">
          Movies and shows you&apos;ve liked
        </p>
      </div>

      <Suspense fallback={<FavoritesSkeleton />}>
        <FavoritesLoader />
      </Suspense>
    </div>
  );
}

async function FavoritesLoader() {
  await connection();
  const profile = await getProfile();

  if (!profile) {
    redirect("/sign-in");
  }

  const history = await getSwipeHistory();
  const seen = new Set<string>();
  const favorites = history.filter((s: any) => {
    const key = `${s.media_type}:${s.media_id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return s.direction === "like";
  });

  if (favorites.length === 0) {
    return (
      <GlassCard
        material="clear"
        className="flex flex-col items-center justify-center py-16 px-6 rounded-3xl text-center space-y-5 max-w-md mx-auto"
      >
        <GlassPill material="clear" tint={0.65} className="h-14 w-14 rounded-2xl">
          <FaIcon icon={faHeart} className="h-5 w-5 text-muted" />
        </GlassPill>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-default">
            No favorites yet
          </h3>
          <p className="text-sm text-muted">
            Start swiping on movies to build your favorites collection. Every
            movie you like will appear here.
          </p>
        </div>
        <GlassButton
          asChild
          material="tinted"
          className="bg-accent text-accent-contrast"
          icon={<FaIcon icon={faCompass} className="h-3.5 w-3.5" />}
          iconPosition="start"
        >
          <Link href="/swipe">Start Swiping</Link>
        </GlassButton>
      </GlassCard>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
      {favorites.map((fav: any) => {
        const href =
          fav.media_type === "tv"
            ? `/series/${fav.media_id}`
            : `/movies/${fav.media_id}`;
        const img = posterUrl(fav.poster_path, "md");

        return (
          <Link
            key={`${fav.media_type}-${fav.media_id}`}
            href={href}
            className="group block rounded-2xl focus-ring"
          >
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl ring-1 ring-black/10 dark:ring-white/15 group-hover:ring-accent/45 transition-[box-shadow,border-color] duration-200 shadow-card">
              {img ? (
                <MediaImage
                  src={img}
                  alt={fav.title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full bg-subtle grid place-items-center">
                  <span className="text-xs text-muted">No Image</span>
                </div>
              )}

              <GlassPill
                material="tinted"
                className="absolute top-2 left-2 z-10 h-7 w-7 bg-red-500/95 text-white"
              >
                <FaIcon icon={faHeart} className="h-3 w-3" />
              </GlassPill>
            </div>

            <div className="mt-2.5 space-y-0.5 px-0.5">
              <h3 className="truncate text-sm font-medium text-default">
                {fav.title}
              </h3>
              <p className="text-xs text-muted capitalize">
                {fav.media_type === "tv" ? "TV Series" : "Movie"}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function FavoritesSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="skeleton aspect-[2/3] w-full rounded-xl" />
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
