"use client";

import { faArrowRight, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { useGlobalSearch } from "@/components/layout/global-search";
import { GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";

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
        className="flex h-full items-center justify-between gap-3 p-4 sm:p-5 rounded-3xl transition-transform duration-200 group-hover:-translate-y-0.5"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <GlassPill material="clear" tint={0.65} className="h-11 w-11 rounded-2xl text-soft shrink-0">
            <FaIcon icon={faMagnifyingGlass} className="h-4 w-4" />
          </GlassPill>
          <div className="min-w-0">
            <p className="text-sm font-bold text-default group-hover:text-accent transition-colors">
              Search by description
            </p>
            <p className="text-xs leading-relaxed text-muted">
              Describe a title, scene, or mood.
            </p>
          </div>
        </div>
        <FaIcon
          icon={faArrowRight}
          className="h-3.5 w-3.5 text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-[transform,color] duration-150 ease-out"
        />
      </GlassCard>
    </button>
  );
}
