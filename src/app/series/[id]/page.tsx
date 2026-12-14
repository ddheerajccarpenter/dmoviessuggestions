import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getSeriesCredits,
  getSeriesDetail,
  getSeriesVideos,
  getSeriesWatchOffers,
  getSimilarSeries,
} from "@/lib/tmdb";
import { logPlatformEvent } from "@/lib/actions";
import { MediaDetailView } from "@/components/movie/media-detail-view";

export default async function SeriesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    notFound();
  }

  return (
    <Suspense fallback={<SeriesDetailSkeleton />}>
      <SeriesDetailLoader id={numId} />
    </Suspense>
  );
}

async function SeriesDetailLoader({ id }: { id: number }) {
  const series = await getSeriesDetail(id);
  if (!series) {
    notFound();
  }

  void logPlatformEvent("view", id, undefined, {
    title: series.title,
    type: "tv",
  });

  const [credits, videos, watchOffers, similar] = await Promise.all([
    getSeriesCredits(id),
    getSeriesVideos(id),
    getSeriesWatchOffers(id),
    getSimilarSeries(id),
  ]);

  const trailer = videos.find(
    (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
  );

  return (
    <MediaDetailView
      media={{
        ...series,
        mediaType: "tv",
      }}
      credits={credits}
      trailer={trailer}
      watchOffers={watchOffers}
      similar={similar}
    />
  );
}

function SeriesDetailSkeleton() {
  return (
    <div className="flex flex-col gap-10 pb-12">
      <div className="skeleton h-[410px] sm:h-[470px] lg:h-[540px] w-full" />
      <div className="mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8 xl:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="skeleton h-40 w-full rounded-3xl" />
          <div className="skeleton h-[300px] w-full rounded-3xl" />
        </div>
        <div className="lg:col-span-4">
          <div className="skeleton h-72 w-full rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
