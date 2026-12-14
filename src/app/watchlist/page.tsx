import type { Metadata } from "next";
import { getProfile, getWatchlists } from "@/lib/actions";
import { redirect } from "next/navigation";
import { WatchlistManager } from "./watchlist-manager";

import { Suspense } from "react";
import { connection } from "next/server";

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
    <div role="alert" className="p-8 text-center">
      Couldn’t load your lists. <a className="underline" href="">Try again</a>
    </div>
  );
  return <WatchlistManager key={profile.id} owner={profile.id} initialListId={list} initialWatchlists={initialWatchlists} />;
}
