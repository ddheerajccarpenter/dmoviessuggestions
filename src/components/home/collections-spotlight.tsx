import Link from "next/link";
import { faArrowRight, faLayerGroup } from "@fortawesome/free-solid-svg-icons";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";
import { LiquidReveal } from "@/components/ui/liquid-reveal";

type CollectionSummary = {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
};

export function CollectionsSpotlight({
  collections,
}: {
  collections: CollectionSummary[];
}) {
  if (!collections.length) return null;

  return (
    <LiquidReveal className="mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8 xl:px-12 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-default tracking-tight sm:text-2xl">
            Curated Collections
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-0.5">
            Hand-picked themes when you want something intentional
          </p>
        </div>
        <GlassButton
          asChild
          size="sm"
          material="clear"
          icon={<FaIcon icon={faArrowRight} className="h-3 w-3" />}
          iconPosition="end"
          className="shrink-0"
        >
          <Link href="/collections">All collections</Link>
        </GlassButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {collections.slice(0, 3).map((col) => (
          <Link
            key={col.slug}
            href={`/collections/${col.slug}`}
            className="group block focus-ring rounded-[26px]"
          >
            <GlassCard
              material="clear"
              tint={0.8}
              blur={8}
              className="flex flex-col justify-between p-5 sm:p-6 rounded-[26px] h-full transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <GlassPill
                    material="tinted"
                    className="h-8 w-8 rounded-xl bg-accent-soft text-accent shrink-0"
                  >
                    <FaIcon icon={faLayerGroup} className="h-3.5 w-3.5" />
                  </GlassPill>
                  <h3 className="text-base font-semibold text-default leading-snug group-hover:text-accent transition-colors">
                    {col.name}
                  </h3>
                </div>
                <p className="text-xs sm:text-[13px] text-soft line-clamp-2 leading-relaxed">
                  {col.description ||
                    "Hand-selected films and series organized for tonight."}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between text-xs font-medium text-muted group-hover:text-accent transition-colors">
                <span>Explore collection</span>
                <FaIcon
                  icon={faArrowRight}
                  className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </div>
            </GlassCard>
          </Link>
        ))}
      </div>
    </LiquidReveal>
  );
}
