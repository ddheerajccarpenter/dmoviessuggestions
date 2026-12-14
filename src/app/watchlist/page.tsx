import { getProfile, getWatchlists } from "@/lib/actions";
import { redirect } from "next/navigation";
import { WatchlistManager } from "./watchlist-manager";

import { Suspense } from "react";
import { connection } from "next/server";

import WatchlistLoading from "./loading";

export default function WatchlistPage() {
  return (
    <Suspense fallback={<WatchlistLoading />}>
      <WatchlistLoader />
    </Suspense>
  );
}

async function WatchlistLoader() {
  await connection();
  const profile = await getProfile();
  if (!profile) {
    redirect("/sign-in");
  }

  const initialWatchlists = await getWatchlists();
  return <WatchlistManager initialWatchlists={initialWatchlists} />;
}
