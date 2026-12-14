"use client";

import { faArrowRight, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { useGlobalSearch } from "@/components/layout/global-search";
import { GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";

export function DiscoverSearchCard() {
  const { openSearch } = useGlobalSearch();

  return (
    <button
      type="button"
      onClick={() => openSearch()}
      className="group block w-full text-left focus-ring rounded-3xl cursor-pointer"
    >
      <GlassCard
        material="clear"
        className="flex items-center justify-between gap-4 p-5 rounded-3xl transition-transform duration-200 group-hover:-translate-y-0.5"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-subtle text-soft shrink-0">
            <FaIcon icon={faMagnifyingGlass} className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-default group-hover:text-accent transition-colors">
              Natural Language AI Search
            </p>
            <p className="text-xs text-muted truncate">
              Search titles, plot twists, vibes, or similar movies instantly
            </p>
          </div>
        </div>
        <FaIcon
          icon={faArrowRight}
          className="h-3.5 w-3.5 text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all"
        />
      </GlassCard>
    </button>
  );
}
