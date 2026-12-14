import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Keep server-rendered sections visible before hydration and on slow devices.
export function LiquidReveal({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("section-reveal", className)}>{children}</div>;
}
