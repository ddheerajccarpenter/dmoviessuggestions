import Link from "next/link";
import { Search } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "./user-menu";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string };

const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/watch-tonight", label: "Tonight" },
  { href: "/watchlist", label: "Watchlist" },
];

export function TopNav() {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full",
        "border-b border-default bg-app/95 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-14 max-w-page items-center gap-6 px-4 sm:px-6 lg:px-8 xl:px-12">
        <Link
          href="/"
          className="focus-ring shrink-0"
          aria-label="DMovies Suggestions home"
        >
          <Logo />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 ml-4" aria-label="Main">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "px-3.5 py-1.5 text-sm font-medium text-muted rounded-lg",
                "transition-colors duration-150",
                "hover:text-default hover:bg-surface-hover",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        {/* Search */}
        <Link
          href="/search"
          aria-label="Search"
          className={cn(
            "focus-ring grid h-9 w-9 place-items-center rounded-lg",
            "text-muted hover:text-default hover:bg-surface-hover",
            "transition-colors duration-150",
          )}
        >
          <Search className="h-[18px] w-[18px]" strokeWidth={2} />
        </Link>

        <ThemeToggle />

        {/* Account menu */}
        <UserMenu />
      </div>
    </header>
  );
}
