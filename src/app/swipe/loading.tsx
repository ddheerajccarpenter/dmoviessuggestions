export default function SwipeLoading() {
  return (
    <div className="relative mx-auto max-w-md px-4 py-8 flex flex-col min-h-[80vh] justify-between overflow-hidden">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted mb-4">
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-3 w-28" />
      </div>

      <div className="relative flex-1 flex items-center justify-center min-h-[450px]">
        <div className="skeleton aspect-[2/3] w-full max-w-[340px] border border-border rounded-xl shadow-sm" />
      </div>

      {/* Square action buttons */}
      <div className="flex items-center justify-center gap-6 mt-6">
        <div className="skeleton h-14 w-14 border border-border rounded-xl" />
        <div className="skeleton h-12 w-12 border border-border rounded-xl" />
        <div className="skeleton h-14 w-14 border border-border rounded-xl" />
      </div>
    </div>
  );
}
