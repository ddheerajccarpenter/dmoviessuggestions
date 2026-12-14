"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { faLayerGroup } from "@fortawesome/free-solid-svg-icons";
import { Logo } from "./logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "./user-menu";
import { TopNavSearchSlot } from "./global-search";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";

export function TopNav() {
  const pathname = usePathname();
  const inCollections =
    pathname === "/collections" || pathname.startsWith("/collections/");

  return (
    <header data-glass-skip="" className="site-header sticky top-0 z-50 pointer-events-none">
      <div className="mx-auto max-w-page px-2 sm:px-6 lg:px-8 xl:px-12">
        <GlassCard
          material="clear"
          tint={0.78}
          blur={14}
          className="pointer-events-auto relative overflow-visible flex h-14 sm:h-[60px] items-center gap-1 sm:gap-2 rounded-full px-2 sm:px-3 border border-black/10 dark:border-white/15 shadow-elevated"
        >
          <Link
            href="/"
            className="focus-ring mr-auto flex h-11 items-center rounded-full pl-2 sm:px-3"
            aria-label="DMovies Suggestions home"
          >
            <Logo />
          </Link>

          <GlassButton
            asChild
            size="sm"
            material="clear"
            className={cn(
              "h-10 w-10 px-0 rounded-full md:hidden",
              inCollections && "text-accent"
            )}
            aria-label="Collections"
          >
            <Link
              href="/collections"
              aria-current={inCollections ? "page" : undefined}
              prefetch={false}
              aria-label="Collections"
            >
              <FaIcon icon={faLayerGroup} className="size-4" />
            </Link>
          </GlassButton>

          <TopNavSearchSlot />
          <ThemeToggle />
          <UserMenu />
        </GlassCard>
      </div>
    </header>
  );
}
