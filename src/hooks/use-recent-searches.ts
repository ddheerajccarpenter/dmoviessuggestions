"use client";

import { useCallback, useEffect, useState } from "react";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";

const MAX_RECENT = 10;
const TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

/** Read the full recent searches list from localStorage. */
export function getRecentSearches(): string[] {
  return CacheStorage.get<string[]>(CACHE_KEYS.RECENT_SEARCHES) ?? [];
}

/** Push a new search query to the front of the list. */
export function pushRecentSearch(query: string): void {
  const normalized = query.trim();
  if (!normalized) return;

  const existing = getRecentSearches().filter((q) => q.toLowerCase() !== normalized.toLowerCase());
  const updated = [normalized, ...existing].slice(0, MAX_RECENT);
  CacheStorage.set(CACHE_KEYS.RECENT_SEARCHES, updated, TTL_MS);
}

/** React hook that gives you the list and updates reactively. */
export function useRecentSearches() {
  const [searches, setSearches] = useState<string[]>([]);

  // Hydrate from localStorage after mount
  useEffect(() => {
    setSearches(getRecentSearches());
  }, []);

  const push = useCallback((query: string) => {
    pushRecentSearch(query);
    setSearches(getRecentSearches());
  }, []);

  const clear = useCallback(() => {
    CacheStorage.remove(CACHE_KEYS.RECENT_SEARCHES);
    setSearches([]);
  }, []);

  const remove = useCallback((query: string) => {
    const existing = getRecentSearches().filter((q) => q.toLowerCase() !== query.toLowerCase());
    CacheStorage.set(CACHE_KEYS.RECENT_SEARCHES, existing, TTL_MS);
    setSearches(existing);
  }, []);

  return { searches, push, clear, remove };
}
