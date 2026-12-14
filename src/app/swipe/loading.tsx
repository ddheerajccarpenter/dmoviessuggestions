export default function SwipeLoading() {
  return (
    <div role="status" className="relative mx-auto flex min-h-[calc(100dvh-11rem)] max-w-md flex-col justify-between px-4 py-4 sm:py-6">
      <span className="sr-only">Loading movies</span>
      <div className="mb-3 flex items-center justify-between">
        <div className="skeleton h-4 w-24 rounded-md" />
        <div className="skeleton h-4 w-28 rounded-md" />
      </div>
      <div className="relative flex flex-1 items-center justify-center">
        <div className="skeleton h-[var(--swipe-height)] w-full max-w-[330px] rounded-3xl sm:max-w-[360px]" />
      </div>
      <div className="mt-6 flex justify-center gap-8 pb-2">
        <div className="skeleton size-14 rounded-full" />
        <div className="skeleton size-14 rounded-full" />
      </div>
    </div>
  );
}
