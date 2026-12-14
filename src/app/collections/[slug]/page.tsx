import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCollectionBySlug } from "@/lib/actions";
import { MovieCard } from "@/components/home/movie-card";
import { faArrowLeft, faCompass } from "@fortawesome/free-solid-svg-icons";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";
import type { MediaItem } from "@/types/movie";

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<CollectionDetailSkeleton />}>
      <CollectionLoader slug={slug} />
    </Suspense>
  );
}

async function CollectionLoader({ slug }: { slug: string }) {
  const collection = await getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const items: MediaItem[] = (collection.collection_items || []).map(
    (item: any) => ({
      id: item.media_id,
      mediaType: item.media_type,
      title: item.title,
      overview: "",
      posterPath: item.poster_path,
      backdropPath: null,
      releaseDate: item.release_date,
      voteAverage: item.vote_average ? Number(item.vote_average) : null,
      voteCount: null,
      year: item.release_date ? item.release_date.split("-")[0] : null,
    })
  );

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8 fade-in-up">
      <GlassButton
        asChild
        size="sm"
        material="clear"
        icon={<FaIcon icon={faArrowLeft} className="h-3 w-3" />}
        iconPosition="start"
        className="w-fit"
      >
        <Link href="/collections">All Collections</Link>
      </GlassButton>

      <GlassCard material="clear" className="p-6 sm:p-8 rounded-3xl space-y-3">
        <div className="flex items-center gap-2 text-accent text-xs font-semibold">
          <FaIcon icon={faCompass} className="h-3.5 w-3.5" />
          <GlassPill
            surface="glass"
            material="tinted"
            className="bg-amber-500 text-black text-[10px] font-bold px-2.5 py-0.5"
          >
            Curated Collection
          </GlassPill>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-default tracking-tight">
          {collection.name}
        </h1>
        <p className="text-sm leading-relaxed text-soft max-w-2xl">
          {collection.description ||
            "Browse these handpicked titles selected for this collection."}
        </p>
      </GlassCard>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-6">
          {items.map((item) => (
            <MovieCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </div>
      ) : (
        <GlassCard
          material="clear"
          className="text-center py-16 rounded-3xl text-muted text-sm"
        >
          No items have been added to this collection yet.
        </GlassCard>
      )}
    </div>
  );
}

function CollectionDetailSkeleton() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8 animate-pulse">
      <div className="space-y-3 pb-6 border-b border-default">
        <div className="skeleton h-3.5 w-28 rounded" />
        <div className="skeleton h-8 w-64 rounded" />
        <div className="skeleton h-10 w-full max-w-lg rounded" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton aspect-[2/3] w-full rounded-xl" />
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
