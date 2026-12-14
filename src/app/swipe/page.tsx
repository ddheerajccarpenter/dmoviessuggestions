"use client";

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from "react";
import { MediaImage } from "@/components/ui/media-image";
import { swipeDirection, swipeQueue, type Decision } from "@/lib/swipe-queue";
import { CacheStorage } from "@/lib/cache";
import Link from "next/link";
import { useSafeAuth } from "@/lib/auth-client";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import {
  faArrowRight,
  faCircleInfo,
  faHeart,
  faWandMagicSparkles,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { getSwipeCandidates, saveSwipeBatch } from "@/lib/actions";
import { backdropUrl, posterUrl } from "@/lib/image";
import { useSwipeCache } from "@/hooks/use-swipe-cache";
import {
  GlassButton,
  GlassCard,
} from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";
import SwipeLoading from "./loading";
import { cn } from "@/lib/utils";

function mediaKey(item: { id: number; mediaType?: string }) {
  return `${item.mediaType || "movie"}:${item.id}`;
}

function generateDecisionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `dec-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const queues = new Map<string, ReturnType<typeof swipeQueue>>();
function queueFor(owner: string) {
  const existing = queues.get(owner);
  if (existing) return existing;
  const key = "dm:pending-swipes:" + owner;
  const queue = swipeQueue(
    CacheStorage.get<Decision[]>(key) ?? [],
    items => items.length ? CacheStorage.set(key, items) : CacheStorage.remove(key),
    items => saveSwipeBatch(owner, items),
  );
  queues.set(owner, queue);
  return queue;
}

export default function SwipePage() {
  const { isLoaded, userId } = useSafeAuth();
  if (!isLoaded) return <SwipeLoading />;
  return <SwipeSession key={userId ?? "guest"} userId={userId} />;
}

function SwipeSession({ userId }: { userId: string | null }) {
  const isSignedIn = !!userId;
  const [queue] = useState(() => queueFor(userId ?? "guest"));
  const status = useSyncExternalStore(queue.subscribe, queue.status, () => "idle");
  const { getCachedDeck, saveDeck } = useSwipeCache();
  const [loadError, setLoadError] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [exhausted, setExhausted] = useState(false);
  const [exiting, setExiting] = useState(false);
  const changing = useRef(false);
  const [deck, setDeck] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [swipeCount, setSwipeCount] = useState(0);

  const sessionSwipedRef = useRef<Set<string>>(new Set());
  const generation = useRef(0);
  useEffect(() => {
    if (!userId) return;
    for (const item of queue.pending()) sessionSwipedRef.current.add(`${item.mediaType}:${item.mediaId}`);
    const cached = getCachedDeck(userId).filter(item => !sessionSwipedRef.current.has(mediaKey(item)));
    setDeck(cached);
    setLoading(false);
    const retry = () => void queue.flush();
    retry();
    window.addEventListener("online", retry);
    return () => {
      generation.current++;
      window.removeEventListener("online", retry);
    };
  }, [userId, getCachedDeck, queue]);

  // Refill outside state updaters. One in-flight request survives rapid card changes.
  useEffect(() => {
    if (!userId || loading || fetching || loadError || exhausted || deck.length >= 5) return;
    const current = ++generation.current;
    setFetching(true);
    const excluded = new Set([...deck.map(mediaKey), ...sessionSwipedRef.current]);
    getSwipeCandidates([...excluded]).then(items => {
      if (current !== generation.current) return;
      const fresh = items.filter(item => !excluded.has(mediaKey(item)) && !sessionSwipedRef.current.has(mediaKey(item)));
      if (fresh.length) setDeck(prev => [...prev, ...fresh]);
      else setExhausted(true);
    }).catch(() => {
      if (current === generation.current) setLoadError(true);
    }).finally(() => {
      if (current === generation.current) setFetching(false);
    });
  }, [userId, deck, loading, fetching, exhausted, loadError]);

  useEffect(() => {
    if (!userId || loading) return;
    // Bounded look-ahead prefetch of next 3 card posters (DM-37)
    const upcoming = deck.slice(1, 4);
    for (const candidate of upcoming) {
      const url = posterUrl(candidate.posterPath, "lg") ?? backdropUrl(candidate.backdropPath, "md");
      if (url) {
        const pre = new window.Image();
        pre.decoding = "async";
        pre.src = url;
      }
    }
    const persist = () => saveDeck(deck, userId);
    const timer = setTimeout(persist, 220);
    window.addEventListener("pagehide", persist);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", persist);
    };
  }, [deck, userId, loading, saveDeck]);

  // Safety release if AnimatePresence onExitComplete doesn't fire under reduced motion (DM-38)
  useEffect(() => {
    if (!exiting) return;
    const t = setTimeout(() => {
      changing.current = false;
      setExiting(false);
    }, 280);
    return () => clearTimeout(t);
  }, [exiting]);

  const handleSwipeAction = useCallback(
    (item: any, direction: "like" | "dislike") => {
      const key = mediaKey(item);
      if (changing.current || !userId || deck[0] !== item || sessionSwipedRef.current.has(key)) return;
      if (!queue.accept({
        id: generateDecisionId(), mediaId: item.id, mediaType: item.mediaType || "movie",
        title: item.title, posterPath: item.posterPath, genreIds: item.genreIds ?? [], direction,
      })) return;
      changing.current = true;
      setExiting(true);
      sessionSwipedRef.current.add(key);
      setSwipeCount(prev => prev + 1);
      setDeck(prev => prev.slice(1));
    }, [deck, userId, queue]
  );

  useEffect(() => {
    const active = deck[0];
    if (!active || !isSignedIn) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable], [role="dialog"], [role="menu"]')) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleSwipeAction(active, "dislike");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleSwipeAction(active, "like");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deck, isSignedIn, handleSwipeAction]);

  if (isSignedIn && (loading || (!deck.length && !exhausted && !loadError && !swipeCount))) {
    return <SwipeLoading />;
  }

  if (!isSignedIn) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center p-6 text-center">
        <GlassCard
          material="clear"
          className="p-8 rounded-3xl max-w-sm w-full space-y-6 flex flex-col items-center"
        >
          <GlassPill material="tinted" className="h-16 w-16 rounded-2xl bg-accent-soft text-accent">
            <FaIcon icon={faWandMagicSparkles} className="h-7 w-7" />
          </GlassPill>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-default">
              Build Your Taste Profile
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Sign in to swipe on movies. Your likes and passes will
              automatically train your personalized AI recommendations.
            </p>
          </div>
          <GlassButton
            asChild
            material="tinted"
            className="bg-accent text-accent-contrast"
            icon={<FaIcon icon={faArrowRight} className="h-3.5 w-3.5" />}
          >
            <Link href="/sign-in?redirectTo=%2Fswipe">Sign In to Continue</Link>
          </GlassButton>
        </GlassCard>
      </div>
    );
  }

  const activeCard = deck[0];
  const nextCard = deck[1];
  const nextPoster = nextCard ? posterUrl(nextCard.posterPath, "lg") ?? backdropUrl(nextCard.backdropPath, "md") : null;

  return (
    <div className="relative mx-auto max-w-md px-4 py-4 sm:py-6 flex flex-col min-h-[calc(100dvh-11rem)] justify-between">
      {/* Top Session Stat */}
      <div className="flex items-center justify-between text-xs text-muted mb-3 px-1">
        <span className="font-semibold uppercase tracking-wider text-[11px]">
          Swipe Discovery
        </span>
        <span>
          {swipeCount} swiped
          <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline">
            {" "}· ← / → keys
          </span>
        </span>
      </div>

      {(loadError || status === "failed") && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>{status === "failed" ? "Some choices haven’t synced." : "Couldn’t load more titles."}</span>
          <GlassButton size="sm" material="tinted" className="bg-accent text-accent-contrast" onClick={() => { setLoadError(false); void queue.flush(); }}>
            Retry
          </GlassButton>
        </div>
      )}
      {/* Card Stack container */}
      <div className="relative flex-1 flex items-center justify-center min-h-[var(--swipe-height)]">
        {nextCard && (
          <div
            aria-hidden
            className="absolute w-full max-w-[330px] sm:max-w-[360px] h-[var(--swipe-height)] overflow-hidden rounded-3xl border border-default bg-surface scale-[0.94] translate-y-3 opacity-60 pointer-events-none"
          >
            {nextPoster && (
              <MediaImage src={nextPoster} fallbackSrc={backdropUrl(nextCard.backdropPath, "md")} sizes="(max-width: 390px) 90vw, 360px" loading="eager" alt="" fill className="object-cover" />
            )}
            <div className="absolute inset-0 bg-black/45" />
          </div>
        )}
        <AnimatePresence initial={false} mode="wait" onExitComplete={() => {
          changing.current = false;
          setExiting(false);
        }}>
          {activeCard ? (
            <SwipeCard
              key={mediaKey(activeCard)}
              item={activeCard}
              onSwipe={(dir) => handleSwipeAction(activeCard, dir)}
            />
          ) : !exhausted || status !== "idle" ? (
            <p key="progress" role="status" className="text-sm text-muted">
              {status === "failed" || loadError ? "Waiting for retry" : status === "saving" ? "Saving your choices…" : "Finding more titles…"}
            </p>
          ) : (
            <GlassCard
              material="clear"
              className="text-center p-8 rounded-3xl space-y-4 max-w-[340px] w-full"
            >
            <GlassPill material="tinted" className="h-12 w-12 bg-accent-soft text-accent mx-auto">
              <FaIcon icon={faWandMagicSparkles} className="h-5 w-5" />
            </GlassPill>
              <div className="space-y-1.5">
                <h3 className="text-lg font-semibold text-default">
                  You&apos;re All Caught Up!
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  You&apos;ve swiped through all currently featured titles. Check
                  out your updated taste signature in your profile.
                </p>
              </div>
              <GlassButton
                asChild
                size="sm"
                material="tinted"
                className="bg-accent text-accent-contrast"
              >
                <Link href="/profile">View Taste Profile</Link>
              </GlassButton>
            </GlassCard>
          )}
        </AnimatePresence>
      </div>

      {/* Swipe Action Buttons */}
      {activeCard && (
        <div className="flex items-center justify-center gap-8 mt-6 pb-2">
          <GlassButton
            type="button"
            material="clear"
            size="xl"
            disabled={exiting}
            onClick={() => handleSwipeAction(activeCard, "dislike")}
            className="h-14 w-14 px-0 rounded-full text-red-500"
            aria-label={`Dislike ${activeCard.title}`}
          >
            <FaIcon icon={faXmark} className="h-5 w-5" />
          </GlassButton>

          <GlassButton
            type="button"
            material="tinted"
            size="xl"
            disabled={exiting}
            onClick={() => handleSwipeAction(activeCard, "like")}
            className="h-14 w-14 px-0 rounded-full bg-amber-500 text-neutral-950"
            aria-label={`Like ${activeCard.title}`}
          >
            <FaIcon icon={faHeart} className="h-5 w-5" />
          </GlassButton>
        </div>
      )}
    </div>
  );
}

function SwipeCard({
  item,
  onSwipe,
}: {
  item: any;
  onSwipe: (dir: "like" | "dislike") => void;
}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const dragMovedRef = useRef(false);

  const rotate = useTransform(x, [-200, 200], [-20, 20]);
  const opacity = useTransform(x, [-180, 0, 180], [0.6, 1, 0.6]);
  const likeOpacity = useTransform(x, [0, 80], [0, 1]);
  const dislikeOpacity = useTransform(x, [-80, 0], [1, 0]);

  const handleDragStart = () => {
    dragMovedRef.current = true;
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: { offset: { x: number; y: number } }) => {
    setTimeout(() => {
      dragMovedRef.current = false;
    }, 60);
    const direction = swipeDirection(info.offset.x, info.offset.y, event.type.endsWith("cancel"));
    if (direction) onSwipe(direction);
  };

  const fallback = backdropUrl(item.backdropPath, "md");
  const poster = posterUrl(item.posterPath, "lg") ?? fallback;

  return (
    <motion.div
      style={{ x, rotate: reduced ? 0 : rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.65}
      dragTransition={{ bounceStiffness: 380, bounceDamping: 34 }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      whileDrag={reduced ? { cursor: "grabbing" } : { scale: 1.03, cursor: "grabbing" }}
      className={cn(
        "absolute w-full max-w-[330px] sm:max-w-[360px] h-[var(--swipe-height)] overflow-hidden rounded-3xl cursor-grab touch-pan-y",
        "border border-default bg-surface shadow-elevated select-none"
      )}
      exit={{ scale: reduced ? 1 : 0.94, opacity: 0, transition: { duration: reduced ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] } }}
    >
      {/* Background Poster */}
      <div className="absolute inset-0 z-0 bg-subtle">
        {poster ? (
          <MediaImage
            fallbackSrc={fallback}
            src={poster}
            alt={item.title}
            draggable={false}
            sizes="(max-width: 390px) 90vw, 360px"
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-neutral-900 px-6 text-center text-white/75">
            <FaIcon icon={faWandMagicSparkles} className="h-6 w-6 text-amber-400/75" />
            <span className="text-sm font-semibold">{item.title}</span>
          </div>
        )}
      </div>

      {/* Swipe Indicators */}
      <motion.div
        style={{ opacity: likeOpacity }}
        className="absolute top-6 left-6 z-20 rotate-[-10deg]"
      >
        <GlassPill material="tinted" className="bg-green-600 text-white font-bold text-base px-4 py-1.5 shadow-elevated">
          LIKE
        </GlassPill>
      </motion.div>
      <motion.div
        style={{ opacity: dislikeOpacity }}
        className="absolute top-6 right-6 z-20 rotate-[10deg]"
      >
        <GlassPill material="tinted" className="bg-red-600 text-white font-bold text-base px-4 py-1.5 shadow-elevated">
          PASS
        </GlassPill>
      </motion.div>

      {/* Gradient Scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent z-10" />

      {/* Content overlay */}
      <div className="absolute inset-x-0 bottom-0 p-5 z-20 flex flex-col justify-end text-white space-y-2">
        <h3 className="font-bold text-2xl leading-tight tracking-tight text-white line-clamp-2">
          {item.title}
        </h3>
        <p className="text-xs font-medium text-white/70">
          {item.year ?? ""} {item.year ? "·" : ""}{" "}
          {item.mediaType === "tv" ? "TV Series" : "Movie"}
        </p>
        <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
          {item.overview || "No description available."}
        </p>

        <GlassButton
          asChild
          size="sm"
          material="tinted"
          pull={false}
          icon={<FaIcon icon={faCircleInfo} className="h-3.5 w-3.5 text-amber-300" />}
          iconPosition="start"
          className="mt-1 min-h-10 w-fit bg-black/60 text-amber-300 border border-white/15"
        >
          <Link
            href={
              item.mediaType === "tv"
                ? `/series/${item.id}`
                : `/movies/${item.id}`
            }
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              if (dragMovedRef.current) e.preventDefault();
            }}
          >
            View Details
          </Link>
        </GlassButton>
      </div>
    </motion.div>
  );
}
