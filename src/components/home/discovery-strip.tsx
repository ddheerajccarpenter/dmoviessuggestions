"use client";

import Link from "next/link";
import {
  faBrain,
  faCompass,
  faEye,
  faFaceSmile,
  faFire,
  faMoon,
  faUsers,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import { GlassButton } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { LiquidReveal } from "@/components/ui/liquid-reveal";

const QUICK_PILLS = [
  {
    href: "/watch-tonight",
    label: "Watch Tonight",
    icon: faWandMagicSparkles,
    primary: true,
  },
  {
    href: "/swipe",
    label: "Swipe Deck",
    icon: faFire,
  },
  {
    href: "/rooms",
    label: "Friend Rooms",
    icon: faUsers,
  },
  {
    href: "/search?mood=Mind%20Blowing",
    label: "Mind Blowing",
    icon: faBrain,
  },
  {
    href: "/search?mood=Feel%20Good",
    label: "Feel Good",
    icon: faFaceSmile,
  },
  {
    href: "/search?mood=Suspenseful",
    label: "Suspenseful",
    icon: faEye,
  },
  {
    href: "/search?mood=Dark",
    label: "Dark & Gritty",
    icon: faMoon,
  },
  {
    href: "/discover",
    label: "All Filters",
    icon: faCompass,
  },
] as const;

export function DiscoveryStrip() {
  return (
    <LiquidReveal className="mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8 xl:px-12 -mt-2 sm:-mt-3">
      <div className="scroll-rail flex items-center gap-2 overflow-x-auto py-1.5 scrollbar-none sm:gap-2.5">
        {QUICK_PILLS.map((pill) => (
          <GlassButton
            key={pill.href}
            pull={false}
            asChild
            size="sm"
            material={"primary" in pill && pill.primary ? "tinted" : "clear"}
            icon={<FaIcon icon={pill.icon} className="h-3.5 w-3.5" />}
            iconPosition="start"
            className={
              "primary" in pill && pill.primary
                ? "min-h-11 shrink-0 bg-accent text-accent-contrast font-semibold"
                : "min-h-11 shrink-0 text-default"
            }
          >
            <Link href={pill.href} prefetch={false}>{pill.label}</Link>
          </GlassButton>
        ))}
      </div>
    </LiquidReveal>
  );
}
