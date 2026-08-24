"use client";

import { useEffect, useCallback } from "react";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";

const TTL_MS = 1000 * 60 * 60 * 24; // 1 day

/** React hook for managing the swipe queue in browser cache. */
export function useSwipeCache() {
  const getCachedDeck = useCallback((): any[] => {
    return CacheStorage.get<any[]>(CACHE_KEYS.SWIPE_CACHE) ?? [];
  }, []);

  const saveDeck = useCallback((deck: any[]) => {
    CacheStorage.set(CACHE_KEYS.SWIPE_CACHE, deck, TTL_MS);
  }, []);

  const clearDeck = useCallback(() => {
    CacheStorage.remove(CACHE_KEYS.SWIPE_CACHE);
  }, []);

  return { getCachedDeck, saveDeck, clearDeck };
}
