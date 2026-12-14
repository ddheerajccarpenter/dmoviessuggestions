import { redirect } from "next/navigation";
import {
  getProfile,
  getServerAuthUser,
  getSwipeHistory,
} from "@/lib/actions";
import { ProfileClient } from "./profile-client";
import Link from "next/link";
import { faGear, faUser } from "@fortawesome/free-solid-svg-icons";
import { Suspense } from "react";
import { connection } from "next/server";
import { GlassButton } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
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
  const profile = await getProfile();
  if (!profile) {
    redirect("/sign-in");
  }

  const [params, user, history] = await Promise.all([
    searchParams,
    getServerAuthUser(),
    getSwipeHistory(),
  ]);

  const initialTab: ProfileTab =
    params.tab === "pref" || params.tab === "history" ? params.tab : "taste";

  const meta = (user?.user_metadata || {}) as Record<string, unknown>;
  const fullName =
    typeof meta.full_name === "string"
      ? meta.full_name
      : typeof meta.name === "string"
        ? meta.name
        : null;
  const avatarUrl =
    typeof meta.avatar_url === "string"
      ? meta.avatar_url
      : typeof meta.picture === "string"
        ? meta.picture
        : null;

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      {/* Profile header */}
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-default">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={fullName || "User Avatar"}
            referrerPolicy="no-referrer"
            className="w-18 h-18 rounded-full border border-default shadow-soft object-cover"
          />
        ) : (
          <div className="grid w-18 h-18 place-items-center rounded-full border border-default bg-subtle text-muted">
            <FaIcon icon={faUser} className="h-6 w-6" />
          </div>
        )}
        <div className="text-center sm:text-left space-y-1 flex-1">
          <h1 className="text-2xl font-bold text-default">
            {fullName || "Your Profile"}
          </h1>
          <p className="text-sm text-muted">
            {user?.email || profile.email || "Member"}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <GlassButton
            asChild
            size="sm"
            material="clear"
            icon={<FaIcon icon={faGear} className="h-3.5 w-3.5" />}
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
