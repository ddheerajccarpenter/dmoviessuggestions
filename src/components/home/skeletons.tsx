export function MovieCardSkeleton() {
  return (
    <div className="w-[138px] flex-shrink-0 sm:w-[165px] lg:w-[180px]">
      <div className="skeleton aspect-[2/3] w-full border border-border rounded-xl" />
      <div className="skeleton mt-2 h-3 w-3/4" />
      <div className="skeleton mt-1.5 h-2 w-1/3" />
    </div>
  );
}

export function MovieRowSkeleton() {
  return (
    <section className="px-4 sm:px-6">
      {/* Skeleton header with left border */}
      <div className="mb-4 flex items-center gap-3">
        <div className="w-1 h-6 bg-accent opacity-40" />
        <div className="skeleton h-5 w-40" />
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
    <div className="px-4 sm:px-6">
      <div className="skeleton h-[460px] w-full sm:h-[520px] lg:h-[580px]" />
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-12 py-6">
      <HeroSkeleton />
      <MovieRowSkeleton />
      <MovieRowSkeleton />
      <MovieRowSkeleton />
    </div>
  );
}
