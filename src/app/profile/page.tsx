import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getProfile, getSwipeHistory } from "@/lib/actions";
import { ProfileClient } from "./profile-client";
import Link from "next/link";
import { Settings, LogOut } from "lucide-react";

import { Suspense } from "react";
import { connection } from "next/server";

import ProfileLoading from "./loading";

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileLoader />
    </Suspense>
  );
}

async function ProfileLoader() {
  await connection();
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const user = await currentUser();
  const profile = await getProfile();
  const history = await getSwipeHistory();

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8">
      {/* Profile header */}
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-default">
        {user?.imageUrl && (
          <img
            src={user.imageUrl}
            alt={user.fullName || "User Avatar"}
            className="w-18 h-18 rounded-full border border-default shadow-soft object-cover"
          />
        )}
        <div className="text-center sm:text-left space-y-1 flex-1">
          <h1 className="text-2xl font-bold text-default">
            {user?.fullName || "Your Profile"}
          </h1>
          <p className="text-sm text-muted">
            {user?.emailAddresses[0]?.emailAddress || "Member"}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/settings"
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted hover:text-default hover:bg-surface-hover transition-colors border border-default"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </div>
      </div>

      <ProfileClient profile={profile} initialHistory={history} />
    </div>
  );
}
