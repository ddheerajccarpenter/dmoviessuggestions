"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRoom, joinRoom } from "@/lib/rooms-actions";
import { Users2, ArrowRight, Sparkles, ShieldAlert, History, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PastRoom {
  id: string;
  name: string;
  code: string;
  status: string;
  winner_title?: string | null;
  winner_poster_path?: string | null;
  winner_media_id?: number | null;
  winner_media_type?: string | null;
  created_at: string;
  room_members?: { user_id: string }[];
}

export function RoomsPortalClient({ pastRooms }: { pastRooms: PastRoom[] }) {
  const router = useRouter();

  const [roomName, setRoomName] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [errorCreate, setErrorCreate] = useState("");

  const [joinCode, setJoinCode] = useState("");
  const [loadingJoin, setLoadingJoin] = useState(false);
  const [errorJoin, setErrorJoin] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;

    setLoadingCreate(true);
    setErrorCreate("");

    try {
      const room = await createRoom(roomName, isPrivate);
      router.push(`/rooms/${room.id}`);
    } catch (err: any) {
      setErrorCreate(err.message || "Failed to create room.");
      setLoadingCreate(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    setLoadingJoin(true);
    setErrorJoin("");

    try {
      const room = await joinRoom(joinCode);
      router.push(`/rooms/${room.id}`);
    } catch (err: any) {
      setErrorJoin(err.message || "Failed to join room.");
      setLoadingJoin(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start fade-in-up">
      {/* Forms column */}
      <div className="lg:col-span-7 space-y-6">
        {/* Create Room Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-default shadow-sm hover:border-strong transition-all duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-bl-full pointer-events-none group-hover:bg-accent/8 transition-colors duration-300" />
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-default">Create a Room</h2>
              <p className="text-xs text-muted">Start a group session as the host</p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="room-name" className="text-xs font-semibold text-soft">
                Room Name
              </label>
              <input
                id="room-name"
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g. Saturday Movie Night 🎬"
                className="w-full bg-subtle text-default border border-default rounded-xl px-4 py-3 text-sm focus-ring"
                required
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={cn(
                  "flex-1 py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all focus-ring",
                  isPrivate
                    ? "bg-accent/10 border-accent text-accent"
                    : "bg-surface border-default text-soft hover:bg-surface-hover"
                )}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Private Room (Default)
              </button>
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={cn(
                  "flex-1 py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all focus-ring",
                  !isPrivate
                    ? "bg-accent/10 border-accent text-accent"
                    : "bg-surface border-default text-soft hover:bg-surface-hover"
                )}
              >
                <Users2 className="h-3.5 w-3.5" />
                Public Room
              </button>
            </div>

            {errorCreate && <p className="text-xs text-default font-semibold">{errorCreate}</p>}

            <button
              type="submit"
              disabled={loadingCreate}
              className="w-full bg-accent hover:brightness-110 text-accent-contrast disabled:opacity-50 transition-all py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              {loadingCreate ? "Creating Room..." : "Create Room"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Join Room Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-default shadow-sm hover:border-strong transition-all duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-bl-full pointer-events-none group-hover:bg-accent/8 transition-colors duration-300" />
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
              <Users2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-default">Join with Code</h2>
              <p className="text-xs text-muted">Enter a 6-character room invite code</p>
            </div>
          </div>

          <form onSubmit={handleJoin} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="join-code" className="text-xs font-semibold text-soft">
                Room Code
              </label>
              <input
                id="join-code"
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="e.g. ABC123"
                className="w-full bg-subtle text-default border border-default rounded-xl px-4 py-3 text-sm focus-ring tracking-widest text-center uppercase font-bold"
                maxLength={6}
                required
              />
            </div>

            {errorJoin && <p className="text-xs text-default font-semibold">{errorJoin}</p>}

            <button
              type="submit"
              disabled={loadingJoin}
              className="w-full bg-accent hover:brightness-110 text-accent-contrast disabled:opacity-50 transition-all py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              {loadingJoin ? "Joining..." : "Join Room"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* History Sidebar column */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center gap-2 px-1">
          <History className="h-4 w-4 text-muted" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            Room History ({pastRooms.length})
          </h2>
        </div>

        {pastRooms.length === 0 ? (
          <div className="p-8 rounded-2xl bg-surface border border-default text-center space-y-3">
            <Sparkles className="h-8 w-8 text-faint mx-auto animate-pulse" />
            <div>
              <p className="text-sm font-semibold text-soft">No movie nights yet</p>
              <p className="text-xs text-muted">Rooms you create or join will appear here.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto scrollbar-none pr-1">
            {pastRooms.map((room) => {
              const date = new Date(room.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              const isWinner = room.status === "finished" && room.winner_media_id;

              return (
                <div
                  key={room.id}
                  className="p-4 rounded-xl bg-surface border border-default flex items-center gap-4 hover:border-strong transition-all duration-300"
                >
                  {isWinner && room.winner_poster_path ? (
                    <Link
                      href={room.winner_media_type === "tv" ? `/series/${room.winner_media_id}` : `/movies/${room.winner_media_id}`}
                      className="relative w-12 h-18 rounded-lg overflow-hidden flex-shrink-0 shadow-sm"
                    >
                      <Image
                        src={`https://image.tmdb.org/t/p/w92${room.winner_poster_path}`}
                        alt={room.winner_title || ""}
                        fill
                        className="object-cover"
                      />
                    </Link>
                  ) : (
                    <div className="w-12 h-18 rounded-lg bg-subtle border border-default flex-shrink-0 flex items-center justify-center text-faint">
                      <Sparkles className="h-4 w-4" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-default truncate">{room.name}</h3>
                    <p className="text-[10px] text-muted flex items-center gap-1.5 mt-0.5">
                      <span>{date}</span>
                      <span>•</span>
                      <span>Code: {room.code}</span>
                      <span>•</span>
                      <span>{room.room_members?.length || 1} members</span>
                    </p>

                    {room.status === "finished" && room.winner_title ? (
                      <p className="text-xs font-semibold text-accent mt-1.5 truncate">
                        🎬 Winner: {room.winner_title}
                      </p>
                    ) : (
                      <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-subtle border border-default text-[10px] font-semibold text-muted capitalize">
                        {room.status}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/rooms/${room.id}`}
                    className="h-8 w-8 rounded-full bg-subtle hover:bg-accent hover:text-accent-contrast transition-all flex items-center justify-center text-soft"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
