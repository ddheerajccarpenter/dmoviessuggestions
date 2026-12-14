export interface Decision {
  id: string;
  mediaId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  genreIds: number[];
  direction: "like" | "dislike";
}

// One writer per account. Keep the original decision ID until the server acknowledges
// it, including when a response was lost after the database committed the insert.
export function swipeQueue(
  initial: Decision[],
  persist: (items: Decision[]) => void,
  send: (items: Decision[]) => Promise<unknown>,
) {
  let items = initial;
  let running = false;
  let failed = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach(listener => listener());
  async function flush() {
    if (running || !items.length) return;
    running = true;
    failed = false;
    notify();
    try {
      while (items.length) {
        const batch = items.slice(0, 12);
        await send(batch);
        items = items.slice(batch.length);
        persist(items);
        notify();
      }
    } catch {
      failed = true;
    } finally {
      running = false;
      notify();
    }
  }
  return {
    flush,
    pending: () => items,
    status: () => failed ? "failed" : items.length ? "saving" : "idle",
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    accept(decision: Decision) {
      if (items.some(entry => entry.mediaId === decision.mediaId && entry.mediaType === decision.mediaType)) return false;
      items = [...items, decision];
      persist(items);
      void flush();
      return true;
    },
  };
}

export function swipeDirection(x: number, y: number, cancelled: boolean) {
  if (cancelled || Math.abs(x) <= 90 || Math.abs(x) <= Math.abs(y)) return null;
  return x > 0 ? "like" : "dislike";
}
