"use client";

import Link from "next/link";
import { faLayerGroup, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { Logo } from "./logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "./user-menu";
import { GlassButton } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";

export function TopNav() {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full",
        "border-b border-default bg-app/80 backdrop-blur-xl"
      )}
    >
      <div className="mx-auto flex h-14 sm:h-16 max-w-page items-center gap-2.5 sm:gap-3 px-4 sm:px-6 lg:px-8 xl:px-12">
        <Link
          href="/"
          className="focus-ring shrink-0 rounded-xl px-1 py-0.5"
          aria-label="DMovies Suggestions home"
        >
          <Logo />
        </Link>

        <div className="flex-1" />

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

        {/* Search */}
        <GlassButton
          asChild
          size="sm"
          material="clear"
          className="h-9 sm:w-auto w-9 px-0 sm:px-3.5 rounded-full gap-2"
          aria-label="Search"
        >
          <Link href="/search" aria-label="Search">
            <FaIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" />
            <span className="hidden sm:inline text-xs font-medium text-muted">
              Search
            </span>
          </Link>
        </GlassButton>

        <ThemeToggle />

        {/* Account menu */}
        <UserMenu />
      </div>
    </header>
  );
}
