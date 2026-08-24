import { Suspense } from "react";
import { connection } from "next/server";
import { getProfile } from "@/lib/actions";
import { redirect } from "next/navigation";
import { RoomsPortalClient } from "./rooms-client";
import { getPastRooms } from "@/lib/rooms-actions";
import { Users2 } from "lucide-react";

export const unstable_instant = {
  prefetch: "static",
};

export default function RoomsPortalPage() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8">
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-accent text-xs font-semibold">
          <Users2 className="h-3.5 w-3.5" />
          <span>Group Decision Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-default tracking-tight">
          Friend Rooms
        </h1>
        <p className="text-muted text-sm max-w-xl">
          End the 30-minute scroll. Create a room, invite friends, share preferences, and let DRecom calculate the perfect movie consensus.
        </p>
      </div>

      <Suspense fallback={<RoomsPortalSkeleton />}>
        <RoomsPortalLoader />
      </Suspense>
    </div>
  );
}

async function RoomsPortalLoader() {
  await connection();
  const profile = await getProfile();
  if (!profile) {
    redirect("/sign-in?redirect_url=/rooms");
  }

  const pastRooms = await getPastRooms();

  return <RoomsPortalClient pastRooms={pastRooms} />;
}

function RoomsPortalSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
      <div className="space-y-6">
        <div className="h-60 bg-surface rounded-2xl border border-default" />
        <div className="h-48 bg-surface rounded-2xl border border-default" />
      </div>
      <div className="h-[450px] bg-surface rounded-2xl border border-default" />
    </div>
  );
}
