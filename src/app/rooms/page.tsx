import { Suspense } from "react";
import { connection } from "next/server";
import { getProfile } from "@/lib/actions";
import { redirect } from "next/navigation";
import { RoomsPortalClient } from "./rooms-client";
import { getPastRooms } from "@/lib/rooms-actions";
import { faUsers } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";

export default function RoomsPortalPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-accent text-xs font-semibold">
          <FaIcon icon={faUsers} className="h-3.5 w-3.5" />
          <span>Group Decision Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-default tracking-tight">
          Friend Rooms
        </h1>
        <p className="text-muted text-sm max-w-xl">
          End the 30-minute scroll. Create a room, invite friends, share
          preferences, and let DMovies calculate the perfect movie consensus.
        </p>
      </div>

      <Suspense fallback={<RoomsPortalSkeleton />}>
        <RoomsPortalLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function RoomsPortalLoader({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  await connection();
  const [params, profile] = await Promise.all([searchParams, getProfile()]);
  const inviteCode = params.code?.trim().toUpperCase().slice(0, 6) || "";

  if (!profile) {
    const target = inviteCode
      ? `/rooms?code=${encodeURIComponent(inviteCode)}`
      : "/rooms";
    redirect(`/sign-in?redirectTo=${encodeURIComponent(target)}`);
  }

  const pastRooms = await getPastRooms();

  return <RoomsPortalClient pastRooms={pastRooms} initialCode={inviteCode} />;
}

function RoomsPortalSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
      <div className="space-y-6">
        <div className="h-60 bg-surface rounded-3xl border border-default" />
        <div className="h-48 bg-surface rounded-3xl border border-default" />
      </div>
      <div className="h-[450px] bg-surface rounded-3xl border border-default" />
    </div>
  );
}
