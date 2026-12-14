"use client";

import Link from "next/link";
import { Library, Search } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "./user-menu";
import { GlassButton } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

export function TopNav() {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full",
        "border-b border-default bg-app/80 backdrop-blur-xl"
      )}
    >
      <div className="mx-auto flex h-14 sm:h-16 max-w-page items-center gap-3 px-4 sm:px-6 lg:px-8 xl:px-12">
        <Link
          href="/"
          className="focus-ring shrink-0 rounded-xl px-1 py-0.5"
          aria-label="DMovies Suggestions home"
        >
          <Logo />
        </Link>

        <div className="flex-1" />

        {/* Collections quick access on small screens (also in UserMenu & Desktop Dock) */}
        <GlassButton
          asChild
          size="sm"
          material="clear"
          className="h-9 w-9 px-0 rounded-full md:hidden"
          aria-label="Collections"
        >
          <Link href="/collections" aria-label="Collections">
            <Library className="h-4 w-4" strokeWidth={2} />
          </Link>
        </GlassButton>

        {/* Search */}
        <GlassButton
          asChild
          size="sm"
          material="clear"
          className="h-9 w-9 px-0 rounded-full"
          aria-label="Search"
        >
          <Link href="/search" aria-label="Search">
            <Search className="h-4 w-4" strokeWidth={2} />
          </Link>
        </GlassButton>

        <ThemeToggle />

        {/* Account menu */}
        <UserMenu />
      </div>
    </header>
  );
}
