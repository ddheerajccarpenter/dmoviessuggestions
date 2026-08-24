export default function MovieLoading() {
  return (
    <div className="flex flex-col gap-12 pb-12">
      <div className="skeleton relative w-full h-[380px] sm:h-[480px] lg:h-[560px]" />
      <div className="px-4 sm:px-6 mx-auto max-w-page w-full grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-3">
            <div className="skeleton h-4 w-32" />
            <div className="skeleton h-20 w-full" />
            <div className="skeleton h-12 w-2/3" />
          </div>
          <div className="space-y-4">
            <div className="skeleton h-5 w-40" />
            <div className="flex gap-3 overflow-hidden">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-24 flex-shrink-0 space-y-2">
                  <div className="skeleton aspect-square w-20 mx-auto" />
                  <div className="skeleton h-3 w-16 mx-auto" />
                </div>
              ))}
            </div>
          </div>
          <div className="skeleton h-[300px] w-full" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-44 w-full" />
        </div>
      </div>
    </div>
  );
}
