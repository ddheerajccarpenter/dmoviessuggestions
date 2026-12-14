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
    <div className="mx-auto w-full max-w-page px-3 pt-3 sm:px-6 sm:pt-5 lg:px-8 xl:px-12" role="status">
      <span className="sr-only">Loading featured titles</span>
      <div className="rounded-[28px] border border-default p-1.5 sm:rounded-[36px] sm:p-2">
        <div aria-hidden className="hero-frame flex flex-col justify-end gap-4 rounded-[22px] bg-subtle p-4 sm:rounded-[28px] sm:p-8 lg:p-10">
          <div className="skeleton h-5 w-28 rounded-full" />
          <div className="skeleton h-9 w-3/4 max-w-md rounded-xl sm:h-12" />
          <div className="skeleton h-4 w-28 rounded" />
          <div className="space-y-2">
            <div className="skeleton h-3.5 w-full max-w-xl rounded" />
            <div className="skeleton h-3.5 w-2/3 max-w-sm rounded" />
          </div>
          <div className="flex gap-2">
            <div className="skeleton h-11 w-32 rounded-full" />
            <div className="skeleton h-11 w-24 rounded-full sm:w-40" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-7 pb-8 sm:gap-10">
      <HeroSkeleton />
      <div aria-hidden className="mx-auto -mt-2 flex w-full max-w-page gap-2 overflow-hidden px-4 py-1.5 sm:-mt-3 sm:px-6 lg:px-8 xl:px-12">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="skeleton h-11 w-32 shrink-0 rounded-full" />
        ))}
      </div>
      <MovieRowSkeleton />
      <MovieRowSkeleton />
    </div>
  );
}
