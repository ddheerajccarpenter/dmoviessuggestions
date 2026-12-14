"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import {
  faBookmark,
  faCompass,
  faFire,
  faHouse,
  faLayerGroup,
  faUsers,
  faWandMagicSparkles,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import { GlassCard } from "@/components/liquid-glass";
import { GlassLens } from "@/components/liquid-glass/glass-lens";
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";

const DESKTOP_ITEMS = [
  { href: "/", label: "Home", icon: faHouse },
  { href: "/discover", label: "Discover", icon: faCompass },
  { href: "/watch-tonight", label: "Tonight", icon: faWandMagicSparkles },
  { href: "/swipe", label: "Swipe", icon: faFire },
  { href: "/rooms", label: "Rooms", icon: faUsers },
  { href: "/collections", label: "Collections", icon: faLayerGroup },
  { href: "/watchlist", label: "Watchlist", icon: faBookmark },
] as const;

const MOBILE_ITEMS = [
  { href: "/", label: "Home", icon: faHouse },
  { href: "/discover", label: "Discover", icon: faCompass },
  { href: "/watch-tonight", label: "Tonight", icon: faWandMagicSparkles },
  { href: "/swipe", label: "Swipe", icon: faFire },
  { href: "/rooms", label: "Rooms", icon: faUsers },
  { href: "/watchlist", label: "Saved", icon: faBookmark },
] as const;

type NavItem = {
  href: string;
  label: string;
  icon: IconDefinition;
};

function FloatingDockTrack({
  items,
  activeValue,
  onNavigate,
  compact,
  ariaLabel,
}: {
  items: readonly NavItem[];
  activeValue: string | null;
  onNavigate: (href: string) => void;
  compact: boolean;
  ariaLabel: string;
}) {
  return (
    <GlassCard
      material="clear"
      tint={0.78}
      blur={14}
      className={cn(
        "relative pointer-events-auto rounded-full p-1.5 shadow-elevated border border-black/10 dark:border-white/15",
        compact ? "w-full max-w-[460px]" : "w-auto"
      )}
    >
      <SegmentedControl<string>
        aria-label={ariaLabel}
        value={activeValue}
        onValueChange={(next) => {
          if (next) onNavigate(next);
        }}
        orientation="horizontal"
        data-glass-host=""
        className={cn(
          "relative isolate inline-flex items-center rounded-full bg-black/[0.04] dark:bg-white/[0.06] p-1",
          compact ? "w-full justify-between gap-0.5" : "gap-1"
        )}
      >
        <GlassLens value={activeValue} orientation="horizontal" />
        {items.map((item) => {
          const selected = item.href === activeValue;
          return (
            <SegmentedControlItem
              key={item.href}
              value={item.href}
              aria-label={item.label}
              className={cn(
                "relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0",
                compact
                  ? "h-[54px] flex-1 min-w-0 flex-col gap-1 px-1.5 text-[10px]"
                  : "h-12 px-4 gap-2 text-[13px]",
                selected
                  ? "text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
              )}
            >
              {selected && (
                <span
                  aria-hidden
                  data-glass-highlight=""
                  className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-white/15 [[data-glass-moving]_&]:opacity-0"
                />
              )}
              <span className="relative z-20 flex items-center justify-center">
                <FaIcon
                  icon={item.icon}
                  className={cn(
                    compact ? "h-[17px] w-[17px]" : "h-3.5 w-3.5",
                    selected && "text-[var(--accent)]"
                  )}
                />
              </span>
              <span className="relative z-20 leading-none">{item.label}</span>
            </SegmentedControlItem>
          );
        })}
      </SegmentedControl>
    </GlassCard>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    DESKTOP_ITEMS.forEach((item) => {
      router.prefetch(item.href);
    });
  }, [router]);

  const matchRoute = (items: readonly NavItem[]) =>
    items.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    )?.href ?? null;

  const desktopActive = matchRoute(DESKTOP_ITEMS);
  const mobileActive = matchRoute(MOBILE_ITEMS);

  const handleNavigate = (href: string) => {
    if (href !== pathname) {
      router.push(href);
    }
  };

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-50 px-3 sm:px-6 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pointer-events-none"
    >
      {/* Phone / small screen floating dock */}
      <div className="flex justify-center md:hidden">
        <FloatingDockTrack
          items={MOBILE_ITEMS}
          activeValue={mobileActive}
          onNavigate={handleNavigate}
          compact
          ariaLabel="Mobile floating navigation"
        />
      </div>

      {/* Tablet / desktop floating dock */}
      <div className="hidden md:flex justify-center">
        <FloatingDockTrack
          items={DESKTOP_ITEMS}
          activeValue={desktopActive}
          onNavigate={handleNavigate}
          compact={false}
          ariaLabel="Desktop floating navigation"
        />
      </div>
    </nav>
  );
}
