"use client";

import { useCallback, useEffect, useState } from "react";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";

const MAX_RECENT = 12;
const TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface RecentItem {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  year: string | null;
  voteAverage: number | null;
  viewedAt: number; // unix ms
}

/** Read the full recently-viewed list from localStorage. */
export function getRecentlyViewed(): RecentItem[] {
  return CacheStorage.get<RecentItem[]>(CACHE_KEYS.VIEWED) ?? [];
}

/** Push a new item to the front of the recently-viewed list. */
export function pushRecentlyViewed(item: Omit<RecentItem, "viewedAt">): void {
  const existing = getRecentlyViewed().filter(
    (r) => !(r.id === item.id && (r.mediaType || "movie") === item.mediaType)
  );
  const updated: RecentItem[] = [
    { ...item, viewedAt: Date.now() },
    ...existing,
  ].slice(0, MAX_RECENT);
  CacheStorage.set(CACHE_KEYS.VIEWED, updated, TTL_MS);
}

/** Remove a single item from recently-viewed by ID & mediaType. */
export function removeRecentlyViewedItem(
  id: number,
  mediaType?: "movie" | "tv"
): void {
  const existing = getRecentlyViewed().filter((r) =>
    mediaType ? !(r.id === id && (r.mediaType || "movie") === mediaType) : r.id !== id
  );
  if (existing.length > 0) {
    CacheStorage.set(CACHE_KEYS.VIEWED, existing, TTL_MS);
  } else {
    CacheStorage.remove(CACHE_KEYS.VIEWED);
  }
}

/** Clear all recently-viewed items. */
export function clearRecentlyViewed(): void {
  CacheStorage.remove(CACHE_KEYS.VIEWED);
}

/** React hook that gives you the list and updates reactively. */
export function useRecentlyViewed() {
  const [items, setItems] = useState<RecentItem[]>([]);

  // Hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    setItems(getRecentlyViewed());
  }, []);

  const push = useCallback((item: Omit<RecentItem, "viewedAt">) => {
    pushRecentlyViewed(item);
    setItems(getRecentlyViewed());
  }, []);

  const removeItem = useCallback((id: number, mediaType?: "movie" | "tv") => {
    removeRecentlyViewedItem(id, mediaType);
    setItems(getRecentlyViewed());
  }, []);

  const clear = useCallback(() => {
    clearRecentlyViewed();
    setItems([]);
  }, []);

  return { items, push, removeItem, clear };
}
