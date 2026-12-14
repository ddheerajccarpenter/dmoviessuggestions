"use client";

import Link from "next/link";
import { faLayerGroup } from "@fortawesome/free-solid-svg-icons";
import { Logo } from "./logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "./user-menu";
import { TopNavSearchSlot } from "./global-search";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";

export function TopNav() {
  return (
    <header className="sticky top-0 z-50 w-full pt-[calc(0.5rem+env(safe-area-inset-top))] sm:pt-3 px-3 sm:px-6 lg:px-8 xl:px-12 pointer-events-none">
      <div className="mx-auto max-w-page">
        <GlassCard
          material="clear"
          tint={0.78}
          blur={14}
          className="pointer-events-auto relative overflow-visible rounded-full px-3 sm:px-4 h-14 sm:h-[60px] flex items-center gap-2 sm:gap-3 border border-black/10 dark:border-white/15 shadow-elevated"
        >
          <Link
            href="/"
            className="focus-ring shrink-0 rounded-xl px-1.5 py-1"
            aria-label="DMovies Suggestions home"
          >
            <Logo />
          </Link>

          <div className="flex-1 min-w-0" />

          {/* Collections quick access on small screens */}
          <GlassButton
            asChild
            size="sm"
            material="clear"
            className="h-9 w-9 px-0 rounded-full md:hidden"
            aria-label="Collections"
          >
            <Link href="/collections" aria-label="Collections">
              <FaIcon icon={faLayerGroup} className="h-3.5 w-3.5" />
            </Link>
          </GlassButton>

          {/* In-place popup Liquid Glass Search */}
          <TopNavSearchSlot />

          <ThemeToggle />

          {/* Account menu */}
          <UserMenu />
        </GlassCard>
      </div>
    </header>
  );
}
