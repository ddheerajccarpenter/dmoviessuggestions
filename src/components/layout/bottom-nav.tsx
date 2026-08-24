"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Sparkles, Bookmark, User } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/watch-tonight", label: "Tonight", icon: Sparkles },
  { href: "/watchlist", label: "Saved", icon: Bookmark },
  { href: "/profile", label: "Account", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      aria-label="Primary"
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 lg:hidden",
        "border-t border-default bg-app/90 backdrop-blur-xl",
        "pb-[env(safe-area-inset-bottom)]"
      )}
    >
      <div className="mx-auto flex max-w-page items-stretch justify-around">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "focus-ring group relative flex flex-1 flex-col items-center",
                "gap-1 py-2.5 transition-colors duration-150",
                active
                  ? "text-accent"
                  : "text-muted hover:text-default"
              )}
            >
              {/* Active indicator dot */}
              {active && (
                <span className="absolute top-1 h-0.5 w-5 rounded-full bg-accent" />
              )}
              <Icon
                className="h-5 w-5"
                strokeWidth={active ? 2.25 : 1.75}
              />
              <span
                className={cn(
                  "text-[10px] font-medium tracking-wide transition-colors duration-150",
                  active ? "text-accent" : "text-muted group-hover:text-default"
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
