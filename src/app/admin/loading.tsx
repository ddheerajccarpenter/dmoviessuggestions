export default function AdminLoading() {
  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-28 border border-border rounded-xl" />
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="skeleton h-64 border border-border rounded-xl" />
        <div className="skeleton h-64 border border-border rounded-xl" />
      </div>
    </div>
  );
}

