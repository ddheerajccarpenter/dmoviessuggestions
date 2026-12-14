export default function CollectionsLoading() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div className="space-y-2 border-b border-border pb-6">
        <div className="skeleton h-3 w-32" />
        <div className="skeleton h-10 w-60" />
        <div className="skeleton h-4 w-80" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-48 border border-border rounded-xl" />
        ))}
      </div>
    </div>
  );
}
