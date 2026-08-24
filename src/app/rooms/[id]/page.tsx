import { Suspense } from "react";
import { connection } from "next/server";
import { getProfile } from "@/lib/actions";
import { getRoomDetails } from "@/lib/rooms-actions";
import { notFound, redirect } from "next/navigation";
import { RoomWorkspaceClient } from "./room-client";

export const unstable_instant = {
  prefetch: "runtime",
  samples: [
    { params: { id: "00000000-0000-0000-0000-000000000000" } }
  ]
};

export default async function RoomWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<RoomWorkspaceSkeleton />}>
      <RoomLoader id={id} />
    </Suspense>
  );
}

async function RoomLoader({ id }: { id: string }) {
  await connection();
  const profile = await getProfile();
  if (!profile) {
    redirect(`/sign-in?redirect_url=/rooms/${id}`);
  }

  const initialDetails = await getRoomDetails(id);
  if (!initialDetails) {
    notFound();
  }

  const isMember = initialDetails.members.some((m) => m.user_id === profile.id);
  if (!isMember) {
    redirect("/rooms");
  }

  return (
    <RoomWorkspaceClient
      roomId={id}
      currentUserId={profile.id}
      initialDetails={initialDetails}
    />
  );
}

function RoomWorkspaceSkeleton() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-border">
        <div className="space-y-2">
          <div className="skeleton h-3 w-40" />
          <div className="skeleton h-8 w-60" />
        </div>
        <div className="skeleton h-10 w-32 border border-border rounded-xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 skeleton h-96 border border-border rounded-xl" />
        <div className="lg:col-span-4 skeleton h-96 border border-border rounded-xl" />
      </div>
    </div>
  );
}

