"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSafeAuth } from "@/lib/auth-client";
import {
  motion,
  useMotionValue,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { X, Sparkles, Info, Heart, ArrowRight } from "lucide-react";
import { getSwipeCandidates, saveSwipe } from "@/lib/actions";
import { posterUrl } from "@/lib/image";
import { useSwipeCache } from "@/hooks/use-swipe-cache";
import {
  GlassBadge,
  GlassButton,
  GlassCard,
} from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { cn } from "@/lib/utils";

function mediaKey(item: { id: number; mediaType?: string }) {
  return `${item.mediaType || "movie"}:${item.id}`;
}

export default function SwipePage() {
  const { isSignedIn, isLoaded, userId } = useSafeAuth();
  const { getCachedDeck, saveDeck } = useSwipeCache();
  const [deck, setDeck] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [swipeCount, setSwipeCount] = useState(0);

  const sessionSwipedRef = useRef<Set<string>>(new Set());
  const fetchingMoreRef = useRef(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn || !userId) {
      setLoading(false);
      return;
    }

    const cached = getCachedDeck(userId);
    if (cached && cached.length > 0) {
      setDeck(cached);
      setLoading(false);
    } else {
      getSwipeCandidates()
        .then((items) => {
          setDeck(items);
          saveDeck(items, userId);
        })
        .catch(() => {
          toast.error("Could not load swipe candidates");
        })
        .finally(() => setLoading(false));
    }
  }, [isSignedIn, isLoaded, userId, getCachedDeck, saveDeck]);

  const loadMoreCandidates = useCallback(
    async (currentDeck: any[]) => {
      if (fetchingMoreRef.current || !userId) return;
      fetchingMoreRef.current = true;

      try {
        const excludeKeys = [
          ...currentDeck.map(mediaKey),
          ...Array.from(sessionSwipedRef.current),
        ];
        const items = await getSwipeCandidates(excludeKeys);
        if (items.length === 0) return;

        setDeck((prev) => {
          const existingKeys = new Set([
            ...prev.map(mediaKey),
            ...Array.from(sessionSwipedRef.current),
          ]);
          const fresh = items.filter((item) => !existingKeys.has(mediaKey(item)));
          if (fresh.length === 0) return prev;
          const newDeck = [...prev, ...fresh];
          saveDeck(newDeck, userId);
          return newDeck;
        });
      } catch (err) {
        console.error(err);
      } finally {
        fetchingMoreRef.current = false;
      }
    },
    [saveDeck, userId]
  );

  const handleSwipeAction = (item: any, direction: "like" | "dislike") => {
    const key = mediaKey(item);
    sessionSwipedRef.current.add(key);
    setSwipeCount((prev) => prev + 1);

    setDeck((prev) => {
      const nextDeck = prev.filter((card) => mediaKey(card) !== key);
      saveDeck(nextDeck, userId);

      if (nextDeck.length < 5) {
        void loadMoreCandidates(nextDeck);
      }
      return nextDeck;
    });

    void saveSwipe(
      item.id,
      item.mediaType || "movie",
      item.title,
      item.posterPath,
      item.genreIds || [],
      direction
    ).catch((err) => {
      console.error(err);
      toast.error("Failed to save swipe");
    });
  };

  if (!isLoaded || loading) {
    return (
      <div className="relative mx-auto max-w-md px-4 py-8 flex flex-col min-h-[75vh] justify-between">
        <div className="flex items-center justify-between text-xs text-muted mb-4">
          <div className="skeleton h-4 w-24 rounded-md" />
          <div className="skeleton h-4 w-32 rounded-md" />
        </div>
        <div className="relative flex-1 flex items-center justify-center min-h-[460px]">
          <div className="skeleton aspect-[2/3] w-full max-w-[340px] rounded-3xl" />
        </div>
        <div className="flex items-center justify-center gap-6 mt-6">
          <div className="skeleton h-14 w-14 rounded-full" />
          <div className="skeleton h-14 w-14 rounded-full" />
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
        <GlassCard
          material="clear"
          className="p-8 rounded-3xl max-w-sm w-full space-y-6 flex flex-col items-center"
        >
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-accent-soft text-accent">
            <Sparkles className="h-8 w-8 fill-current" />
          </div>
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
            icon={<ArrowRight className="h-4 w-4" />}
          >
            <Link href="/sign-in?redirectTo=%2Fswipe">Sign In to Continue</Link>
          </GlassButton>
        </GlassCard>
      </div>
    );
  }

  const activeCard = deck[0];

  return (
    <div className="relative mx-auto max-w-md px-4 py-4 sm:py-6 flex flex-col min-h-[calc(100dvh-11rem)] justify-between">
      {/* Top Session Stat */}
      <div className="flex items-center justify-between text-xs text-muted mb-3 px-1">
        <span className="font-semibold uppercase tracking-wider text-[11px]">
          Swipe Discovery
        </span>
        <span>{swipeCount} swiped this session</span>
      </div>

      {/* Card Stack container */}
      <div className="relative flex-1 flex items-center justify-center min-h-[410px] sm:min-h-[500px]">
        <AnimatePresence>
          {activeCard ? (
            <SwipeCard
              key={mediaKey(activeCard)}
              item={activeCard}
              onSwipe={(dir) => handleSwipeAction(activeCard, dir)}
            />
          ) : (
            <GlassCard
              material="clear"
              className="text-center p-8 rounded-3xl space-y-4 max-w-[340px] w-full"
            >
              <div className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent mx-auto">
                <Sparkles className="h-6 w-6 fill-current" />
              </div>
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
            onClick={() => handleSwipeAction(activeCard, "dislike")}
            className="h-14 w-14 px-0 rounded-full text-red-500"
            aria-label="Dislike"
          >
            <X className="h-6 w-6" strokeWidth={2.2} />
          </GlassButton>

          <GlassButton
            type="button"
            material="tinted"
            size="xl"
            onClick={() => handleSwipeAction(activeCard, "like")}
            className="h-14 w-14 px-0 rounded-full bg-accent text-accent-contrast"
            aria-label="Like"
          >
            <Heart className="h-6 w-6 fill-current" />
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
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotate = useTransform(x, [-200, 200], [-20, 20]);
  const opacity = useTransform(x, [-180, 0, 180], [0.6, 1, 0.6]);
  const likeOpacity = useTransform(x, [0, 80], [0, 1]);
  const dislikeOpacity = useTransform(x, [-80, 0], [1, 0]);

  const handleDragEnd = (_: any, info: any) => {
    const swipeThreshold = 90;
    if (info.offset.x > swipeThreshold) {
      onSwipe("like");
    } else if (info.offset.x < -swipeThreshold) {
      onSwipe("dislike");
    }
  };

  const poster = posterUrl(item.posterPath, "lg");

  return (
    <motion.div
      style={{ x, y, rotate, opacity }}
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.65}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.03, cursor: "grabbing" }}
      className={cn(
        "absolute w-full max-w-[330px] sm:max-w-[360px] h-[410px] sm:h-[500px] overflow-hidden rounded-3xl cursor-grab",
        "border border-default bg-surface shadow-elevated select-none"
      )}
      exit={{ scale: 0.85, opacity: 0, transition: { duration: 0.2 } }}
    >
      {/* Background Poster */}
      <div className="absolute inset-0 z-0 bg-subtle">
        {poster ? (
          <Image
            src={poster}
            alt={item.title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-muted">
            No Poster
          </div>
        )}
      </div>

      {/* Swipe Indicators */}
      <motion.div
        style={{ opacity: likeOpacity }}
        className="absolute top-6 left-6 z-20 rotate-[-10deg]"
      >
        <GlassBadge className="bg-green-600 text-white font-bold text-base px-4 py-1.5 rounded-full">
          LIKE
        </GlassBadge>
      </motion.div>
      <motion.div
        style={{ opacity: dislikeOpacity }}
        className="absolute top-6 right-6 z-20 rotate-[10deg]"
      >
        <GlassBadge className="bg-red-600 text-white font-bold text-base px-4 py-1.5 rounded-full">
          PASS
        </GlassBadge>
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

        <Link
          href={
            item.mediaType === "tv"
              ? `/series/${item.id}`
              : `/movies/${item.id}`
          }
          className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline w-fit pt-1"
        >
          <Info className="h-3.5 w-3.5" />
          View Details
        </Link>
      </div>
    </motion.div>
  );
}
