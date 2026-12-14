"use client";

import { useState, useEffect } from "react";
import { useSafeAuth } from "@/lib/auth-client";
import { usePathname, useRouter } from "next/navigation";
import { faBookmark, faPlus, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import {
  getWatchlistsContainingItem,
  toggleWatchlistItem,
  createWatchlist,
} from "@/lib/actions";
import { cn } from "@/lib/utils";
import { GlassButton } from "@/components/liquid-glass";
import {
  GlassPopover,
  GlassPopoverContent,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from "@/components/liquid-glass/glass-popover";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { Checkbox } from "@/components/liquid-glass/controls/Checkbox";
import { toast } from "@/components/liquid-glass/glass-toast";

interface WatchlistButtonProps {
  mediaId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
  voteAverage: number | null;
  className?: string;
  compact?: boolean;
}

export function WatchlistButton({
  mediaId,
  mediaType,
  title,
  posterPath,
  releaseDate,
  voteAverage,
  className,
  compact = false,
}: WatchlistButtonProps) {
  const { isSignedIn } = useSafeAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [watchlists, setWatchlists] = useState<
    { id: string; name: string; contains: boolean }[]
  >([]);
  const [newListName, setNewListName] = useState("");

  useEffect(() => {
    setWatchlists([]);
    setIsOpen(false);
  }, [mediaId, mediaType]);

  useEffect(() => {
    if (!isOpen || !isSignedIn) return;
    let cancelled = false;
    setLoading(true);
    getWatchlistsContainingItem(mediaId, mediaType)
      .then((lists) => {
        if (!cancelled) setWatchlists(lists);
      })
      .catch(() => {
        if (!cancelled) toast.error("Could not load watchlists");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isSignedIn, mediaId, mediaType]);

  const handleToggle = async (watchlistId: string) => {
    setWatchlists((prev) =>
      prev.map((wl) =>
        wl.id === watchlistId ? { ...wl, contains: !wl.contains } : wl
      )
    );

    try {
      const res = await toggleWatchlistItem(watchlistId, {
        mediaId,
        mediaType,
        title,
        posterPath,
        releaseDate,
        voteAverage,
      });
      toast.success(res.added ? "Added to watchlist" : "Removed from watchlist");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update watchlist");
      setWatchlists((prev) =>
        prev.map((wl) =>
          wl.id === watchlistId ? { ...wl, contains: !wl.contains } : wl
        )
      );
    }
  };

  const handleCreateList = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed || creating) return;

    setCreating(true);
    try {
      const newList = await createWatchlist(trimmed);
      setNewListName("");
      const updatedLists = await getWatchlistsContainingItem(mediaId, mediaType);
      setWatchlists(updatedLists);
      await handleToggle(newList.id);
    } catch (err) {
      console.error(err);
      toast.error("Could not create list");
    } finally {
      setCreating(false);
    }
  };

  const isInAnyList = watchlists.some((wl) => wl.contains);

  const action = isInAnyList ? "Saved" : "Save to Watchlist";
  const label = compact && !isInAnyList ? (
    <span>Save<span className="hidden sm:inline"> to Watchlist</span></span>
  ) : action;
  const buttonClass = cn("min-h-11", compact && "max-sm:px-3!", className);

  if (!isSignedIn) {
    return (
      <GlassButton
        type="button"
        material="clear"
        onClick={() =>
          router.push(
            pathname ? `/sign-in?redirectTo=${encodeURIComponent(pathname)}` : "/sign-in"
          )
        }
        icon={<FaIcon icon={faBookmark} className="h-3.5 w-3.5" />}
        iconPosition="start"
        aria-label="Save to Watchlist"
        className={buttonClass}
      >
        {label}
      </GlassButton>
    );
  }

  return (
    <GlassPopover
      open={isOpen}
      onOpenChange={setIsOpen}
      from="bottom"
      tempo="quick"
    >
      <GlassPopoverTrigger
        aria-label={action}
        className={cn(
          "h-10 px-4 text-sm font-semibold",
          isInAnyList && "text-accent",
          buttonClass
        )}
      >
        <FaIcon icon={faBookmark} className={cn("h-3.5 w-3.5", isInAnyList && "text-accent")} />
        <span>{label}</span>
      </GlassPopoverTrigger>

      <GlassPopoverContent
        over="edge"
        side="bottom"
        align="start"
        sideOffset={8}
        className="w-80 max-h-[min(26rem,70dvh)] overflow-y-auto overscroll-contain"
      >
        <GlassPopoverTitle className="text-xs font-semibold uppercase tracking-wider opacity-70">
          Add to Playlist
        </GlassPopoverTitle>

        {loading ? (
          <div className="flex h-16 items-center justify-center">
            <FaIcon icon={faSpinner} spin className="h-4 w-4 opacity-60" />
          </div>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto overscroll-contain scrollbar-none py-1">
            {watchlists.map((wl) => (
              <div
                key={wl.id}
                className="flex items-center justify-between rounded-xl px-2.5 py-2 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <Checkbox
                  checked={wl.contains}
                  onChange={() => handleToggle(wl.id)}
                  label={wl.name}
                  size="sm"
                />
              </div>
            ))}
            {watchlists.length === 0 && (
              <p className="text-xs opacity-65 py-2 text-center">
                No lists yet — create one below
              </p>
            )}
          </div>
        )}

        <form
          onSubmit={handleCreateList}
          className="border-t border-black/10 dark:border-white/10 pt-3 flex items-center gap-2"
        >
          <div className="min-w-0 flex-1">
            <GlassInput
              size="sm"
              clearable={false}
              placeholder="New list name…"
              value={newListName}
              onValueChange={setNewListName}
              disabled={creating}
              className="!w-full min-w-0"
            />
          </div>
          <GlassButton
            type="submit"
            size="sm"
            material="tinted"
            className="bg-accent text-accent-contrast shrink-0 px-3"
            icon={
              creating ? (
                <FaIcon icon={faSpinner} spin className="h-3 w-3" />
              ) : (
                <FaIcon icon={faPlus} className="h-3 w-3" />
              )
            }
            iconPosition="start"
            disabled={creating || !newListName.trim()}
            aria-label="Create list"
          >
            Add
          </GlassButton>
        </form>
      </GlassPopoverContent>
    </GlassPopover>
  );
}
