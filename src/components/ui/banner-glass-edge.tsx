"use client";

import type { ReactNode } from "react";
import { GlassCard } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

/**
 * Wraps a movie/series hero banner in a beveled Liquid Glass perimeter frame:
 * - Outer `GlassCard` housing refracts & frosts around the rounded perimeter
 * - Inner perimeter optical edge mask blurs only the outer ~18px border while
 *   keeping the central artwork crisp and sharp
 */
export function BannerGlassEdge({
  children,
  className,
  innerClassName,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div className="mx-auto w-full max-w-page px-3 sm:px-6 lg:px-8 xl:px-12 pt-3 sm:pt-5">
      <GlassCard
        material="clear"
        tint={0.28}
        blur={14}
        optics={{
          refraction: 1.2,
          bendDepth: 1.0,
          bendCurve: 9,
          saturation: 1.45,
          borderAlpha: 0.24,
        }}
        className={cn(
          "relative rounded-[28px] sm:rounded-[36px] p-1.5 sm:p-2 border border-black/10 dark:border-white/20 shadow-elevated",
          className
        )}
      >
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-[22px] sm:rounded-[28px] bg-neutral-950",
            innerClassName
          )}
        >
          {children}

          {/* Frosted glass edge vignette along all 4 banner edges (center stays 100% sharp) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] backdrop-blur-[12px] backdrop-saturate-150 bg-white/[0.04]"
            style={{
              WebkitMaskImage:
                "radial-gradient(ellipse 90% 82% at 50% 50%, transparent 72%, rgba(0,0,0,0.45) 89%, #000 100%)",
              maskImage:
                "radial-gradient(ellipse 90% 82% at 50% 50%, transparent 72%, rgba(0,0,0,0.45) 89%, #000 100%)",
            }}
          />

          {/* Specular optical glass rim highlight */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[4] rounded-[inherit] ring-1 ring-inset ring-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.42),inset_0_-1px_1px_rgba(255,255,255,0.14)]"
          />
        </div>
      </GlassCard>
    </div>
  );
}
