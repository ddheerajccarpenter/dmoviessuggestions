import Link from "next/link";
import { getCollections } from "@/lib/actions";
import { Sparkles, Compass } from "lucide-react";
import { cn } from "@/lib/utils";

import { Suspense } from "react";
import { connection } from "next/server";

export default function CollectionsPage() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold text-default">
          Curated Collections
        </h1>
        <p className="text-sm text-muted">
          Hand-picked film selections put together by our editors.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            <div className="h-40 rounded-2xl bg-surface border border-default" />
            <div className="h-40 rounded-2xl bg-surface border border-default" />
            <div className="h-40 rounded-2xl bg-surface border border-default" />
          </div>
        }
      >
        <CollectionsLoader />
      </Suspense>
    </div>
  );
}

async function CollectionsLoader() {
  await connection();
  const collections = await getCollections();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {collections.map((col) => (
        <Link
          key={col.slug}
          href={`/collections/${col.slug}`}
          className={cn(
            "flex flex-col justify-between p-6 rounded-2xl border border-default bg-surface shadow-sm",
            "transition-all duration-300 hover:-translate-y-1 hover:border-strong hover:bg-surface-hover"
          )}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-accent" />
              <h2 className="text-lg font-bold text-default">{col.name}</h2>
            </div>
            <p className="text-xs text-soft font-normal line-clamp-3 leading-relaxed">
              {col.description || "Browse these handpicked titles selected for this mood."}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-accent">
            <span>View collection</span>
            <Sparkles className="h-3 w-3 fill-current" />
          </div>
        </Link>
      ))}
    </div>
  );
}
