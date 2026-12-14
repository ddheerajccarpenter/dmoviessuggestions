"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { GlassLayer, type GlassMaterial, type GlassOptics } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

const FALLBACK: Record<GlassMaterial, string> = {
  clear:
    "border border-black/[0.08] bg-white/75 text-neutral-900 backdrop-blur-md dark:border-white/[0.15] dark:bg-white/[0.09] dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted:
    "border border-black/10 text-neutral-900 dark:border-white/20 dark:text-white",
};

const SMOKED_OPTICS: GlassOptics = {
  tintColor: "#0d0b09",
  borderColor: "#ffffff",
  borderAlpha: 0.22,
  dark: {
    tintColor: "#0d0b09",
    tint: 0.72,
    borderColor: "#ffffff",
    borderAlpha: 0.22,
  },
};

/**
 * Static frosted pill/badge/well.
 * Defaults to lightweight CSS glass (`surface="css"`) for high-count repeating cards (DM-53),
 * or WebGL2 `<GlassLayer>` (`surface="glass"`) for prominent single badges/banners.
 */
export function GlassPill({
  children,
  surface = "css",
  material = "clear",
  smoked = false,
  tint,
  blur = 6,
  live = false,
  swell = false,
  pull = false,
  optics,
  className,
  ...rest
}: {
  children: ReactNode;
  surface?: "css" | "glass";
  material?: GlassMaterial;
  smoked?: boolean;
  tint?: number;
  blur?: number;
  live?: boolean;
  swell?: boolean;
  pull?: boolean;
  optics?: GlassOptics;
  className?: string;
} & Omit<HTMLAttributes<HTMLSpanElement>, "children" | "className">) {
  const useWebGl = surface === "glass";
  const defaultTint = smoked
    ? (tint ?? 0.72)
    : material === "clear"
      ? (tint ?? 0.55)
      : tint;
  const resolvedOptics = smoked ? { ...SMOKED_OPTICS, ...optics } : optics;

  return (
    <span
      data-glass-host={useWebGl ? "" : undefined}
      className={cn(
        "relative inline-flex items-center justify-center rounded-full select-none whitespace-nowrap",
        smoked
          ? "border border-white/20 bg-black/65 text-white backdrop-blur-md"
          : FALLBACK[material],
        className
      )}
      {...rest}
    >
      {useWebGl && (
        <GlassLayer
          material={material}
          tint={defaultTint}
          blur={blur}
          live={live}
          swell={swell}
          pull={pull}
          optics={resolvedOptics}
        />
      )}
      {children}
    </span>
  );
}
