export default function RoomDetailLoading() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-border">
        <div className="space-y-2">
          <div className="skeleton h-3 w-36" />
          <div className="skeleton h-8 w-64" />
        </div>
        <div className="skeleton h-10 w-32 border border-border rounded-xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 skeleton h-96 border border-border rounded-xl" />
        <div className="lg:col-span-4 skeleton h-96 border border-border rounded-xl" />
      </div>
    </div>
  );
}
