"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "./user-menu";
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
} from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string };

const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/watch-tonight", label: "Tonight" },
  { href: "/swipe", label: "Swipe" },
  { href: "/rooms", label: "Rooms" },
  { href: "/collections", label: "Collections" },
  { href: "/watchlist", label: "Watchlist" },
];

export function TopNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full",
        "border-b border-default bg-app/80 backdrop-blur-xl"
      )}
    >
      <div className="mx-auto flex h-16 max-w-page items-center gap-4 px-4 sm:px-6 lg:px-8 xl:px-12">
        <Link
          href="/"
          className="focus-ring shrink-0 rounded-xl px-1 py-0.5"
          aria-label="DMovies Suggestions home"
        >
          <Logo />
        </Link>

        {/* Desktop Navigation — Liquid Glass shared lens pill bar */}
        <nav className="hidden lg:flex items-center ml-3" aria-label="Main">
          <GlassButtonGroup
            size="sm"
            material="clear"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map(({ href, label }) => {
              const active = isActive(href);
              return (
                <GlassButtonGroupItem key={href} asChild>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      active
                        ? "text-accent font-semibold"
                        : "text-muted hover:text-default"
                    )}
                  >
                    {label}
                  </Link>
                </GlassButtonGroupItem>
              );
            })}
          </GlassButtonGroup>
        </nav>

        <div className="flex-1" />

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
