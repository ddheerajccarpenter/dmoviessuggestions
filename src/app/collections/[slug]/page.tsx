import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCollectionBySlug } from "@/lib/actions";
import { MovieCard } from "@/components/home/movie-card";
import { Compass, Sparkles } from "lucide-react";
import type { MediaItem } from "@/types/movie";

export const unstable_instant = {
  prefetch: "runtime",
  samples: [
    { params: { slug: "christopher-nolan-masterpieces" } }
  ]
};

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

  const items: MediaItem[] = (collection.collection_items || []).map((item: any) => ({
    id: item.media_id,
    mediaType: item.media_type,
    title: item.title,
    posterPath: item.poster_path,
    releaseDate: item.release_date,
    voteAverage: item.vote_average ? Number(item.vote_average) : null,
    year: item.release_date ? item.release_date.split("-")[0] : undefined,
  }));

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8 animate-fade-in">
      <div className="space-y-3 pb-6 border-b border-default">
        <div className="flex items-center gap-2 text-accent text-xs font-bold uppercase tracking-widest">
          <Compass className="h-4 w-4" />
          <span>Curated Collection</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-default tracking-tight">
          {collection.name}
        </h1>
        <p className="text-sm sm:text-[15px] leading-relaxed text-soft font-normal max-w-2xl">
          {collection.description || "Browse these handpicked titles selected for this collection."}
        </p>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-8">
          {items.map((item) => (
            <MovieCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted">
          No items have been added to this collection yet.
        </div>
      )}
    </div>
  );
}

function CollectionDetailSkeleton() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8 animate-pulse">
      <div className="space-y-3 pb-6 border-b border-default">
        <div className="skeleton h-4 w-28 rounded" />
        <div className="skeleton h-8 w-64 rounded" />
        <div className="skeleton h-12 w-full rounded" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton aspect-[2/3] w-full rounded-2xl" />
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3.5 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
