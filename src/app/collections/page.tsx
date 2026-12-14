import type { Metadata } from "next";
import Link from "next/link";
import { getCollections } from "@/lib/actions";
import { faCompass, faWandMagicSparkles } from "@fortawesome/free-solid-svg-icons";
import { Suspense } from "react";
import { connection } from "next/server";
import { GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";

export const metadata: Metadata = {
  title: "Collections",
};

export default function CollectionsPage() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-default sm:text-3xl">
          Curated Collections
        </h1>
        <p className="text-sm text-muted">
          Hand-picked film and series selections organized by theme.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            <div className="h-40 rounded-3xl bg-surface border border-default" />
            <div className="h-40 rounded-3xl bg-surface border border-default" />
            <div className="h-40 rounded-3xl bg-surface border border-default" />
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
          className="group block focus-ring rounded-3xl"
        >
          <GlassCard
            material="clear"
            className="flex flex-col justify-between p-6 rounded-3xl h-full transition-transform duration-300 group-hover:-translate-y-1"
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <FaIcon icon={faCompass} className="h-4 w-4 text-accent shrink-0" />
                <h2 className="text-base font-bold text-default">{col.name}</h2>
              </div>
              <p className="text-xs text-soft line-clamp-3 leading-relaxed">
                {col.description ||
                  "Browse these handpicked titles selected for this mood."}
              </p>
            </div>

            <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-accent">
              <span>Explore collection</span>
              <FaIcon icon={faWandMagicSparkles} className="h-3 w-3" />
            </div>
          </GlassCard>
        </Link>
      ))}
    </div>
  );
}
