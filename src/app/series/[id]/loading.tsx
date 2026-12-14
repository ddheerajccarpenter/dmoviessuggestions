export default function SeriesLoading() {
  return (
    <div className="flex flex-col gap-10 pb-12">
      <div className="mx-auto w-full max-w-page px-3 sm:px-6 lg:px-8 xl:px-12 pt-3 sm:pt-5">
        <div className="skeleton h-[410px] sm:h-[470px] lg:h-[540px] w-full rounded-[28px] sm:rounded-[36px]" />
      </div>
      <div className="mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8 xl:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="skeleton h-40 w-full rounded-3xl" />
          <div className="skeleton h-[300px] w-full rounded-3xl" />
          <div className="flex gap-3.5 overflow-hidden">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-28 sm:w-32 flex-shrink-0 space-y-2">
                <div className="skeleton aspect-[3/4] w-full rounded-2xl" />
                <div className="skeleton h-3 w-3/4 rounded" />
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4">
          <div className="skeleton h-72 w-full rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
