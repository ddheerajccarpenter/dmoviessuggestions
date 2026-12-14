"use client";

import { useCallback } from "react";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";

const TTL_MS = 1000 * 60 * 60 * 24; // 1 day

function scopedKey(userId?: string | null) {
  return userId ? `${CACHE_KEYS.SWIPE_CACHE}:${userId}` : CACHE_KEYS.SWIPE_CACHE;
}

/** React hook for managing the swipe queue in browser cache. */
export function useSwipeCache() {
  const getCachedDeck = useCallback((userId?: string | null): any[] => {
    return CacheStorage.get<any[]>(scopedKey(userId)) ?? [];
  }, []);

  const saveDeck = useCallback((deck: any[], userId?: string | null) => {
    CacheStorage.set(scopedKey(userId), deck, TTL_MS);
  }, []);

  const clearDeck = useCallback((userId?: string | null) => {
    CacheStorage.remove(scopedKey(userId));
  }, []);

  return { getCachedDeck, saveDeck, clearDeck };
}
