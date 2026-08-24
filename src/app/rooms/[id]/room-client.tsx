"use client";

import { useEffect, useState, useRef } from "react";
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
  Users2,
  Sparkles,
  Shield,
  Copy,
  Check,
  Play,
  Film,
  Trophy,
  ArrowLeft,
  X,
  Heart,
  ChevronRight,
  User,
  Tv,
  Crown
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { MediaItem } from "@/types/movie";

const MOOD_OPTIONS = ["Funny", "Emotional", "Intense", "Romantic", "Mind Blowing", "Suspenseful", "Dark", "Thought Provoking"];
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
  const [recommendations, setRecommendations] = useState<EnrichedRecommendation[]>([]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [prefType, setPrefType] = useState<"movie" | "tv" | "both">("both");
  const [prefRuntime, setPrefRuntime] = useState<"90" | "120" | "any">("any");
  const [prefLanguage, setPrefLanguage] = useState<string>("any");
  const [prefMoods, setPrefMoods] = useState<string[]>([]);
  const [prefGenres, setPrefGenres] = useState<number[]>([]);
  const [submittingPrefs, setSubmittingPrefs] = useState(false);

  const [showSwiper, setShowSwiper] = useState(false);
  const [swiperIndex, setSwiperIndex] = useState(0);

  const [winnerProviders, setWinnerProviders] = useState<any[]>([]);
  const [winnerTrailer, setWinnerTrailer] = useState<string | null>(null);

  const isFetchingRef = useRef(false);

  const { room, members, preferences, votes } = details;
  const isHost = room.created_by === currentUserId;
  const myPref = preferences.find((p: any) => p.user_id === currentUserId);
  const hasSubmittedPrefs = myPref?.submitted || false;

  useEffect(() => {
    const poll = async () => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      try {
        const nextDetails = await getRoomDetails(roomId);
        if (nextDetails) {
          setDetails(nextDetails);

          if (nextDetails.room.status === "voting") {
            const recs = await getRoomRecommendations(roomId);
            setRecommendations(recs as EnrichedRecommendation[]);
          }
        }
      } catch (err) {
        console.error("Polling error:", err);
      } finally {
        isFetchingRef.current = false;
      }
    };

    poll();
    const interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, [roomId]);

  useEffect(() => {
    if (room.status === "finished" && room.winner_media_id) {
      const fetchWinnerData = async () => {
        const id = room.winner_media_id;
        const type = room.winner_media_type as "movie" | "tv";
        try {
          const [providers, videos] = await Promise.all([
            getWatchProviders(id, type),
            getMediaVideos(id, type)
          ]);
          setWinnerProviders(providers || []);
          const tr = videos?.find((v: any) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"));
          if (tr) setWinnerTrailer(tr.key);
        } catch (err) {
          console.error("Error fetching winner meta:", err);
        }
      };
      fetchWinnerData();
    }
  }, [room.status, room.winner_media_id, room.winner_media_type]);

  const copyCode = () => {
    navigator.clipboard.writeText(room.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyLink = () => {
    const link = `${window.location.origin}/rooms?code=${room.code}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleLeave = async () => {
    if (confirm("Are you sure you want to leave this room?")) {
      await leaveRoom(roomId);
      router.push("/rooms");
    }
  };

  const handleStartPrefs = async () => {
    await updateRoomStatus(roomId, "preferences");
  };

  const handleStartVoting = async () => {
    await updateRoomStatus(roomId, "voting");
  };

  const handleReset = async () => {
    await updateRoomStatus(roomId, "waiting");
  };

  const handlePreferenceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingPrefs(true);
    try {
      await submitPreferences(roomId, {
        moods: prefMoods,
        genres: prefGenres,
        languages: [prefLanguage],
        runtime: prefRuntime,
        movieType: prefType,
      });
    } catch (err) {
      console.error(err);
      alert("Failed to submit preferences");
    } finally {
      setSubmittingPrefs(false);
    }
  };

  const toggleGenre = (genreId: number) => {
    setPrefGenres((prev) =>
      prev.includes(genreId) ? prev.filter((id) => id !== genreId) : [...prev, genreId]
    );
  };

  const toggleMood = (mood: string) => {
    setPrefMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  const handleSwipeVote = async (item: MediaItem, direction: "like" | "dislike" | "skip") => {
    await submitSwipe(roomId, {
      mediaId: item.id,
      mediaType: item.mediaType,
      title: item.title,
      posterPath: item.posterPath,
      direction,
    });

    setSwiperIndex((prev) => prev + 1);
  };

  const handleListVote = async (mediaId: number, voteType: "watch" | "maybe" | "skip") => {
    await submitVote(roomId, mediaId, voteType);
  };

  const handleSelectWinner = async (item: MediaItem) => {
    await updateRoomStatus(roomId, "finished", {
      mediaId: item.id,
      mediaType: item.mediaType,
      title: item.title,
      posterPath: item.posterPath,
    });
  };

  const renderStatusBadge = () => {
    const colors: Record<string, string> = {
      waiting: "bg-amber-500/10 text-amber-500 border border-amber-500/20",
      preferences: "bg-subtle text-default border border-border",
      voting: "bg-subtle text-default border border-border",
      finished: "bg-subtle text-default border border-border",
    };
    return (
      <span className={cn("text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full", colors[room.status])}>
        {room.status}
      </span>
    );
  };

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8 fade-in-up">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-default">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Link href="/rooms" className="text-soft hover:text-default transition-colors">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            {renderStatusBadge()}
            <span className="text-muted text-xs">• Code: {room.code}</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-default tracking-tight">
            {room.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={copyCode}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-default bg-surface hover:bg-surface-hover transition-all text-xs font-semibold text-soft focus-ring"
          >
            {copiedCode ? <Check className="h-3.5 w-3.5 text-default" /> : <Copy className="h-3.5 w-3.5" />}
            Copy Code
          </button>
          <button
            onClick={copyLink}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-default bg-surface hover:bg-surface-hover transition-all text-xs font-semibold text-soft focus-ring"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-default" /> : <Copy className="h-3.5 w-3.5" />}
            Copy Link
          </button>
          <button
            onClick={handleLeave}
            className="px-3 py-1.5 rounded-lg border border-border bg-subtle hover:bg-surface-hover text-default transition-all text-xs font-semibold focus-ring"
          >
            Leave
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main interactive area */}
        <div className="lg:col-span-8 space-y-6">
          {/* Waiting State */}
          {room.status === "waiting" && (
            <div className="p-8 rounded-2xl bg-surface border border-default text-center space-y-6 max-w-xl mx-auto shadow-sm">
              <Users2 className="h-14 w-14 text-accent mx-auto animate-pulse" />
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-default">Waiting for Members</h2>
                <p className="text-sm text-soft">
                  Share the room code <span className="font-bold text-accent">{room.code}</span> with your friends. Once everyone is in the lobby, the host can begin preference collection.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-subtle border border-default max-w-sm mx-auto flex items-center justify-between">
                <span className="text-sm font-bold tracking-widest text-default uppercase">{room.code}</span>
                <button
                  onClick={copyCode}
                  className="p-2 rounded-lg bg-surface border border-default hover:bg-surface-hover text-accent transition-colors"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>

              {isHost ? (
                <button
                  onClick={handleStartPrefs}
                  className="w-full max-w-xs bg-accent hover:brightness-110 text-accent-contrast transition-all py-3.5 rounded-xl text-sm font-bold shadow-sm"
                >
                  Start Preference Collection
                </button>
              ) : (
                <p className="text-xs text-muted italic">Waiting for host to start...</p>
              )}
            </div>
          )}

          {/* Preferences Collection State */}
          {room.status === "preferences" && (
            <>
              {hasSubmittedPrefs ? (
                <div className="p-8 rounded-2xl bg-surface border border-default text-center space-y-6 max-w-xl mx-auto shadow-sm">
                  <Check className="h-14 w-14 text-default mx-auto bg-subtle p-3 rounded-full border border-border" />
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-default">Preferences Submitted</h2>
                    <p className="text-sm text-soft">
                      We've collected your tastes. Hang tight while other members finish submitting their preferences.
                    </p>
                  </div>

                  <div className="text-xs text-muted">
                    Ready members: {preferences.filter((p: any) => p.submitted).length} of {members.length} joined.
                  </div>

                  {isHost && (
                    <button
                      onClick={handleStartVoting}
                      className="w-full max-w-xs bg-accent hover:brightness-110 text-accent-contrast transition-all py-3.5 rounded-xl text-sm font-bold shadow-sm"
                    >
                      Calculate & Start Match Voting
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-default shadow-sm">
                  <div className="flex items-center gap-2 mb-6">
                    <Sparkles className="h-5 w-5 text-accent" />
                    <h2 className="text-lg font-bold text-default">What are you in the mood for?</h2>
                  </div>

                  <form onSubmit={handlePreferenceSubmit} className="space-y-6">
                    {/* Media Type */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted">Movie Type</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["movie", "tv", "both"] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setPrefType(type)}
                            className={cn(
                              "py-3 rounded-xl border text-xs font-bold transition-all focus-ring capitalize",
                              prefType === type
                                ? "bg-accent/10 border-accent text-accent"
                                : "bg-subtle border-default text-soft hover:bg-surface-hover"
                            )}
                          >
                            {type === "both" ? "Either" : type === "tv" ? "Series" : "Movie"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Runtime */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted">Max Length</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["90", "120", "any"] as const).map((time) => (
                          <button
                            key={time}
                            type="button"
                            onClick={() => setPrefRuntime(time)}
                            className={cn(
                              "py-3 rounded-xl border text-xs font-bold transition-all focus-ring",
                              prefRuntime === time
                                ? "bg-accent/10 border-accent text-accent"
                                : "bg-subtle border-default text-soft hover:bg-surface-hover"
                            )}
                          >
                            {time === "90" ? "Under 90m" : time === "120" ? "Under 2 Hours" : "Any length"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Language */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted">Language</label>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { code: "any", name: "Any" },
                          { code: "en", name: "English" },
                          { code: "hi", name: "Hindi" },
                          { code: "ko", name: "Korean" },
                        ].map((lang) => (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => setPrefLanguage(lang.code)}
                            className={cn(
                              "py-3 rounded-xl border text-xs font-bold transition-all focus-ring",
                              prefLanguage === lang.code
                                ? "bg-accent/10 border-accent text-accent"
                                : "bg-subtle border-default text-soft hover:bg-surface-hover"
                            )}
                          >
                            {lang.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Moods */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted">Select Moods</label>
                      <div className="flex flex-wrap gap-2">
                        {MOOD_OPTIONS.map((mood) => {
                          const selected = prefMoods.includes(mood);
                          return (
                            <button
                              key={mood}
                              type="button"
                              onClick={() => toggleMood(mood)}
                              className={cn(
                                "px-3.5 py-2 rounded-full border text-xs font-semibold transition-all focus-ring",
                                selected
                                  ? "bg-accent text-accent-contrast border-accent"
                                  : "bg-subtle border-default text-soft hover:bg-surface-hover"
                              )}
                            >
                              {mood}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Genres */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted">Favorite Genres</label>
                      <div className="flex flex-wrap gap-2">
                        {GENRE_OPTIONS.map((genre) => {
                          const selected = prefGenres.includes(genre.id);
                          return (
                            <button
                              key={genre.id}
                              type="button"
                              onClick={() => toggleGenre(genre.id)}
                              className={cn(
                                "px-3.5 py-2 rounded-full border text-xs font-semibold transition-all focus-ring",
                                selected
                                  ? "bg-accent text-accent-contrast border-accent"
                                  : "bg-subtle border-default text-soft hover:bg-surface-hover"
                              )}
                            >
                              {genre.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingPrefs}
                      className="w-full bg-accent hover:brightness-110 text-accent-contrast disabled:opacity-50 transition-all py-3.5 rounded-xl text-sm font-bold shadow-sm"
                    >
                      {submittingPrefs ? "Saving Tastes..." : "Submit Preferences"}
                    </button>
                  </form>
                </div>
              )}
            </>
          )}

          {/* Voting State */}
          {room.status === "voting" && (
            <div className="space-y-6">
              {/* Header inside Voting */}
              <div className="flex items-center justify-between bg-surface border border-default p-4 rounded-xl shadow-sm">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-default">Swipe Picker Active</h3>
                  <p className="text-xs text-muted">Swipe movie cards to quickly build consensus scores.</p>
                </div>
                <button
                  onClick={() => {
                    setSwiperIndex(0);
                    setShowSwiper(true);
                  }}
                  className="px-4 py-2 bg-accent hover:brightness-110 text-accent-contrast rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Sparkles className="h-4 w-4" />
                  Swipe Cards Mode
                </button>
              </div>

              {/* Recommendations list */}
              {recommendations.length === 0 ? (
                <div className="p-12 bg-surface border border-default text-center rounded-2xl">
                  <div className="animate-pulse space-y-4">
                    <div className="h-6 w-48 bg-subtle rounded mx-auto" />
                    <div className="h-10 w-full max-w-md bg-subtle rounded-xl mx-auto" />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-muted px-1">
                    Group Compatibility Picks
                  </h2>

                  <div className="space-y-4">
                    {recommendations.map((item) => {
                      const itemVotes = votes.filter((v: any) => v.media_id === item.id);
                      const myVote = itemVotes.find((v: any) => v.user_id === currentUserId)?.vote;

                      const watchCount = itemVotes.filter((v: any) => v.vote === "watch").length;
                      const maybeCount = itemVotes.filter((v: any) => v.vote === "maybe").length;
                      const skipCount = itemVotes.filter((v: any) => v.vote === "skip").length;

                      return (
                        <div
                          key={item.id}
                          className="bg-surface border border-default hover:border-strong transition-all duration-300 rounded-2xl p-5 flex flex-col md:flex-row gap-5 shadow-sm relative overflow-hidden"
                        >
                          {/* Match Score Badge */}
                          <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/15 text-accent text-xs font-bold">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>{item.matchScore}% Match</span>
                          </div>

                          {/* Movie Poster */}
                          <Link
                            href={item.mediaType === "tv" ? `/series/${item.id}` : `/movies/${item.id}`}
                            className="relative w-full md:w-32 aspect-[2/3] rounded-xl overflow-hidden shadow-sm flex-shrink-0"
                          >
                            {item.posterPath ? (
                              <Image
                                src={`https://image.tmdb.org/t/p/w185${item.posterPath}`}
                                alt={item.title}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-subtle flex items-center justify-center text-faint text-xs">
                                No Poster
                              </div>
                            )}
                          </Link>

                          {/* Details */}
                          <div className="flex-1 space-y-3 min-w-0">
                            <div className="space-y-1">
                              <h3 className="text-base font-bold text-default truncate pr-28">
                                {item.title}
                              </h3>
                              <p className="text-xs text-muted">
                                {item.year ? `${item.year} · ` : ""}{item.mediaType === "tv" ? "TV Series" : "Movie"}
                              </p>
                            </div>

                            {/* Why recommended */}
                            <ul className="text-xs space-y-1 text-soft font-medium">
                              {item.reasons.map((reason, i) => (
                                <li key={i} className="flex items-center gap-1.5">
                                  <span className="h-1.5 w-1.5 rounded-full bg-accent flex-shrink-0" />
                                  <span className="truncate">{reason}</span>
                                </li>
                              ))}
                            </ul>

                            {/* Voting Bar */}
                            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleListVote(item.id, "watch")}
                                  className={cn(
                                    "px-3 py-1.5 rounded-lg border text-xs font-bold transition-all focus-ring",
                                    myVote === "watch"
                                      ? "bg-subtle border-border text-default"
                                      : "bg-subtle border-default text-soft hover:bg-surface-hover"
                                  )}
                                >
                                  Watch ({watchCount})
                                </button>
                                <button
                                  onClick={() => handleListVote(item.id, "maybe")}
                                  className={cn(
                                    "px-3 py-1.5 rounded-lg border text-xs font-bold transition-all focus-ring",
                                    myVote === "maybe"
                                      ? "bg-amber-500/10 border-amber-500 text-amber-500"
                                      : "bg-subtle border-default text-soft hover:bg-surface-hover"
                                  )}
                                >
                                  Maybe ({maybeCount})
                                </button>
                                <button
                                  onClick={() => handleListVote(item.id, "skip")}
                                  className={cn(
                                    "px-3 py-1.5 rounded-lg border text-xs font-bold transition-all focus-ring",
                                    myVote === "skip"
                                      ? "bg-subtle border-border text-default"
                                      : "bg-subtle border-default text-soft hover:bg-surface-hover"
                                  )}
                                >
                                  Skip ({skipCount})
                                </button>
                              </div>

                              {isHost && (
                                <button
                                  onClick={() => handleSelectWinner(item)}
                                  className="sm:ml-auto px-3.5 py-1.5 rounded-lg bg-accent text-accent-contrast hover:brightness-110 transition-all text-xs font-bold flex items-center gap-1 shadow-sm"
                                >
                                  <Crown className="h-3.5 w-3.5" />
                                  Pick as Winner
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Finished State — Winner spotlight */}
          {room.status === "finished" && (
            <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-default shadow-sm text-center space-y-6 relative overflow-hidden max-w-2xl mx-auto">
              {/* Confetti floating elements simulation */}
              <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-accent/20 via-transparent to-transparent" />

              <div className="flex items-center justify-center gap-2 text-accent text-xs font-bold uppercase tracking-widest">
                <Trophy className="h-4 w-4 text-amber-400" />
                <span>Tonight's Selection</span>
              </div>

              <h2 className="font-display text-3xl font-extrabold text-default tracking-tight">
                {room.winner_title}
              </h2>

              <div className="relative w-48 sm:w-60 aspect-[2/3] rounded-2xl overflow-hidden mx-auto shadow-sm ring-1 ring-white/10">
                {room.winner_poster_path ? (
                  <Image
                    src={`https://image.tmdb.org/t/p/w342${room.winner_poster_path}`}
                    alt={room.winner_title || ""}
                    fill
                    priority
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-subtle flex items-center justify-center text-faint">
                    No Poster
                  </div>
                )}
              </div>

              {/* Watch Providers (US flatrate platforms) */}
              {winnerProviders.length > 0 && (
                <div className="space-y-3 max-w-sm mx-auto">
                  <p className="text-xs font-semibold text-soft">Stream it tonight on:</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {winnerProviders.map((p) => (
                      <div
                        key={p.provider_name}
                        title={p.provider_name}
                        className="relative w-8 h-8 rounded-lg overflow-hidden border border-default shadow-sm"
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

              {/* YouTube trailer if available */}
              {winnerTrailer && (
                <div className="space-y-2 max-w-sm mx-auto">
                  <a
                    href={`https://www.youtube.com/watch?v=${winnerTrailer}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-contrast hover:brightness-90 text-white text-xs font-bold shadow-sm transition-all"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Watch Trailer on YouTube
                  </a>
                </div>
              )}

              <div className="pt-4 flex justify-center gap-3">
                {isHost && (
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 border border-default hover:bg-surface-hover rounded-xl text-xs font-semibold text-soft transition-all"
                  >
                    Reset Room Session
                  </button>
                )}
                <Link
                  href="/rooms"
                  className="px-4 py-2 bg-subtle hover:bg-surface-hover rounded-xl text-xs font-semibold text-soft transition-all border border-default"
                >
                  Back to Portal
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Members Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Users2 className="h-4 w-4 text-muted" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
              Lobby Members ({members.length}/10)
            </h2>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-default space-y-3 shadow-sm">
            {members.map((member: any) => {
              const profile = member.profiles;
              const hasSubmitted = preferences.find((p: any) => p.user_id === member.user_id)?.submitted;
              const isMemberHost = room.created_by === member.user_id;

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-subtle border border-default transition-all hover:bg-surface-hover"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent text-xs font-bold flex-shrink-0">
                      {profile?.email?.charAt(0).toUpperCase() || <User className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-default truncate block max-w-[150px]">
                        {profile?.email?.split("@")[0] || "Guest User"}
                      </span>
                      {isMemberHost && (
                        <span className="text-[9px] font-bold text-accent uppercase flex items-center gap-0.5">
                          <Shield className="h-2 w-2" /> Host
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Submission statuses */}
                  {room.status === "preferences" && (
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        hasSubmitted ? "bg-accent text-accent-contrast animate-pulse" : "bg-muted"
                      )}
                      title={hasSubmitted ? "Ready" : "Filling preferences..."}
                    />
                  )}

                  {room.status === "voting" && (
                    <span className="text-[10px] font-semibold text-muted">
                      {votes.filter((v: any) => v.user_id === member.user_id).length} votes cast
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Swiper modal overlay */}
      {showSwiper && recommendations.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm bg-surface border border-default rounded-3xl p-6 shadow-sm space-y-6 flex flex-col items-center">
            {/* Close button */}
            <button
              onClick={() => setShowSwiper(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-subtle hover:bg-surface-hover text-muted hover:text-default transition-colors focus-ring"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-default">Swipe Movie Night Deck</h3>
              <p className="text-xs text-muted">Swipe right to like, left to dislike, skip to ignore</p>
            </div>

            {swiperIndex < recommendations.length ? (
              (() => {
                const item = recommendations[swiperIndex];
                return (
                  <div className="w-full flex flex-col items-center space-y-6">
                    {/* Card container */}
                    <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden shadow-sm border border-default">
                      {item.posterPath ? (
                        <Image
                          src={`https://image.tmdb.org/t/p/w342${item.posterPath}`}
                          alt={item.title}
                          fill
                          priority
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-subtle flex items-center justify-center text-faint">
                          No Image
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/60 to-transparent p-4 text-white">
                        <h4 className="text-base font-bold truncate">{item.title}</h4>
                        <p className="text-xs opacity-75">{item.year ? `${item.year} · ` : ""}{item.mediaType === "tv" ? "TV Series" : "Movie"}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-center items-center gap-6 w-full">
                      <button
                        onClick={() => handleSwipeVote(item, "dislike")}
                        className="h-14 w-14 rounded-full border border-border bg-subtle hover:bg-surface-hover text-default transition-all flex items-center justify-center focus-ring shadow-sm"
                      >
                        <X className="h-6 w-6" />
                      </button>
                      <button
                        onClick={() => handleSwipeVote(item, "skip")}
                        className="px-4 py-2 border border-default bg-subtle hover:bg-surface-hover text-soft transition-all rounded-xl text-xs font-semibold focus-ring"
                      >
                        Skip Card
                      </button>
                      <button
                        onClick={() => handleSwipeVote(item, "like")}
                        className="h-14 w-14 rounded-full border border-border bg-subtle hover:bg-surface-hover text-default transition-all flex items-center justify-center focus-ring shadow-sm"
                      >
                        <Heart className="h-6 w-6 fill-current" />
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="w-full py-12 text-center space-y-4">
                <Sparkles className="h-12 w-12 text-accent mx-auto animate-pulse" />
                <div>
                  <p className="text-sm font-bold text-default">End of Card Deck!</p>
                  <p className="text-xs text-muted">You've swiped all matching suggestions.</p>
                </div>
                <button
                  onClick={() => setShowSwiper(false)}
                  className="px-4 py-2 bg-accent text-accent-contrast rounded-xl text-xs font-bold"
                >
                  Close & View Matches
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
