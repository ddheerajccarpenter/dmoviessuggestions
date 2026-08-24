"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Film, Loader2, Star, Calendar } from "lucide-react";
import { createWatchlist, deleteWatchlist, toggleWatchlistItem } from "@/lib/actions";
import { posterUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

interface WatchlistManagerProps {
  initialWatchlists: any[];
}

export function WatchlistManager({ initialWatchlists }: WatchlistManagerProps) {
  const [watchlists, setWatchlists] = useState(initialWatchlists);
  const [activeTabId, setActiveTabId] = useState(initialWatchlists[0]?.id || "");
  const [newListName, setNewListName] = useState("");
  const [isPending, startTransition] = useTransition();

  const activeWatchlist = watchlists.find((wl) => wl.id === activeTabId);

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    startTransition(async () => {
      try {
        const created = await createWatchlist(newListName.trim());
        setWatchlists((prev) => [...prev, { ...created, watchlist_items: [] }]);
        setActiveTabId(created.id);
        setNewListName("");
      } catch (err) {
        console.error(err);
      }
    });
  };

  const handleDeleteList = async (watchlistId: string) => {
    if (confirm("Delete this watchlist? This cannot be undone.")) {
      startTransition(async () => {
        try {
          await deleteWatchlist(watchlistId);
          setWatchlists((prev) => prev.filter((wl) => wl.id !== watchlistId));
          const remaining = watchlists.filter((wl) => wl.id !== watchlistId);
          if (remaining.length > 0) setActiveTabId(remaining[0].id);
        } catch (err) {
          console.error(err);
        }
      });
    }
  };

  const handleRemoveItem = async (watchlistId: string, item: any) => {
    setWatchlists((prev) =>
      prev.map((wl) => {
        if (wl.id === watchlistId) {
          return {
            ...wl,
            watchlist_items: wl.watchlist_items.filter(
              (i: any) => !(i.media_id === item.media_id && i.media_type === item.media_type)
            ),
          };
        }
        return wl;
      })
    );

    try {
      await toggleWatchlistItem(watchlistId, {
        mediaId: item.media_id,
        mediaType: item.media_type,
        title: item.title,
        posterPath: item.poster_path,
        releaseDate: item.release_date,
        voteAverage: item.vote_average ? Number(item.vote_average) : null,
      });
    } catch (err) {
      console.error(err);
      window.location.reload();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar */}
      <div className="space-y-6 lg:col-span-1">
        <div className="rounded-xl border border-default bg-surface p-4 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Your Lists
          </h3>
          <div className="flex flex-col gap-1">
            {watchlists.map((wl) => (
              <button
                key={wl.id}
                type="button"
                onClick={() => setActiveTabId(wl.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all",
                  wl.id === activeTabId
                    ? "bg-accent-soft text-accent"
                    : "hover:bg-subtle text-default"
                )}
              >
                <span className="truncate">{wl.name}</span>
                <span className="text-xs text-muted">
                  {wl.watchlist_items?.length || 0}
                </span>
              </button>
            ))}
          </div>

          <hr className="border-default" />

          <form onSubmit={handleCreateList} className="space-y-2">
            <label className="text-xs font-medium text-muted">New list</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="List name..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                className="flex-1 rounded-lg px-3 py-2 text-sm bg-subtle border border-default text-default placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
                disabled={isPending}
              />
              <button
                type="submit"
                disabled={isPending}
                className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-accent-contrast hover:opacity-90 active:scale-95 transition-all"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Content */}
      <div className="lg:col-span-3 space-y-6">
        {activeWatchlist ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-default">
                  {activeWatchlist.name}
                </h2>
                <p className="text-sm text-muted mt-0.5">
                  {activeWatchlist.watchlist_items?.length || 0} items
                </p>
              </div>

              {!activeWatchlist.is_default && (
                <button
                  onClick={() => handleDeleteList(activeWatchlist.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted rounded-lg border border-default hover:bg-surface-hover hover:text-error transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>

            {activeWatchlist.watchlist_items && activeWatchlist.watchlist_items.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {activeWatchlist.watchlist_items.map((item: any) => {
                  const href = item.media_type === "tv" ? `/series/${item.media_id}` : `/movies/${item.media_id}`;
                  return (
                    <div
                      key={item.id}
                      className="group relative rounded-xl overflow-hidden border border-default bg-surface transition-all hover:shadow-card flex flex-col"
                    >
                      <Link href={href} className="relative aspect-[2/3] w-full block">
                        <Image
                          src={posterUrl(item.poster_path, "md") || "/icons/icon-512.png"}
                          alt={item.title}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </Link>
                      <div className="p-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          <Link href={href} className="text-sm font-medium text-default line-clamp-1 hover:text-accent transition-colors">
                            {item.title}
                          </Link>
                          <div className="flex items-center gap-2 text-xs text-muted">
                            {item.vote_average != null && (
                              <span className="flex items-center gap-0.5">
                                <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                                {Number(item.vote_average).toFixed(1)}
                              </span>
                            )}
                            {item.release_date && (
                              <span>{item.release_date.split("-")[0]}</span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleRemoveItem(activeWatchlist.id, item)}
                          className="mt-3 flex items-center justify-center gap-1.5 w-full py-1.5 text-xs font-medium text-muted rounded-lg hover:bg-surface-hover hover:text-error transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-5">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-surface border border-default">
                  <Film className="h-6 w-6 text-muted" />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-lg font-semibold text-default">Your list is empty</h3>
                  <p className="text-sm text-muted">
                    Browse movies and add them to this list.
                  </p>
                </div>
                <Link
                  href="/discover"
                  className="px-5 py-2.5 rounded-lg bg-accent text-accent-contrast text-sm font-semibold hover:opacity-90 transition-opacity active:scale-95"
                >
                  Start Discovering
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-10 text-muted">No watchlist selected.</div>
        )}
      </div>
    </div>
  );
}
