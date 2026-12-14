"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { faLayerGroup } from "@fortawesome/free-solid-svg-icons";
import { Logo } from "./logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "./user-menu";
import { TopNavSearchSlot } from "./global-search";
import { FaIcon } from "@/components/ui/fa-icon";

export function TopNav() {
  const pathname = usePathname();
  const inCollections = pathname === "/collections" || pathname.startsWith("/collections/");
  return (
    <header data-glass-skip="" className="site-header sticky top-0 z-50 pointer-events-none">
      <div className="mx-auto max-w-page px-2 sm:px-6 lg:px-8 xl:px-12">
        <div className="nav-glass pointer-events-auto flex h-14 items-center gap-1 rounded-full px-1.5 sm:h-[60px] sm:gap-2 sm:px-2">
          <Link
            href="/"
            className="focus-ring mr-auto flex h-11 items-center rounded-full pl-2 sm:px-3"
            aria-label="DMovies Suggestions home"
          >
            <Logo />
          </Link>
          <Link
            href="/collections"
            aria-current={inCollections ? "page" : undefined}
            prefetch={false}
            className="nav-action md:hidden aria-[current=page]:text-[var(--accent)]"
            aria-label="Collections"
          >
            <FaIcon icon={faLayerGroup} className="size-4" />
          </Link>
          <TopNavSearchSlot />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
