import type { Metadata } from "next";
import { getProfile, getWatchlists } from "@/lib/actions";
import { redirect } from "next/navigation";
import { WatchlistManager } from "./watchlist-manager";

import { Suspense } from "react";
import { connection } from "next/server";
import { GlassButton, GlassCard } from "@/components/liquid-glass";

import WatchlistLoading from "./loading";

type Props = { searchParams: Promise<{ list?: string }> };

export const metadata: Metadata = {
  title: "Saved Watchlists",
};

export default function WatchlistPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<WatchlistLoading />}>
      <WatchlistLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function WatchlistLoader({ searchParams }: Props) {
  await connection();
  const profile = await getProfile();
  if (!profile) {
    const { list } = await searchParams;
    const target = list ? "/watchlist?list=" + encodeURIComponent(list) : "/watchlist";
    redirect("/sign-in?redirectTo=" + encodeURIComponent(target));
  }

  const [{ list }, initialWatchlists] = await Promise.all([searchParams, getWatchlists()]);
  if (!initialWatchlists) return (
    <div className="mx-auto max-w-md px-4 py-12">
      <GlassCard
        role="alert"
        material="clear"
        className="flex flex-col items-center gap-4 rounded-3xl p-8 text-center"
      >
        <p className="text-sm font-medium text-default">
          Couldn’t load your lists.
        </p>
        <GlassButton asChild size="sm" material="tinted" className="bg-accent text-accent-contrast">
          <a href="/watchlist">Try again</a>
        </GlassButton>
      </GlassCard>
    </div>
  );
  return <WatchlistManager key={profile.id} owner={profile.id} initialListId={list} initialWatchlists={initialWatchlists} />;
}
