export default function WatchTonightLoading() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 space-y-8">
      <div className="flex items-center justify-between">
        <div className="skeleton h-3 w-16" />
        <div className="skeleton h-3 w-24" />
      </div>

      {/* Progress bar — sharp */}
      <div className="h-1.5 w-full bg-subtle border border-border overflow-hidden">
        <div className="skeleton h-full w-1/4" />
      </div>

      <div className="space-y-6 pt-4">
        <div className="skeleton h-8 w-3/4" />
        <div className="grid grid-cols-1 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-14 w-full border border-border rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
