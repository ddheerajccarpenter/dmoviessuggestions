"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  getRoomDetails,
  getRoomRecommendations,
  updateRoomStatus,
  submitPreferences,
  submitSwipe,
  submitVote,
  leaveRoom,
  getWatchProviders,
  getMediaVideos,
} from "@/lib/rooms-actions";
import {
  faArrowLeft,
  faCheck,
  faCopy,
  faCrown,
  faHeart,
  faPlay,
  faShieldHalved,
  faTrophy,
  faUser,
  faUsers,
  faWandMagicSparkles,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";
import Link from "next/link";
import {
  GlassActionButton,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
} from "@/components/liquid-glass";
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
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";
import type { MediaItem } from "@/types/movie";

const MOOD_OPTIONS = [
  "Funny",
  "Emotional",
  "Intense",
  "Romantic",
  "Mind Blowing",
  "Suspenseful",
  "Dark",
  "Thought Provoking",
];

const GENRE_OPTIONS = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
];

interface EnrichedRecommendation extends MediaItem {
  matchScore: number;
  reasons: string[];
}

export function RoomWorkspaceClient({
  roomId,
  currentUserId,
  initialDetails,
}: {
  roomId: string;
  currentUserId: string;
  initialDetails: any;
}) {
  const router = useRouter();

  const [details, setDetails] = useState(initialDetails);
  const [recommendations, setRecommendations] = useState<
    EnrichedRecommendation[]
  >([]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [prefType, setPrefType] = useState<"movie" | "tv" | "both">("both");
  const [prefRuntime, setPrefRuntime] = useState<"90" | "120" | "any">("any");
  const [prefLanguage, setPrefLanguage] = useState<string>("any");
  const [prefMoods, setPrefMoods] = useState<string[]>([]);
  const [prefGenres, setPrefGenres] = useState<number[]>([]);

  const [showSwiper, setShowSwiper] = useState(false);
  const [swiperIndex, setSwiperIndex] = useState(0);

  const [winnerProviders, setWinnerProviders] = useState<any[]>([]);
  const [winnerTrailer, setWinnerTrailer] = useState<string | null>(null);
  const [confirmLeave] = useState(() => createConfirm());

  const requestId = useRef(0);
  const fetching = useRef(false);
  const [offline, setOffline] = useState(false);
  const [manualCopy, setManualCopy] = useState("");
  const copyTimers = useRef<{code?: number; link?: number}>({});
  useEffect(() => () => {
    requestId.current++;
    fetching.current = false;
    Object.values(copyTimers.current).forEach(timer => clearTimeout(timer));
  }, [roomId]);
  const lastRecsRevisionRef = useRef<string>("");

  const { room, members, preferences, votes } = details;
  const isHost = room.created_by === currentUserId;
  const myPref = preferences.find((p: any) => p.user_id === currentUserId);
  const hasSubmittedPrefs = myPref?.submitted || false;

  const refreshRoom = useCallback(
    async (forceRecs = false, background = false) => {
      // A mutation must supersede a slow poll, never disappear behind it.
      if (background && fetching.current) return;
      const token = ++requestId.current;
      fetching.current = true;
      try {
        const next = await getRoomDetails(roomId);
        if (token !== requestId.current) return;
        if (!next) throw new Error("Room unavailable");
        setDetails((old: typeof next) => JSON.stringify(old) === JSON.stringify(next) ? old : next);
        if (next.room.status === "voting" && (forceRecs || next.revisionKey !== lastRecsRevisionRef.current)) {
          const recs = await getRoomRecommendations(roomId);
          if (token !== requestId.current) return;
          setRecommendations(recs as EnrichedRecommendation[]);
          lastRecsRevisionRef.current = next.revisionKey;
        }
        setOffline(false);
      } catch {
        if (token !== requestId.current) return;
        setOffline(true);
        if (!background) throw new Error("Could not refresh room");
      } finally {
        if (token === requestId.current) fetching.current = false;
      }
    },
    [roomId]
  );

  useEffect(() => {
    if (room.status === "voting") void refreshRoom(true, true);

    if (room.status === "finished") return;

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      void refreshRoom(false, true);
    }, 5000);

    const onVisibility = () => {
      if (!document.hidden) void refreshRoom(false, true);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [room.status, refreshRoom]);

  useEffect(() => {
    let stale = false;
    if (room.status === "finished" && room.winner_media_id) {
      const fetchWinnerData = async () => {
        const id = room.winner_media_id;
        const type = room.winner_media_type as "movie" | "tv";
        try {
          const [providers, videos] = await Promise.all([
            getWatchProviders(id, type),
            getMediaVideos(id, type),
          ]);
          if (stale) return;
          setWinnerProviders(providers || []);
          const tr = videos?.find(
            (v: any) =>
              v.site === "YouTube" &&
              (v.type === "Trailer" || v.type === "Teaser")
          );
          if (tr) setWinnerTrailer(tr.key);
        } catch (err) {
          console.error("Error fetching winner meta:", err);
        }
      };
      void fetchWinnerData();
    }
    return () => { stale = true; };
  }, [room.status, room.winner_media_id, room.winner_media_type]);

  const copy = async (kind: "code" | "link") => {
    const code = kind === "code";
    const value = code ? room.code : `${location.origin}/rooms?code=${encodeURIComponent(room.code)}`;
    const mark = code ? setCopiedCode : setCopiedLink;
    clearTimeout(copyTimers.current[kind]);
    try {
      await navigator.clipboard.writeText(value);
      setManualCopy("");
      mark(true);
      toast.success(code ? "Room code copied" : "Invite link copied");
      copyTimers.current[kind] = window.setTimeout(() => mark(false), 2000);
    } catch {
      mark(false);
      setManualCopy(value);
    }
  };
  const copyCode = () => copy("code");
  const copyLink = () => copy("link");

  const handleLeave = async () => {
    const ok = await confirmLeave();
    if (!ok) return;
    try {
      await leaveRoom(roomId);
      router.push("/rooms");
    } catch (err: any) {
      toast.error("Could not leave room. Try again.");
    }
  };

  const handleStatusChange = async (
    status: "waiting" | "preferences" | "voting" | "finished",
    winner?: {
      mediaId: number;
      mediaType: "movie" | "tv";
      title: string;
      posterPath: string | null;
    }
  ) => {
    await updateRoomStatus(roomId, status, winner);
    await refreshRoom(status === "voting");
  };

  const handlePreferenceSubmit = async () => {
    await submitPreferences(roomId, {
      moods: prefMoods,
      genres: prefGenres,
      languages: [prefLanguage],
      runtime: prefRuntime,
      movieType: prefType,
    });
    toast.success("Preferences submitted");
    await refreshRoom();
  };

  const toggleGenre = (genreId: number) => {
    setPrefGenres((prev) =>
      prev.includes(genreId)
        ? prev.filter((id) => id !== genreId)
        : [...prev, genreId]
    );
  };

  const toggleMood = (mood: string) => {
    setPrefMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  const handleSwipeVote = async (
    item: MediaItem,
    direction: "like" | "dislike" | "skip"
  ) => {
    setSwiperIndex((prev) => prev + 1);
    try {
      await submitSwipe(roomId, {
        mediaId: item.id,
        mediaType: item.mediaType,
        title: item.title,
        posterPath: item.posterPath,
        direction,
      });
      await refreshRoom(true);
    } catch (err: any) {
      toast.error(err?.message || "Failed to record swipe");
    }
  };

  const handleListVote = async (
    item: MediaItem,
    voteType: "watch" | "maybe" | "skip"
  ) => {
    try {
      await submitVote(roomId, item.id, voteType, item.mediaType);
      await refreshRoom();
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit vote");
    }
  };

  const handleSelectWinner = async (item: MediaItem) => {
    await handleStatusChange("finished", {
      mediaId: item.id,
      mediaType: item.mediaType,
      title: item.title,
      posterPath: item.posterPath,
    });
    toast.success(`${item.title} picked as tonight's winner!`);
  };

  return (
    <>
      <GlassDialog alert controller={confirmLeave.controller}>
        <GlassDialogContent>
          <GlassDialogTitle>Leave Room?</GlassDialogTitle>
          <GlassDialogDescription>
            You can rejoin anytime using room code {room.code}.
          </GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>Stay</GlassDialogClose>
            <GlassDialogClose variant="destructive" value="confirm">
              Leave Room
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>

      {/* Swiper Modal via Liquid Glass Dialog */}
      <GlassDialog open={showSwiper} onOpenChange={setShowSwiper}>
        <GlassDialogContent className="max-w-sm">
          <GlassDialogTitle>Swipe Movie Night Deck</GlassDialogTitle>
          <GlassDialogDescription>
            Like, skip, or pass cards to sharpen the group&apos;s match score.
          </GlassDialogDescription>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
          {recommendations.length > 0 && swiperIndex < recommendations.length ? (
            (() => {
              const item = recommendations[swiperIndex];
              return (
                <div className="w-full flex flex-col items-center space-y-5">
                  <div className="relative w-full aspect-[2/3] max-h-[340px] rounded-2xl overflow-hidden shadow-sm border border-default">
                    {item.posterPath ? (
                      <Image
                        src={`https://image.tmdb.org/t/p/w342${item.posterPath}`}
                        alt={item.title}
                        fill
                        priority
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-subtle flex items-center justify-center text-muted">
                        No Image
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/60 to-transparent p-4 text-white">
                      <h4 className="text-base font-bold truncate">
                        {item.title}
                      </h4>
                      <p className="text-xs opacity-75">
                        {item.year ? `${item.year} · ` : ""}
                        {item.mediaType === "tv" ? "TV Series" : "Movie"}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center items-center gap-4 w-full">
                    <GlassButton
                      material="clear"
                      onClick={() => handleSwipeVote(item, "dislike")}
                      className="h-12 w-12 px-0 rounded-full text-red-500"
                      aria-label={`Dislike ${item.title}`}
                    >
                      <FaIcon icon={faXmark} className="h-4 w-4" />
                    </GlassButton>
                    <GlassButton
                      size="sm"
                      material="clear"
                      className="min-h-11 px-4"
                      onClick={() => handleSwipeVote(item, "skip")}
                    >
                      Skip
                    </GlassButton>
                    <GlassButton
                      material="tinted"
                      onClick={() => handleSwipeVote(item, "like")}
                      className="h-12 w-12 px-0 rounded-full bg-accent text-accent-contrast"
                      aria-label={`Like ${item.title}`}
                    >
                      <FaIcon icon={faHeart} className="h-4 w-4" />
                    </GlassButton>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="w-full py-8 text-center space-y-4">
              <FaIcon icon={faWandMagicSparkles} className="h-9 w-9 text-accent mx-auto" />
              <div>
                <p className="text-sm font-bold text-default">
                  End of Card Deck!
                </p>
                <p className="text-xs text-muted">
                  You&apos;ve swiped all matching suggestions.
                </p>
              </div>
              <GlassDialogFooter>
                <GlassDialogClose variant="solid">
                  View Matches
                </GlassDialogClose>
              </GlassDialogFooter>
            </div>
          )}
          </div>
        </GlassDialogContent>
      </GlassDialog>

      <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8 fade-in-up">
        {offline && (
          <div role="alert" className="flex items-center gap-2 text-sm">
            <span>Room updates paused.</span>
            <GlassButton size="sm" material="clear" onClick={() => void refreshRoom(true, true)}>
              Retry
            </GlassButton>
          </div>
        )}
        {manualCopy && (
          <label className="block text-sm space-y-2">
            <span>Select and copy this invitation</span>
            <GlassInput
              size="md"
              clearable={false}
              readOnly
              value={manualCopy}
              autoFocus
              onFocus={(e: React.FocusEvent<HTMLInputElement>) =>
                e.currentTarget.select()
              }
              className="!w-full"
            />
          </label>
        )}
        {/* Header Info */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-default">
          <div className="min-w-0 max-w-full space-y-1.5 [overflow-wrap:anywhere]">
            <div className="flex flex-wrap items-center gap-2">
              <GlassButton asChild size="sm" material="clear" className="size-11 px-0" aria-label="Back to rooms">
                <Link href="/rooms">
                  <FaIcon icon={faArrowLeft} className="h-3.5 w-3.5" />
                </Link>
              </GlassButton>
              <GlassPill material="tinted" className="bg-amber-500 text-black text-[10px] font-bold px-2.5 py-0.5 uppercase">
                {room.status}
              </GlassPill>
              <span className="text-muted text-xs">• Code: {room.code}</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-default tracking-tight">
              {room.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <GlassButton
              size="sm"
              material="clear"
              onClick={copyCode}
              icon={
                <FaIcon icon={copiedCode ? faCheck : faCopy} className="h-3.5 w-3.5" />
              }
              iconPosition="start"
            >
              {copiedCode ? "Copied" : "Copy Code"}
            </GlassButton>
            <GlassButton
              size="sm"
              material="clear"
              onClick={copyLink}
              icon={
                <FaIcon icon={copiedLink ? faCheck : faCopy} className="h-3.5 w-3.5" />
              }
              iconPosition="start"
            >
              {copiedLink ? "Copied" : "Copy Link"}
            </GlassButton>
            <GlassButton size="sm" material="clear" onClick={handleLeave}>
              Leave
            </GlassButton>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main interactive area */}
          <div className="lg:col-span-8 space-y-6">
            {/* Waiting State */}
            {room.status === "waiting" && (
              <GlassCard
                material="clear"
                className="p-8 rounded-3xl text-center space-y-6 max-w-xl mx-auto"
              >
                <FaIcon icon={faUsers} className="h-12 w-12 text-accent mx-auto" />
                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-default">
                    Waiting for Members
                  </h2>
                  <p className="text-sm text-soft">
                    Share room code{" "}
                    <span className="font-bold text-accent">{room.code}</span>{" "}
                    with your friends. Once everyone is in the lobby, the host
                    can begin preference collection.
                  </p>
                </div>

                <GlassCard material="clear" tint={0.65} className="p-4 rounded-2xl max-w-sm mx-auto flex items-center justify-between">
                  <span className="text-sm font-bold tracking-widest text-default uppercase">
                    {room.code}
                  </span>
                  <GlassButton
                    size="sm"
                    material="clear"
                    onClick={copyCode}
                    className="size-11 px-0"
                    aria-label="Copy room code"
                  >
                    <FaIcon icon={copiedCode ? faCheck : faCopy} className="h-3.5 w-3.5" />
                  </GlassButton>
                </GlassCard>

                {isHost ? (
                  <GlassActionButton
                    size="lg"
                    material="tinted"
                    className="bg-accent text-accent-contrast mx-auto"
                    pendingLabel="Starting"
                    successLabel="Started"
                    onAction={() => handleStatusChange("preferences")}
                    onActionError={() => toast.error("Failed to start session")}
                  >
                    Start preferences
                  </GlassActionButton>
                ) : (
                  <p className="text-xs text-muted italic">
                    Waiting for host to start...
                  </p>
                )}
              </GlassCard>
            )}

            {/* Preferences Collection State */}
            {room.status === "preferences" && (
              <>
                {hasSubmittedPrefs ? (
                  <GlassCard
                    material="clear"
                    className="p-8 rounded-3xl text-center space-y-6 max-w-xl mx-auto"
                  >
                    <GlassPill material="clear" tint={0.65} className="mx-auto h-14 w-14 text-default">
                      <FaIcon icon={faCheck} className="h-6 w-6" />
                    </GlassPill>
                    <div className="space-y-2">
                      <h2 className="text-xl font-bold text-default">
                        Preferences Submitted
                      </h2>
                      <p className="text-sm text-soft">
                        We&apos;ve collected your tastes. Hang tight while other
                        members finish submitting their preferences.
                      </p>
                    </div>

                    <div className="text-xs text-muted">
                      Ready members:{" "}
                      {preferences.filter((p: any) => p.submitted).length} of{" "}
                      {members.length} joined.
                    </div>

                    {isHost && (
                      <GlassActionButton
                        size="lg"
                        material="tinted"
                        className="bg-accent text-accent-contrast mx-auto"
                        pendingLabel="Calculating"
                        successLabel="Voting Open"
                        onAction={() => handleStatusChange("voting")}
                        onActionError={() =>
                          toast.error("Failed to start voting")
                        }
                      >
                        Start match voting
                      </GlassActionButton>
                    )}
                  </GlassCard>
                ) : (
                  <GlassCard material="clear" className="p-6 sm:p-8 rounded-3xl">
                    <div className="flex items-center gap-2 mb-6">
                      <FaIcon icon={faWandMagicSparkles} className="h-4 w-4 text-accent" />
                      <h2 className="text-lg font-bold text-default">
                        What are you in the mood for?
                      </h2>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handlePreferenceSubmit().catch(() =>
                          toast.error("Failed to submit preferences")
                        );
                      }}
                      className="space-y-6"
                    >
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-muted block">
                          Movie Type
                        </label>
                        <GlassButtonGroup
                          size="md"
                          material="clear"
                          aria-label="Media type"
                          className="w-full max-w-full overflow-x-auto scrollbar-none"
                        >
                          {(["movie", "tv", "both"] as const).map((type) => (
                            <GlassButtonGroupItem
                              key={type}
                              aria-pressed={prefType === type}
                              onClick={() => setPrefType(type)}
                              className={cn(
                                "min-h-10 min-w-0 flex-1 max-sm:px-2 max-sm:text-xs",
                                prefType === type && "text-accent font-bold"
                              )}
                            >
                              {type === "both"
                                ? "Either"
                                : type === "tv"
                                ? "Series"
                                : "Movie"}
                            </GlassButtonGroupItem>
                          ))}
                        </GlassButtonGroup>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-muted block">
                          Max Length
                        </label>
                        <GlassButtonGroup
                          size="md"
                          material="clear"
                          aria-label="Max length"
                          className="w-full max-w-full overflow-x-auto scrollbar-none"
                        >
                          {(["90", "120", "any"] as const).map((time) => (
                            <GlassButtonGroupItem
                              key={time}
                              aria-pressed={prefRuntime === time}
                              onClick={() => setPrefRuntime(time)}
                              className={cn(
                                "min-h-10 min-w-0 flex-1 max-sm:px-2 max-sm:text-xs",
                                prefRuntime === time && "text-accent font-bold"
                              )}
                            >
                              {time === "90"
                                ? "Under 90m"
                                : time === "120"
                                ? "Under 2h"
                                : "Any length"}
                            </GlassButtonGroupItem>
                          ))}
                        </GlassButtonGroup>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-muted block">
                          Language
                        </label>
                        <GlassButtonGroup
                          size="md"
                          material="clear"
                          aria-label="Language"
                          className="w-full max-w-full overflow-x-auto scrollbar-none"
                        >
                          {[
                            { code: "any", name: "Any" },
                            { code: "en", name: "English" },
                            { code: "hi", name: "Hindi" },
                            { code: "ko", name: "Korean" },
                          ].map((lang) => (
                            <GlassButtonGroupItem
                              key={lang.code}
                              aria-pressed={prefLanguage === lang.code}
                              onClick={() => setPrefLanguage(lang.code)}
                              className={cn(
                                "min-h-10 min-w-0 flex-1 max-sm:px-2 max-sm:text-xs",
                                prefLanguage === lang.code &&
                                  "text-accent font-bold"
                              )}
                            >
                              {lang.name}
                            </GlassButtonGroupItem>
                          ))}
                        </GlassButtonGroup>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-muted block">
                          Select Moods
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {MOOD_OPTIONS.map((mood) => {
                            const selected = prefMoods.includes(mood);
                            return (
                              <GlassButton
                                key={mood}
                                type="button"
                                size="sm"
                                material={selected ? "tinted" : "clear"}
                                aria-pressed={selected}
                                onClick={() => toggleMood(mood)}
                                className={cn(
                                  "min-h-10",
                                  selected && "bg-accent text-accent-contrast"
                                )}
                              >
                                {mood}
                              </GlassButton>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-muted block">
                          Favorite Genres
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {GENRE_OPTIONS.map((genre) => {
                            const selected = prefGenres.includes(genre.id);
                            return (
                              <GlassButton
                                key={genre.id}
                                type="button"
                                size="sm"
                                material={selected ? "tinted" : "clear"}
                                aria-pressed={selected}
                                onClick={() => toggleGenre(genre.id)}
                                className={cn(
                                  "min-h-10",
                                  selected && "bg-accent text-accent-contrast"
                                )}
                              >
                                {genre.name}
                              </GlassButton>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <GlassActionButton
                          type="button"
                          size="lg"
                          material="tinted"
                          className="bg-accent text-accent-contrast"
                          pendingLabel="Saving"
                          successLabel="Submitted"
                          onAction={handlePreferenceSubmit}
                          onActionError={() =>
                            toast.error("Failed to submit preferences")
                          }
                        >
                          Submit Preferences
                        </GlassActionButton>
                      </div>
                    </form>
                  </GlassCard>
                )}
              </>
            )}

            {/* Voting State */}
            {room.status === "voting" && (
              <div className="space-y-6">
                <GlassCard
                  material="clear"
                  className="flex flex-wrap items-center justify-between p-4 rounded-2xl gap-4"
                >
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-semibold text-default">
                      Swipe Picker Active
                    </h3>
                    <p className="text-xs text-muted">
                      Swipe movie cards to quickly build consensus scores.
                    </p>
                  </div>
                  <GlassButton
                    size="sm"
                    material="tinted"
                    className="bg-accent text-accent-contrast"
                    icon={<FaIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5" />}
                    iconPosition="start"
                    onClick={() => {
                      setSwiperIndex(0);
                      setShowSwiper(true);
                    }}
                  >
                    Swipe Cards Mode
                  </GlassButton>
                </GlassCard>

                {recommendations.length === 0 ? (
                  <GlassCard
                    material="clear"
                    className="p-12 text-center rounded-3xl"
                  >
                    <div className="animate-pulse space-y-4">
                      <div className="h-6 w-48 bg-subtle rounded mx-auto" />
                      <div className="h-10 w-full max-w-md bg-subtle rounded-xl mx-auto" />
                    </div>
                  </GlassCard>
                ) : (
                  <div className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted px-1">
                      Group Compatibility Picks
                    </h2>

                    <div className="space-y-4">
                      {recommendations.map((item) => {
                        const itemVotes = votes.filter(
                          (v: any) =>
                            v.media_id === item.id &&
                            (v.media_type || item.mediaType) === item.mediaType
                        );
                        const myVote = itemVotes.find(
                          (v: any) => v.user_id === currentUserId
                        )?.vote;

                        const watchCount = itemVotes.filter(
                          (v: any) => v.vote === "watch"
                        ).length;
                        const maybeCount = itemVotes.filter(
                          (v: any) => v.vote === "maybe"
                        ).length;
                        const skipCount = itemVotes.filter(
                          (v: any) => v.vote === "skip"
                        ).length;

                        return (
                          <GlassCard
                            key={`${item.mediaType}-${item.id}`}
                            material="clear"
                            className="rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 relative overflow-hidden items-start"
                          >
                            <div className="hidden sm:block absolute top-4 right-4">
                              <GlassPill material="tinted" className="bg-amber-500 text-black text-xs font-bold px-3 py-1">
                                {item.matchScore}% Match
                              </GlassPill>
                            </div>

                            <Link
                              href={
                                item.mediaType === "tv"
                                  ? `/series/${item.id}`
                                  : `/movies/${item.id}`
                              }
                              aria-label={item.title}
                              className="relative w-20 sm:w-28 md:w-32 aspect-[2/3] rounded-xl overflow-hidden shadow-soft flex-shrink-0 focus-ring"
                            >
                              {item.posterPath ? (
                                <Image
                                  src={`https://image.tmdb.org/t/p/w185${item.posterPath}`}
                                  alt={item.title}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-subtle flex items-center justify-center text-muted text-xs">
                                  No Poster
                                </div>
                              )}
                            </Link>

                            <div className="w-full flex-1 space-y-3 min-w-0">
                              <div className="space-y-1">
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="text-base font-bold text-default truncate sm:pr-28">
                                    {item.title}
                                  </h3>
                                  <GlassPill material="tinted" className="sm:hidden bg-amber-500 text-black text-[10px] font-bold px-2 py-0.5 shrink-0">
                                    {item.matchScore}%
                                  </GlassPill>
                                </div>
                                <p className="text-xs text-muted">
                                  {item.year ? `${item.year} · ` : ""}
                                  {item.mediaType === "tv"
                                    ? "TV Series"
                                    : "Movie"}
                                </p>
                              </div>

                              <ul className="text-xs space-y-1 text-soft font-normal">
                                {item.reasons.map((reason, i) => (
                                  <li
                                    key={i}
                                    className="flex items-center gap-1.5"
                                  >
                                    <span className="h-1.5 w-1.5 rounded-full bg-accent flex-shrink-0" />
                                    <span className="truncate">{reason}</span>
                                  </li>
                                ))}
                              </ul>

                              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <GlassButton
                                    size="sm"
                                    material={
                                      myVote === "watch" ? "tinted" : "clear"
                                    }
                                    aria-pressed={myVote === "watch"}
                                    onClick={() =>
                                      handleListVote(item, "watch")
                                    }
                                    className={cn(
                                      "min-h-10",
                                      myVote === "watch" &&
                                        "bg-accent text-accent-contrast"
                                    )}
                                  >
                                    Watch ({watchCount})
                                  </GlassButton>
                                  <GlassButton
                                    size="sm"
                                    material={
                                      myVote === "maybe" ? "tinted" : "clear"
                                    }
                                    aria-pressed={myVote === "maybe"}
                                    onClick={() =>
                                      handleListVote(item, "maybe")
                                    }
                                    className={cn(
                                      "min-h-10",
                                      myVote === "maybe" &&
                                        "bg-amber-500 text-black"
                                    )}
                                  >
                                    Maybe ({maybeCount})
                                  </GlassButton>
                                  <GlassButton
                                    size="sm"
                                    material={
                                      myVote === "skip" ? "tinted" : "clear"
                                    }
                                    aria-pressed={myVote === "skip"}
                                    onClick={() => handleListVote(item, "skip")}
                                    className={cn(
                                      "min-h-10",
                                      myVote === "skip" &&
                                        "bg-red-600 text-white"
                                    )}
                                  >
                                    Pass ({skipCount})
                                  </GlassButton>
                                </div>

                                {isHost && (
                                  <GlassActionButton
                                    size="sm"
                                    material="tinted"
                                    className="sm:ml-auto bg-accent text-accent-contrast"
                                    icon={<FaIcon icon={faCrown} className="h-3.5 w-3.5" />}
                                    pendingLabel="Picking"
                                    successLabel="Picked"
                                    onAction={() => handleSelectWinner(item)}
                                    onActionError={() =>
                                      toast.error("Failed to select winner")
                                    }
                                  >
                                    Pick as Winner
                                  </GlassActionButton>
                                )}
                              </div>
                            </div>
                          </GlassCard>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Finished State — Winner spotlight */}
            {room.status === "finished" && (
              <GlassCard
                material="clear"
                className="p-6 sm:p-8 rounded-3xl text-center space-y-6 relative overflow-hidden max-w-2xl mx-auto"
              >
                <div className="flex items-center justify-center gap-1.5 text-accent text-xs font-semibold">
                  <FaIcon icon={faTrophy} className="h-4 w-4 text-amber-400" />
                  <span>Tonight&apos;s Selection</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-default tracking-tight">
                  {room.winner_title}
                </h2>

                <div className="relative w-48 sm:w-60 aspect-[2/3] rounded-2xl overflow-hidden mx-auto shadow-elevated ring-1 ring-black/5 dark:ring-white/10">
                  {room.winner_poster_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w342${room.winner_poster_path}`}
                      alt={room.winner_title || ""}
                      fill
                      priority
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-subtle flex items-center justify-center text-muted text-xs">
                      No Poster
                    </div>
                  )}
                </div>

                {winnerProviders.length > 0 && (
                  <div className="space-y-2 max-w-sm mx-auto">
                    <p className="text-xs font-medium text-soft">
                      Stream it tonight on:
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {winnerProviders.map((p) => (
                        <div
                          key={p.provider_name}
                          title={p.provider_name}
                          className="relative w-8 h-8 rounded-lg overflow-hidden border border-default shadow-soft"
                        >
                          <Image
                            src={`https://image.tmdb.org/t/p/original${p.logo_path}`}
                            alt={p.provider_name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-center gap-3">
                  {room.winner_media_id && (
                    <GlassButton asChild size="sm" material="clear">
                      <Link
                        href={
                          room.winner_media_type === "tv"
                            ? `/series/${room.winner_media_id}`
                            : `/movies/${room.winner_media_id}`
                        }
                      >
                        View Title Details
                      </Link>
                    </GlassButton>
                  )}
                  {winnerTrailer && (
                    <GlassButton
                      asChild
                      size="sm"
                      material="tinted"
                      className="bg-accent text-accent-contrast"
                      icon={<FaIcon icon={faPlay} className="h-3 w-3" />}
                      iconPosition="start"
                    >
                      <a
                        href={`https://www.youtube.com/watch?v=${winnerTrailer}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Watch Trailer
                      </a>
                    </GlassButton>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  {isHost && (
                    <GlassActionButton
                      size="sm"
                      material="clear"
                      pendingLabel="Resetting"
                      successLabel="Reset"
                      onAction={() => handleStatusChange("waiting")}
                      onActionError={() => toast.error("Failed to reset room")}
                    >
                      Reset Room Session
                    </GlassActionButton>
                  )}
                  <GlassButton asChild size="sm" material="clear">
                    <Link href="/rooms">Back to Portal</Link>
                  </GlassButton>
                </div>
              </GlassCard>
            )}
          </div>

          {/* Sidebar Members Panel */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2 px-1">
              <FaIcon icon={faUsers} className="h-3.5 w-3.5 text-muted" />
              <h2 className="text-xs font-semibold text-muted">
                Lobby Members ({members.length}/10)
              </h2>
            </div>

            <GlassCard material="clear" className="p-4 rounded-3xl space-y-3">
              {members.map((member: any) => {
                const profile = member.profiles;
                const hasSubmitted = preferences.find(
                  (p: any) => p.user_id === member.user_id
                )?.submitted;
                const isMemberHost = room.created_by === member.user_id;

                return (
                  <GlassCard
                    key={member.id}
                    material="clear"
                    tint={0.55}
                    className="flex items-center justify-between p-2.5 rounded-2xl"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GlassPill material="tinted" className="h-8 w-8 bg-accent/15 text-accent text-xs font-bold shrink-0">
                        {profile?.email?.charAt(0).toUpperCase() || (
                          <FaIcon icon={faUser} className="h-3.5 w-3.5" />
                        )}
                      </GlassPill>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-default truncate block max-w-[150px]">
                          {profile?.email?.split("@")[0] || "Guest User"}
                        </span>
                        {isMemberHost && (
                          <span className="text-[9px] font-bold text-accent uppercase flex items-center gap-1">
                            <FaIcon icon={faShieldHalved} className="h-2.5 w-2.5" /> Host
                          </span>
                        )}
                      </div>
                    </div>

                    {room.status === "preferences" && (
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          hasSubmitted
                            ? "bg-accent animate-pulse motion-reduce:animate-none"
                            : "bg-muted"
                        )}
                        title={
                          hasSubmitted ? "Ready" : "Filling preferences..."
                        }
                      />
                    )}

                    {room.status === "voting" && (
                      <span className="text-[10px] font-semibold text-muted">
                        {
                          votes.filter((v: any) => v.user_id === member.user_id)
                            .length
                        }{" "}
                        votes cast
                      </span>
                    )}
                  </GlassCard>
                );
              })}
            </GlassCard>
          </div>
        </div>
      </div>
    </>
  );
}
