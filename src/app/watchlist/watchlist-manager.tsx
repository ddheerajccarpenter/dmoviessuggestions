"use client";

import { useCardReturn } from "@/lib/use-card-return";
import { countLabel, LIST_NAME_LIMIT, listNameError, resolveListId, setPageOption } from "@/lib/ui-state";
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { faFilm, faPlus, faSpinner, faStar, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import {
  createWatchlist,
  deleteWatchlist,
  toggleWatchlistItem,
} from "@/lib/actions";
import { posterUrl } from "@/lib/image";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { GlassPill } from "@/components/ui/glass-pill";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  createConfirm,
} from "@/components/liquid-glass/glass-dialog";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { toast } from "@/components/liquid-glass/glass-toast";
import { cn } from "@/lib/utils";

interface WatchlistManagerProps {
  initialWatchlists: any[];
  initialListId?: string;
  owner: string;
}

function listStorageKey(owner: string) {
  return `dm:saved-list:${owner}`;
}

export function WatchlistManager({ initialWatchlists, initialListId, owner }: WatchlistManagerProps) {
  const [watchlists, setWatchlists] = useState(initialWatchlists);
  const [requested, setRequested] = useState(initialListId);
  const activeTabId = resolveListId(watchlists, requested);
  const cardReturn = useCardReturn(`saved:${owner}:${activeTabId}`, {
    listId: activeTabId,
    owner,
  });
  const heading = useRef<HTMLHeadingElement>(null);
  const [removing, setRemoving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteName, setDeleteName] = useState("");
  const [removeTarget, setRemoveTarget] = useState<{
    watchlistId: string;
    listName: string;
    item: any;
  } | null>(null);

  function persistSelectedList(id: string) {
    try {
      sessionStorage.setItem(listStorageKey(owner), id);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setPageOption("list", id, { dmList: id, dmListOwner: owner });
  }

  function selectList(id: string) {
    setRequested(id);
    persistSelectedList(id);
  }

  const watchlistIdsKey = watchlists.map((wl) => wl.id).join(",");

  useLayoutEffect(() => {
    const validIds = new Set(watchlistIdsKey.split(",").filter(Boolean));
    const resolveStored = () => {
      const fromUrl = new URLSearchParams(location.search).get("list") ?? undefined;
      if (fromUrl) {
        setRequested(fromUrl);
        try {
          sessionStorage.setItem(listStorageKey(owner), fromUrl);
        } catch {
          // Ignore
        }
        return;
      }
      if (initialListId) {
        setRequested(initialListId);
        return;
      }
      const fromHistory =
        history.state?.dmListOwner === owner && typeof history.state?.dmList === "string"
          ? history.state.dmList
          : undefined;
      let fromSession: string | undefined;
      try {
        fromSession = sessionStorage.getItem(listStorageKey(owner)) ?? undefined;
      } catch {
        fromSession = undefined;
      }
      const recovered = fromHistory || fromSession;
      if (recovered && validIds.has(recovered)) {
        setRequested(recovered);
        setPageOption("list", recovered, { dmList: recovered, dmListOwner: owner });
      }
    };

    resolveStored();
    window.addEventListener("popstate", resolveStored);
    return () => window.removeEventListener("popstate", resolveStored);
  }, [initialListId, owner, watchlistIdsKey]);

  const [newListName, setNewListName] = useState("");
  const [deleting, startTransition] = useTransition();
  const isPending = deleting || creating || removing;
  const error = newListName && listNameError(newListName, watchlists);
  const [confirmDelete] = useState(() => createConfirm());
  const [confirmRemoveItem] = useState(() => createConfirm());

  useEffect(() => {
    setWatchlists(initialWatchlists);
  }, [initialWatchlists]);

  const activeWatchlist = watchlists.find((wl) => wl.id === activeTabId);

  const handleCreateList = async () => {
    const trimmed = newListName.trim();
    if (!trimmed || error || isPending) return;
    setCreating(true);
    try {
      const created = await createWatchlist(trimmed);
      setWatchlists(prev => [...prev.filter(wl => wl.id !== created.id), { ...created, watchlist_items: [] }]);
      selectList(created.id);
      setNewListName("");
      toast.success(`Created "${trimmed}"`);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteList = async (watchlistId: string) => {
    if (isPending || !activeWatchlist) return;
    setDeleteName(activeWatchlist.name);
    const ok = await confirmDelete();
    if (!ok) return;

    const remaining = watchlists.filter((wl) => wl.id !== watchlistId);
    startTransition(async () => {
      try {
        await deleteWatchlist(watchlistId);
        setWatchlists(remaining);
        if (activeTabId === watchlistId) {
          selectList(remaining[0]?.id || "");
        }
        toast.success("Watchlist deleted");
      } catch (err) {
        console.error(err);
        toast.error("Failed to delete watchlist");
      }
    });
  };

  const handleRemoveItem = async (watchlistId: string, item: any) => {
    if (isPending || !activeWatchlist) return;
    setRemoveTarget({ watchlistId, listName: activeWatchlist.name, item });
    const ok = await confirmRemoveItem();
    if (!ok) return;
    setRemoving(true);
    const snapshot = watchlists;
    setWatchlists((prev) =>
      prev.map((wl) => {
        if (wl.id === watchlistId) {
          return {
            ...wl,
            watchlist_items: wl.watchlist_items.filter(
              (i: any) =>
                !(
                  i.media_id === item.media_id &&
                  i.media_type === item.media_type
                )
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
      }, false);
      heading.current?.focus();
      toast.success("Removed from watchlist");
    } catch (err) {
      console.error(err);
      setWatchlists(snapshot);
      toast.error("Could not remove item");
    } finally {
      setRemoving(false);
    }
  };

  return (
    <>
      <GlassDialog alert controller={confirmDelete.controller}>
        <GlassDialogContent>
          <GlassDialogTitle>Delete “{deleteName}”?</GlassDialogTitle>
          <GlassDialogDescription>
            This permanently deletes this playlist and removes all saved items
            inside it.
          </GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>Cancel</GlassDialogClose>
            <GlassDialogClose variant="destructive" value="confirm">
              Delete
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>

      <GlassDialog alert controller={confirmRemoveItem.controller}>
        <GlassDialogContent>
          <GlassDialogTitle>
            Remove “{removeTarget?.item?.title}”?
          </GlassDialogTitle>
          <GlassDialogDescription>
            This removes the title from “{removeTarget?.listName}”. Other playlists are unaffected.
          </GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>Cancel</GlassDialogClose>
            <GlassDialogClose variant="destructive" value="confirm">
              Remove
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>

      <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-default sm:text-3xl">
            Watchlists
          </h1>
          <p className="text-sm text-muted mt-1">
            Organize saved movies and series into custom playlists.
          </p>
        </div>

        {requested && activeTabId !== requested && (
          <p role="status">That list is no longer available.</p>
        )}
        {/* Mobile Quick Playlist Switcher */}
        <div className="scroll-rail flex lg:hidden items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          {watchlists.map((wl) => (
            <GlassButton
              key={wl.id}
              type="button"
              size="sm"
              material={wl.id === activeTabId ? "tinted" : "clear"}
              aria-pressed={activeTabId === wl.id}
              disabled={isPending}
              onClick={() => selectList(wl.id)}
              className={cn(
                "min-h-11 max-w-[80vw] shrink-0 rounded-full px-3.5",
                wl.id === activeTabId && "bg-accent text-accent-contrast"
              )}
            >
              <span className="truncate">{wl.name}</span>
              <span className="ml-1.5 text-[11px] opacity-75">
                {wl.watchlist_items?.length || 0}
              </span>
            </GlassButton>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="space-y-6 lg:col-span-1">
          <GlassCard material="clear" className="rounded-2xl p-4 space-y-4">
            <h3 className="hidden text-xs font-semibold uppercase tracking-wider text-muted lg:block">
              Your Lists
            </h3>
            <div className="hidden flex-col gap-1.5 lg:flex">
              {watchlists.map((wl) => (
                <GlassButton
                  key={wl.id}
                  type="button"
                  size="sm"
                  material={wl.id === activeTabId ? "tinted" : "clear"}
                  aria-pressed={activeTabId === wl.id}
              disabled={isPending}
              onClick={() => selectList(wl.id)}
                  className={cn(
                    "min-h-10 w-full justify-between rounded-xl px-3",
                    wl.id === activeTabId && "bg-accent text-accent-contrast"
                  )}
                >
                  <span className="truncate">{wl.name}</span>
                  <span className="text-xs opacity-75">
                    {wl.watchlist_items?.length || 0}
                  </span>
                </GlassButton>
              ))}
            </div>

            <hr className="hidden border-default lg:block" />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleCreateList().catch((err) => {
                  console.error(err);
                  toast.error("Failed to create list");
                }).finally(() => setCreating(false));
              }}
              className="space-y-2.5"
            >
              <label htmlFor="list-name" className="text-xs font-medium text-muted block">
                New list
              </label>
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <GlassInput
                    id="list-name"
                    maxLength={LIST_NAME_LIMIT}
                    size="lg"
                    clearable={false}
                    placeholder="List name…"
                    value={newListName}
                    onValueChange={setNewListName}
                    disabled={isPending}
                    className="!w-full min-w-0"
                  />
                </div>
                <GlassButton
                  type="submit"
                  size="sm"
                  material="tinted"
                  className="min-h-11 bg-accent text-accent-contrast shrink-0 px-3"
                  icon={
                    isPending ? (
                      <FaIcon icon={faSpinner} spin className="h-3 w-3" />
                    ) : (
                      <FaIcon icon={faPlus} className="h-3 w-3" />
                    )
                  }
                  iconPosition="start"
                  disabled={isPending || !newListName.trim() || !!error}
                  aria-label="Create list"
                >
                  Add
                </GlassButton>
              </div>
              {error && <p role="status" className="text-sm text-muted">{error}</p>}
            </form>
          </GlassCard>
        </div>

        {/* Content */}
        <div className="min-w-0 lg:col-span-3 space-y-6">
          {activeWatchlist ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 ref={heading} tabIndex={-1} className="[overflow-wrap:anywhere] text-xl font-bold text-default">
                    {activeWatchlist.name}
                  </h2>
                  <p className="text-sm text-muted mt-0.5">
                    {countLabel(activeWatchlist.watchlist_items?.length || 0, "item")}
                  </p>
                </div>

                {!activeWatchlist.is_default && (
                  <GlassButton
                    size="sm"
                    material="clear"
                    disabled={isPending}
                    aria-label={`Delete list ${activeWatchlist.name}`}
                    onClick={() => handleDeleteList(activeWatchlist.id)}
                    icon={<FaIcon icon={faTrash} className="h-3.5 w-3.5 text-red-500" />}
                    iconPosition="start"
                  >
                    Delete
                  </GlassButton>
                )}
              </div>

              {activeWatchlist.watchlist_items &&
              activeWatchlist.watchlist_items.length > 0 ? (
                <div {...cardReturn} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {activeWatchlist.watchlist_items.map((item: any) => {
                    const href =
                      item.media_type === "tv"
                        ? `/series/${item.media_id}`
                        : `/movies/${item.media_id}`;
                    return (
                      <GlassCard
                        key={item.id}
                        material="clear"
                        className="group relative rounded-2xl overflow-hidden flex flex-col"
                      >
                        <Link
                          href={href}
                          className="relative aspect-[2/3] w-full block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                        >
                          <Image
                            src={
                              posterUrl(item.poster_path, "md") ||
                              "/icons/icon-512.png"
                            }
                            alt={item.title}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </Link>
                        <div className="p-3 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1">
                            <Link
                              href={href}
                              className="text-sm font-medium text-default line-clamp-2 hover:text-accent transition-colors"
                            >
                              {item.title}
                            </Link>
                            <div className="flex items-center gap-2 text-xs text-muted">
                              {item.vote_average != null && (
                                <span className="flex items-center gap-0.5">
                                  <FaIcon icon={faStar} className="h-2.5 w-2.5 text-amber-400" />
                                  {Number(item.vote_average).toFixed(1)}
                                </span>
                              )}
                              {item.release_date && (
                                <span>{item.release_date.split("-")[0]}</span>
                              )}
                            </div>
                          </div>

                          <GlassButton
                            size="sm"
                            material="clear"
                            onClick={() =>
                              handleRemoveItem(activeWatchlist.id, item)
                            }
                            icon={<FaIcon icon={faTrash} className="h-3 w-3" />}
                            iconPosition="start"
                            className="w-full min-h-11 px-1"
                            disabled={isPending}
                            aria-label={`Remove ${item.title} from ${activeWatchlist.name}`}
                          >
                            Remove
                          </GlassButton>
                        </div>
                      </GlassCard>
                    );
                  })}
                </div>
              ) : (
                <GlassCard
                  material="clear"
                  className="flex flex-col items-center justify-center py-16 px-6 rounded-3xl text-center space-y-5"
                >
                  <GlassPill material="clear" tint={0.65} className="h-14 w-14 rounded-2xl">
                    <FaIcon icon={faFilm} className="h-5 w-5 text-muted" />
                  </GlassPill>
                  <div className="space-y-2 max-w-sm">
                    <h3 className="text-lg font-semibold text-default">
                      Your list is empty
                    </h3>
                    <p className="text-sm text-muted">
                      Browse movies and add them to this list.
                    </p>
                  </div>
                  <GlassButton
                    asChild
                    material="tinted"
                    className="bg-accent text-accent-contrast"
                  >
                    <Link href="/discover">Start Discovering</Link>
                  </GlassButton>
                </GlassCard>
              )}
            </div>
          ) : (
            <GlassCard
              material="clear"
              className="text-center py-10 rounded-2xl text-muted"
            >
              No watchlist selected.
            </GlassCard>
          )}
        </div>
        </div>
      </div>
    </>
  );
}
