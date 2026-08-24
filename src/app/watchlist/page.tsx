import { getWatchlists } from "@/lib/actions";
import { auth } from "@clerk/nextjs/server";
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
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const initialWatchlists = await getWatchlists();
  return <WatchlistManager initialWatchlists={initialWatchlists} />;
}
