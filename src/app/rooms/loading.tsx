export default function RoomsLoading() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div className="space-y-2 border-b border-border pb-6">
        <div className="skeleton h-3 w-32" />
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-4 w-full max-w-lg" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="skeleton h-60 border border-border rounded-xl" />
          <div className="skeleton h-48 border border-border rounded-xl" />
        </div>
        <div className="skeleton h-[420px] border border-border rounded-xl" />
      </div>
    </div>
  );
}
