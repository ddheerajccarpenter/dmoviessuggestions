export function MovieCardSkeleton() {
  return (
    <div className="w-[140px] flex-shrink-0 sm:w-[165px] lg:w-[180px]">
      <div className="skeleton aspect-[2/3] w-full rounded-xl" />
      <div className="skeleton mt-2.5 h-3.5 w-3/4 rounded" />
      <div className="skeleton mt-1.5 h-3 w-1/3 rounded" />
    </div>
  );
}

export function MovieRowSkeleton() {
  return (
    <section className="px-4 sm:px-6 mx-auto max-w-page w-full">
      {/* Clean header skeleton */}
      <div className="mb-4 space-y-1">
        <div className="skeleton h-5 w-40 rounded" />
        <div className="skeleton h-3 w-28 rounded" />
      </div>
      <div className="flex gap-3 overflow-hidden sm:gap-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div className="w-full">
      <div className="skeleton h-[380px] sm:h-[480px] lg:h-[560px] w-full" />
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
