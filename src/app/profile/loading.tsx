export default function ProfileLoading() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-border">
        <div className="skeleton w-18 h-18 border border-border rounded-full" />
        <div className="text-center sm:text-left space-y-2">
          <div className="skeleton h-8 w-48 mx-auto sm:mx-0" />
          <div className="skeleton h-3 w-60 mx-auto sm:mx-0" />
        </div>
      </div>

      <div className="profile-tabs">
        <div className="skeleton h-16 sm:h-11 w-full border border-border rounded-full" />
        <div className="skeleton h-16 sm:h-11 w-full border border-border rounded-full" />
        <div className="skeleton h-16 sm:h-11 w-full border border-border rounded-full" />
      </div>

      <div className="p-6 border border-border rounded-xl bg-surface space-y-6">
        <div className="space-y-2">
          <div className="skeleton h-5 w-48" />
          <div className="skeleton h-3 w-72" />
        </div>
        <div className="space-y-4 max-w-xl">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <div className="skeleton h-3 w-20" />
                <div className="skeleton h-3 w-16" />
              </div>
              <div className="skeleton h-2 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
