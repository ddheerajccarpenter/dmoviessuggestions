"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Bookmark, Plus, Check, Loader2 } from "lucide-react";
import {
  getWatchlistsContainingItem,
  toggleWatchlistItem,
  createWatchlist,
} from "@/lib/actions";
import { cn } from "@/lib/utils";

interface WatchlistButtonProps {
  mediaId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
  voteAverage: number | null;
  className?: string;
}

export function WatchlistButton({
  mediaId,
  mediaType,
  title,
  posterPath,
  releaseDate,
  voteAverage,
  className,
}: WatchlistButtonProps) {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [watchlists, setWatchlists] = useState<{ id: string; name: string; contains: boolean }[]>([]);
  const [newListName, setNewListName] = useState("");
  const [isCreatingList, setIsCreatingList] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isSignedIn) {
      setLoading(true);
      getWatchlistsContainingItem(mediaId, mediaType)
        .then((lists) => setWatchlists(lists))
        .finally(() => setLoading(false));
    }
  }, [isOpen, isSignedIn, mediaId, mediaType]);

  const handleButtonClick = () => {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }
    setIsOpen(!isOpen);
  };

  const handleToggle = async (watchlistId: string) => {
    setWatchlists((prev) =>
      prev.map((wl) => (wl.id === watchlistId ? { ...wl, contains: !wl.contains } : wl))
    );

    try {
      await toggleWatchlistItem(watchlistId, {
        mediaId,
        mediaType,
        title,
        posterPath,
        releaseDate,
        voteAverage,
      });
    } catch (err) {
      console.error(err);
      setWatchlists((prev) =>
        prev.map((wl) => (wl.id === watchlistId ? { ...wl, contains: !wl.contains } : wl))
      );
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    setIsCreatingList(true);
    try {
      const newList = await createWatchlist(newListName.trim());
      setNewListName("");
      const updatedLists = await getWatchlistsContainingItem(mediaId, mediaType);
      setWatchlists(updatedLists);
      await handleToggle(newList.id);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreatingList(false);
    }
  };

  const isInAnyList = watchlists.some((wl) => wl.contains);

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        type="button"
        onClick={handleButtonClick}
        className={cn(
          "focus-ring flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium",
          "transition-all duration-150 active:scale-95",
          isInAnyList
            ? "bg-accent text-accent-contrast shadow-soft"
            : "bg-surface text-default border border-default hover:bg-surface-hover",
          className
        )}
      >
        <Bookmark className={cn("h-4 w-4", isInAnyList && "fill-current")} />
        {isInAnyList ? "Saved" : "Save to Watchlist"}
      </button>

      {isOpen && (
        <div
          className={cn(
            "absolute left-0 mt-2 z-50 w-64 p-3.5",
            "rounded-xl border border-default bg-elevated shadow-elevated",
            "fade-in-up"
          )}
        >
          <h4 className="text-xs font-semibold text-muted mb-2.5 pb-2 border-b border-default">
            Add to Playlist
          </h4>

          {loading ? (
            <div className="flex h-16 items-center justify-center">
              <Loader2 className="h-4 w-4 animate-spin text-muted" />
            </div>
          ) : (
            <div className="space-y-1 max-h-48 overflow-y-auto scrollbar-none mb-2.5">
              {watchlists.map((wl) => (
                <button
                  key={wl.id}
                  type="button"
                  onClick={() => handleToggle(wl.id)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-2 rounded-lg text-left text-sm font-medium",
                    "transition-colors duration-150",
                    wl.contains
                      ? "bg-accent-soft text-accent"
                      : "hover:bg-surface-hover text-default"
                  )}
                >
                  <span className="truncate">{wl.name}</span>
                  {wl.contains && <Check className="h-4 w-4 shrink-0 text-accent" />}
                </button>
              ))}
              {watchlists.length === 0 && (
                <p className="text-xs text-muted py-2 text-center">No lists yet</p>
              )}
            </div>
          )}

          <div className="border-t border-default pt-2.5">
            <form onSubmit={handleCreateList} className="flex items-center gap-1.5">
              <input
                type="text"
                placeholder="New list name..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                className={cn(
                  "flex-1 px-3 py-1.5 text-xs bg-subtle border border-default rounded-lg text-default",
                  "focus:outline-none focus:border-accent",
                  "placeholder:text-muted"
                )}
                disabled={isCreatingList}
              />
              <button
                type="submit"
                disabled={isCreatingList}
                aria-label="Create list"
                className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-accent-contrast hover:opacity-90 transition-all shrink-0"
              >
                {isCreatingList ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
