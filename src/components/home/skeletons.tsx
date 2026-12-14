export function MovieCardSkeleton() {
  return (
    <div className="w-[145px] flex-shrink-0 sm:w-[175px] md:w-[195px] lg:w-[215px]">
      <div className="skeleton aspect-[2/3] w-full rounded-2xl" />
      <div className="skeleton mt-2.5 h-3.5 w-3/4 rounded" />
      <div className="skeleton mt-1.5 h-3 w-1/3 rounded" />
    </div>
  );
}

export function MovieRowSkeleton() {
  return (
    <section className="px-4 sm:px-6 lg:px-8 xl:px-12 mx-auto max-w-page w-full">
      {/* Clean header skeleton */}
      <div className="mb-3.5 space-y-1">
        <div className="skeleton h-5 w-48 rounded" />
        <div className="skeleton h-3 w-32 rounded" />
      </div>
      <div className="flex gap-3.5 sm:gap-4 overflow-hidden pb-4 pt-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div className="mx-auto w-full max-w-page px-3 sm:px-6 lg:px-8 xl:px-12 pt-3 sm:pt-5">
      <div className="skeleton h-[440px] sm:h-[505px] lg:h-[576px] w-full rounded-[28px] sm:rounded-[36px]" />
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-10 pb-8 sm:gap-12">
      <HeroSkeleton />
      <MovieRowSkeleton />
      <MovieRowSkeleton />
      <MovieRowSkeleton />
    </div>
  );
}
