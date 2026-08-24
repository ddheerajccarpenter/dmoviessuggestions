export default function SeriesLoading() {
  return (
    <div className="flex flex-col gap-12 pb-12">
      <div className="skeleton relative w-full h-[350px] sm:h-[450px] lg:h-[520px]" />
      <div className="px-4 sm:px-6 mx-auto max-w-page w-full grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-3">
            <div className="skeleton h-6 w-32 rounded-lg" />
            <div className="skeleton h-24 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <div className="skeleton h-6 w-40 rounded-lg" />
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-24 flex-shrink-0 space-y-2">
                  <div className="skeleton aspect-square rounded-full w-20 mx-auto" />
                  <div className="skeleton h-3 w-16 mx-auto rounded" />
                </div>
              ))}
            </div>
          </div>
          <div className="skeleton h-[320px] w-full rounded-2xl" />
        </div>
        <div className="space-y-6">
          <div className="skeleton h-44 w-full rounded-2xl" />
          <div className="skeleton h-36 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
