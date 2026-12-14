import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getProfile, getSwipeHistory } from "@/lib/actions";
import { ProfileClient } from "./profile-client";
import Link from "next/link";
import { Settings } from "lucide-react";
import { Suspense } from "react";
import { connection } from "next/server";
import { GlassButton } from "@/components/liquid-glass";
import ProfileLoading from "./loading";

type ProfileTab = "taste" | "pref" | "history";

export default function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfileLoader({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await connection();
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const [params, user, profile, history] = await Promise.all([
    searchParams,
    currentUser(),
    getProfile(),
    getSwipeHistory(),
  ]);

  const initialTab: ProfileTab =
    params.tab === "pref" || params.tab === "history" ? params.tab : "taste";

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
          <GlassButton
            asChild
            size="sm"
            material="clear"
            icon={<Settings className="h-4 w-4" />}
            iconPosition="start"
          >
            <Link href="/settings">Settings</Link>
          </GlassButton>
        </div>
      </div>

      <ProfileClient
        profile={profile}
        initialHistory={history}
        initialTab={initialTab}
      />
    </div>
  );
}
