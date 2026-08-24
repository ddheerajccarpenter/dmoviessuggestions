"use client";

const memoryStore = new Map<string, { value: any; expiry?: number }>();

export const CacheStorage = {
  get<T>(key: string): T | null {
    if (typeof window === "undefined") return null;

    try {
      const memory = memoryStore.get(key);
      if (memory) {
        if (!memory.expiry || memory.expiry > Date.now()) {
          return memory.value as T;
        }
        memoryStore.delete(key);
      }

      const item = localStorage.getItem(key);
      if (!item) return null;

      const parsed = JSON.parse(item);
      if (parsed.expiry && parsed.expiry < Date.now()) {
        localStorage.removeItem(key);
        return null;
      }

      memoryStore.set(key, { value: parsed.value, expiry: parsed.expiry });
      return parsed.value as T;
    } catch {
      return null;
    }
  },

  set<T>(key: string, value: T, ttlMs?: number): void {
    if (typeof window === "undefined") return;

    try {
      const expiry = ttlMs ? Date.now() + ttlMs : undefined;
      const data = { value, expiry };
      memoryStore.set(key, data);
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Ignore quota exceeded errors
    }
  },

  remove(key: string): void {
    if (typeof window === "undefined") return;
    memoryStore.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  },
};

export const CACHE_KEYS = {
  THEME: "drecom_theme",
  VIEWED: "drecom_viewed_movies",
  RECENT_SEARCHES: "drecom_recent_searches",
  SWIPE_CACHE: "drecom_swipe_cache",
  WATCHLIST_PREVIEWS: "drecom_watchlist_previews",
} as const;
