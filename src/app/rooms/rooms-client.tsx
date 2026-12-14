"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRoom, joinRoom } from "@/lib/rooms-actions";
import {
  faArrowRight,
  faClockRotateLeft,
  faPlus,
  faShieldHalved,
  faUsers,
  faWandMagicSparkles,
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
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { countLabel } from "@/lib/ui-state";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";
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

export function RoomsPortalClient({
  pastRooms,
  initialCode = "",
}: {
  pastRooms: PastRoom[];
  initialCode?: string;
}) {
  const router = useRouter();

  const [roomName, setRoomName] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);
  const [errorCreate, setErrorCreate] = useState("");

  const [joinCode, setJoinCode] = useState(initialCode);
  const [errorJoin, setErrorJoin] = useState("");

  const handleCreate = async () => {
    if (!roomName.trim()) return;
    setErrorCreate("");
    const room = await createRoom(roomName, isPrivate);
    router.push(`/rooms/${room.id}`);
  };

  const handleJoin = async () => {
    if (!/^[A-Z0-9]{6}$/.test(joinCode)) return;
    setErrorJoin("");
    const room = await joinRoom(joinCode);
    router.push(`/rooms/${room.id}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start fade-in-up">
      {/* Forms column */}
      <div className="lg:col-span-7 space-y-6">
        {/* Create Room Card */}
        <GlassCard
          material="clear"
          className="p-4 sm:p-8 rounded-3xl space-y-5 relative overflow-hidden"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent/15 flex items-center justify-center text-accent">
              <FaIcon icon={faPlus} className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-default">Create a Room</h2>
              <p className="text-xs text-muted">
                Start a group session as the host
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.currentTarget.querySelector<HTMLButtonElement>("button[data-room-action]")?.click();
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label
                htmlFor="room-name"
                className="text-xs font-semibold text-soft block"
              >
                Room Name
              </label>
              <GlassInput
                id="room-name"
                size="lg"
                value={roomName}
                onValueChange={setRoomName}
                placeholder="e.g. Saturday Movie Night"
                className="w-full"
                required
              />
            </div>

            <GlassButtonGroup
              size="md"
              material="clear"
              aria-label="Room visibility"
              className="w-full"
            >
              <GlassButtonGroupItem
                aria-pressed={isPrivate}
                onClick={() => setIsPrivate(true)}
                className={cn(
                  "min-h-11 min-w-0 flex-1 gap-1.5 max-sm:px-2",
                  isPrivate && "text-accent font-bold"
                )}
              >
                <FaIcon icon={faShieldHalved} className="h-3.5 w-3.5" />
                <span>Private<span className="hidden sm:inline"> Room</span></span>
              </GlassButtonGroupItem>
              <GlassButtonGroupItem
                aria-pressed={!isPrivate}
                onClick={() => setIsPrivate(false)}
                className={cn(
                  "min-h-11 min-w-0 flex-1 gap-1.5 max-sm:px-2",
                  !isPrivate && "text-accent font-bold"
                )}
              >
                <FaIcon icon={faUsers} className="h-3.5 w-3.5" />
                <span>Public<span className="hidden sm:inline"> Room</span></span>
              </GlassButtonGroupItem>
            </GlassButtonGroup>

            {errorCreate && (
              <p className="text-xs text-error font-semibold">
                {errorCreate}
              </p>
            )}

            <div className="flex justify-end pt-1">
              <GlassActionButton
                data-room-action=""
                type="button"
                size="lg"
                material="tinted"
                className="bg-accent text-accent-contrast"
                pendingLabel="Creating Room"
                successLabel="Opening Room"
                disabled={!roomName.trim()}
                onAction={handleCreate}
                onActionError={() => setErrorCreate("Couldn’t create the room. Please try again.")}
              >
                Create Room
              </GlassActionButton>
            </div>
          </form>
        </GlassCard>

        {/* Join Room Card */}
        <GlassCard
          material="clear"
          className="p-4 sm:p-8 rounded-3xl space-y-5 relative overflow-hidden"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent/15 flex items-center justify-center text-accent">
              <FaIcon icon={faUsers} className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-default">Join with Code</h2>
              <p className="text-xs text-muted">
                Enter a 6-character room invite code
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.currentTarget.querySelector<HTMLButtonElement>("button[data-room-action]")?.click();
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label
                htmlFor="join-code"
                className="text-xs font-semibold text-soft block"
              >
                Room Code
              </label>
              <GlassInput
                id="join-code"
                size="lg"
                value={joinCode}
                onValueChange={(v) => setJoinCode(v.trim().toUpperCase())}
                placeholder="e.g. ABC123"
                maxLength={6}
                className="w-full"
                inputClassName="tracking-widest text-center uppercase font-bold"
                required
              />
            </div>

            {errorJoin && (
              <p className="text-xs text-error font-semibold">{errorJoin}</p>
            )}

            <div className="flex justify-end pt-1">
              <GlassActionButton
                data-room-action=""
                type="button"
                size="lg"
                material="tinted"
                className="bg-accent text-accent-contrast"
                pendingLabel="Joining"
                successLabel="Joined"
                disabled={!/^[A-Z0-9]{6}$/.test(joinCode)}
                onAction={handleJoin}
                onActionError={() => setErrorJoin("Couldn’t join. Check the code and try again.")}
              >
                Join Room
              </GlassActionButton>
            </div>
          </form>
        </GlassCard>
      </div>

      {/* History Sidebar column */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center gap-2 px-1">
          <FaIcon icon={faClockRotateLeft} className="h-3.5 w-3.5 text-muted" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            Room History ({pastRooms.length})
          </h2>
        </div>

        {pastRooms.length === 0 ? (
          <GlassCard
            material="clear"
            className="p-8 rounded-3xl text-center space-y-3"
          >
            <FaIcon icon={faWandMagicSparkles} className="h-7 w-7 text-faint mx-auto" />
            <div>
              <p className="text-sm font-semibold text-soft">
                No movie nights yet
              </p>
              <p className="text-xs text-muted">
                Rooms you create or join will appear here.
              </p>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto overscroll-contain scrollbar-none pr-1">
            {pastRooms.map((room) => {
              const date = new Date(room.created_at).toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }
              );

              const isWinner =
                room.status === "finished" && room.winner_media_id;

              return (
                <GlassCard
                  key={room.id}
                  material="clear"
                  className="p-3 sm:p-4 rounded-2xl flex items-center gap-2 sm:gap-4"
                >
                  {isWinner && room.winner_poster_path ? (
                    <Link
                      href={
                        room.winner_media_type === "tv"
                          ? `/series/${room.winner_media_id}`
                          : `/movies/${room.winner_media_id}`
                      }
                      className="relative w-12 h-18 rounded-lg overflow-hidden flex-shrink-0 shadow-sm focus-ring"
                      aria-label={`Open ${room.winner_title || room.name}`}
                    >
                      <Image
                        src={`https://image.tmdb.org/t/p/w92${room.winner_poster_path}`}
                        alt={room.winner_title || ""}
                        fill
                        className="object-cover"
                      />
                    </Link>
                  ) : (
                    <GlassPill material="clear" tint={0.65} className="w-12 h-18 rounded-lg shrink-0 text-faint">
                      <FaIcon icon={faWandMagicSparkles} className="h-4 w-4" />
                    </GlassPill>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-default truncate">
                      {room.name}
                    </h3>
                    <p className="text-xs text-muted flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 [&>span]:whitespace-nowrap">
                      <span>{date}</span>
                      <span>Code: {room.code}</span>
                      <span>{countLabel(room.room_members?.length ?? 0, "member")}</span>
                    </p>

                    {room.status === "finished" && room.winner_title ? (
                      <p className="text-xs font-semibold text-accent mt-1.5 truncate">
                        Winner: {room.winner_title}
                      </p>
                    ) : (
                      <div className="mt-1.5 w-fit">
                        <GlassPill material="tinted" className="bg-neutral-700 text-white text-[10px] px-2.5 py-0.5 capitalize font-semibold">
                          {room.status}
                        </GlassPill>
                      </div>
                    )}
                  </div>

                  <GlassButton
                    asChild
                    size="sm"
                    material="clear"
                    className="h-11 w-11 px-0 rounded-full shrink-0"
                    aria-label={`Open ${room.name}`}
                  >
                    <Link href={`/rooms/${room.id}`}>
                      <FaIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                    </Link>
                  </GlassButton>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
