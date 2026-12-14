export default function DiscoverLoading() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-14">
      <div className="space-y-2 border-b border-border pb-6">
        <div className="skeleton h-3 w-32" />
        <div className="skeleton h-14 w-60" />
        <div className="skeleton h-4 w-80" />
      </div>

      <section className="space-y-4">
        <div className="skeleton h-5 w-44" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-28 border border-border rounded-xl" />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="skeleton h-5 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-16 border border-border rounded-xl" />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <section className="space-y-4">
          <div className="skeleton h-5 w-52" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-16 border border-border rounded-xl" />
            ))}
          </div>
        </section>
        <section className="space-y-4">
          <div className="skeleton h-5 w-40" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-16 border border-border rounded-xl" />
            ))}
          </div>
        </section>
      </div>

      <section className="space-y-4 pb-8">
        <div className="skeleton h-5 w-44" />
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-20 border border-border rounded-xl" />
          ))}
        </div>
      </section>
    </div>
  );
}
