import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The art covers the whole surface. Only the thin, translucent rim is visible. */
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
    <div className="mx-auto w-full max-w-page px-3 pt-3 sm:px-6 sm:pt-5 lg:px-8 xl:px-12">
      <div className={cn(
        "relative rounded-[28px] border border-strong bg-white/30 p-1.5 shadow-elevated sm:rounded-[36px] sm:p-2 dark:bg-white/10",
        className
      )}>
        <div className={cn(
          "relative isolate w-full overflow-hidden rounded-[22px] bg-neutral-950 sm:rounded-[28px]",
          innerClassName
        )}>
          {children}
          <div aria-hidden className="pointer-events-none absolute inset-0 z-[4] rounded-[inherit] ring-1 ring-inset ring-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.42),inset_0_-1px_1px_rgba(255,255,255,0.14)]" />
        </div>
      </div>
    </div>
  );
}
