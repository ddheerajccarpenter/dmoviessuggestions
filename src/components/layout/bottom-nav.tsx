"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Home, Sparkles, Flame, Bookmark } from "lucide-react";
import { GlassCard, GlassTabs } from "@/components/liquid-glass";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: <Home className="h-4 w-4" /> },
  { href: "/discover", label: "Discover", icon: <Compass className="h-4 w-4" /> },
  { href: "/watch-tonight", label: "Tonight", icon: <Sparkles className="h-4 w-4" /> },
  { href: "/swipe", label: "Swipe", icon: <Flame className="h-4 w-4" /> },
  { href: "/watchlist", label: "Saved", icon: <Bookmark className="h-4 w-4" /> },
] as const;

type NavHref = (typeof NAV_ITEMS)[number]["href"];

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  const activeValue: NavHref | null =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    )?.href ?? null;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 lg:hidden px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="mx-auto max-w-md pointer-events-auto">
        <GlassCard
          material="clear"
          tint={0.72}
          blur={10}
          className="rounded-full p-1 shadow-elevated"
        >
          <GlassTabs<NavHref>
            aria-label="Mobile navigation"
            size="sm"
            value={activeValue}
            onValueChange={(href) => router.push(href)}
            highlightClassName="bg-accent/20 dark:bg-accent/25"
            className="w-full justify-between bg-transparent dark:bg-transparent p-0"
            options={NAV_ITEMS.map((item) => ({
              value: item.href,
              label: (
                <Link
                  href={item.href}
                  tabIndex={-1}
                  className="text-[11px] font-medium"
                >
                  {item.label}
                </Link>
              ),
              icon: item.icon,
              "aria-label": item.label,
            }))}
          />
        </GlassCard>
      </div>
    </nav>
  );
}
