"use client";

import { LIST_NAME_LIMIT, listNameError } from "@/lib/ui-state";
import { useState, useEffect, useRef } from "react";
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
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import { GlassButton } from "@/components/liquid-glass";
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
  onPickerChange?: (open: boolean) => void;
}

export function WatchlistButton(props: WatchlistButtonProps) {
  const { userId } = useSafeAuth();
  return <ListPicker key={`${userId}:${props.mediaType}:${props.mediaId}`} {...props} />;
}

function ListPicker({
  onPickerChange,
  mediaId,
  mediaType,
  title,
  posterPath,
  releaseDate,
  voteAverage,
  className,
  compact = false,
}: WatchlistButtonProps) {
  const { isSignedIn, isLoaded } = useSafeAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<string>();
  const loaded = useRef(false);
  const [creating, setCreating] = useState(false);
  const [watchlists, setWatchlists] = useState<
    { id: string; name: string; contains: boolean }[]
  >([]);
  const [newListName, setNewListName] = useState("");

  const nameError = newListName && listNameError(newListName, watchlists);
  const shouldFetch = isSignedIn && (!compact || isOpen);
  useEffect(() => () => onPickerChange?.(false), [onPickerChange]);

  useEffect(() => {
    if (!shouldFetch || loaded.current) return;
    setFailed(false);
    let cancelled = false;
    setLoading(true);
    getWatchlistsContainingItem(mediaId, mediaType)
      .then((lists) => {
        if (!cancelled) { loaded.current = true; setWatchlists(lists); }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [shouldFetch, attempt, mediaId, mediaType]);

  const handleToggle = async (watchlistId: string, desired: boolean) => {
    if (busy) return;
    setBusy(watchlistId);
    setWatchlists((prev) =>
      prev.map((wl) =>
        wl.id === watchlistId ? { ...wl, contains: desired } : wl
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
      }, desired);
      toast.success(res.added ? "Added to watchlist" : "Removed from watchlist");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update watchlist");
      setWatchlists((prev) =>
        prev.map((wl) =>
          wl.id === watchlistId ? { ...wl, contains: !desired } : wl
        )
      );
    } finally {
      setBusy(undefined);
    }
  };

  const handleCreateList = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed || creating || busy || nameError || loading || failed) return;

    setCreating(true);
    try {
      const newList = await createWatchlist(trimmed);
      setNewListName("");
      setWatchlists(prev => [...prev, { id: newList.id, name: newList.name, contains: false }]);
      await handleToggle(newList.id, true);
    } catch (err) {
      console.error(err);
      toast.error("Could not create list");
    } finally {
      setCreating(false);
    }
  };

  const isInAnyList = watchlists.some((wl) => wl.contains);

  const action = isInAnyList ? "Saved" : isSignedIn && !compact && (failed || loading) ? "Manage lists" : "Save to Watchlist";
  const label = compact && !isInAnyList ? (
    <span>Save<span className="hidden sm:inline"> to Watchlist</span></span>
  ) : action;
  const buttonClass = cn("min-h-11", compact && "max-sm:px-3", className);

  if (!isSignedIn) {
    return (
      <GlassButton
        type="button"
        disabled={!isLoaded}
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
    <Popover
      open={isOpen}
      onOpenChange={open => {
        setIsOpen(open);
        onPickerChange?.(open);
      }}
    >
      <PopoverTrigger
        render={
          <GlassButton
            type="button"
            material="clear"
            aria-label={`${action} · ${title}`}
            icon={
              <FaIcon
                icon={faBookmark}
                className={cn("h-3.5 w-3.5", isInAnyList && "bookmark-confirm text-amber-500")}
              />
            }
            iconPosition="start"
            className={cn(
              "h-10 px-4 text-sm font-semibold",
              isInAnyList && "text-accent",
              buttonClass
            )}
          >
            {label}
          </GlassButton>
        }
      />

      <PopoverContent
        data-glass-panel=""
        data-glass-skip=""
        side="bottom"
        align="start"
        sideOffset={8}
        className="z-[80] w-80 max-w-[calc(100vw-1.5rem)] max-h-[min(26rem,70dvh)] overflow-y-auto overscroll-contain rounded-[26px] p-4 space-y-3 text-[15px] text-default outline-none"
      >
        <PopoverTitle className="px-1 text-sm font-semibold tracking-tight [overflow-wrap:anywhere]">
          Save “{title}” to
        </PopoverTitle>

        {failed ? (
          <div role="alert" className="flex items-center justify-between gap-2 text-sm">
            <span>Couldn’t load your lists.</span>
            <GlassButton type="button" size="sm" material="clear" onClick={() => setAttempt(n => n + 1)}>
              Retry
            </GlassButton>
          </div>
        ) : loading ? (
          <div role="status" aria-label="Loading lists" className="flex h-16 items-center justify-center">
            <FaIcon icon={faSpinner} spin className="h-4 w-4 opacity-60" />
          </div>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto overscroll-contain scrollbar-none py-1">
            {watchlists.map((wl) => (
              <div
                key={wl.id}
                className="flex min-h-11 [overflow-wrap:anywhere] items-center justify-between rounded-xl px-2.5 py-2 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <Checkbox
                  checked={wl.contains}
                  disabled={!!busy || creating}
                  onChange={checked => handleToggle(wl.id, checked)}
                  label={wl.name}
                  size="sm"
                  className="w-full"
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
              size="lg"
              aria-label="New list name"
              maxLength={LIST_NAME_LIMIT}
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
            className="min-h-11 bg-accent text-accent-contrast shrink-0 px-3"
            icon={
              creating ? (
                <FaIcon icon={faSpinner} spin className="h-3 w-3" />
              ) : (
                <FaIcon icon={faPlus} className="h-3 w-3" />
              )
            }
            iconPosition="start"
            disabled={creating || !newListName.trim() || !!nameError || !!busy || loading || failed}
            aria-label="Create list"
          >
            Add
          </GlassButton>
        </form>
        {nameError && <p role="status" className="text-sm text-muted">{nameError}</p>}
      </PopoverContent>
    </Popover>
  );
}
