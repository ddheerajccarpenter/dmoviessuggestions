"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  faBookmark,
  faCompass,
  faFire,
  faHouse,
  faLayerGroup,
  faUsers,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import { GlassCard } from "@/components/liquid-glass";
import { GlassLens } from "@/components/liquid-glass/glass-lens";
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Home", icon: faHouse },
  { href: "/discover", label: "Discover", icon: faCompass },
  { href: "/watch-tonight", label: "Tonight", icon: faWandMagicSparkles },
  { href: "/swipe", label: "Swipe", icon: faFire },
  { href: "/rooms", label: "Rooms", icon: faUsers },
  { href: "/collections", label: "Collections", icon: faLayerGroup },
  { href: "/watchlist", label: "Watchlist", icon: faBookmark },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const [pending, setPending] = useState<string>();
  useEffect(() => setPending(undefined), [pathname]);
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setPending(undefined), 8000);
    return () => clearTimeout(timer);
  }, [pending]);

  const active =
    ITEMS.find(
      ({ href }) =>
        pathname === href || (href !== "/" && pathname.startsWith(href + "/"))
    )?.href ?? null;

  return (
    <nav
      aria-label="Primary navigation"
      data-glass-skip=""
      className="site-dock fixed inset-x-0 bottom-0 z-40 pointer-events-none px-2 sm:px-4"
    >
      <GlassCard
        material="clear"
        tint={0.78}
        blur={14}
        className="pointer-events-auto mx-auto w-full max-w-[460px] rounded-full p-1 md:w-fit md:max-w-full md:p-1.5 border border-black/10 dark:border-white/15 shadow-elevated"
      >
        <div
          data-glass-host=""
          className="relative isolate flex items-center overflow-clip rounded-full bg-black/[0.04] p-0.5 md:gap-1 md:p-1 dark:bg-white/[0.06]"
        >
          <GlassLens value={active} orientation="horizontal" />
          {ITEMS.map((item) => {
            const selected = item.href === active;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                draggable={false}
                aria-busy={pending === item.href || undefined}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  if (pending === item.href) event.preventDefault();
                  else if (item.href !== pathname) setPending(item.href);
                }}
                data-glass-option=""
                aria-current={selected ? "page" : undefined}
                aria-label={item.label}
                className={cn(
                  "focus-ring relative h-12 min-w-0 flex-1 select-none flex-col items-center justify-center gap-1 rounded-full px-0.5 font-semibold transition-colors duration-150 md:flex-none md:flex-row md:gap-1.5 md:px-2 lg:gap-2 lg:px-4",
                  item.href === "/collections" ? "hidden md:flex" : "flex",
                  selected
                    ? "text-default"
                    : "text-soft hover:text-[var(--text)]"
                )}
              >
                {selected && (
                  <span
                    aria-hidden
                    data-glass-highlight=""
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm dark:bg-white/15 [[data-glass-moving]_&]:opacity-0"
                  />
                )}
                <FaIcon
                  icon={item.icon}
                  className={cn(
                    "size-[18px] md:size-3.5",
                    selected && "text-accent"
                  )}
                />
                <span className="hidden truncate max-w-full text-[10px] leading-none min-[360px]:inline md:text-xs lg:text-[13px]">
                  {item.href === "/watchlist" ? (
                    <>
                      <span className="md:hidden">Saved</span>
                      <span className="hidden md:inline">Watchlist</span>
                    </>
                  ) : (
                    item.label
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </GlassCard>
    </nav>
  );
}
