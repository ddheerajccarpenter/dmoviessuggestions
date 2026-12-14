export default function SearchLoading() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div className="space-y-4">
        <div className="skeleton h-8 w-36" />
        <div className="skeleton h-12 w-full max-w-xl border border-border rounded-xl" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-4 gap-y-8">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton aspect-[2/3] w-full border border-border rounded-xl" />
            <div className="skeleton h-3 w-3/4" />
            <div className="skeleton h-2.5 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
