"use client";

import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "./theme-provider";
import { GlassButton } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  const toggleTheme = async (e: React.MouseEvent<HTMLElement>) => {
    const next = theme === "dark" ? "light" : "dark";

    const supportsVT =
      typeof document !== "undefined" &&
      typeof (
        document as Document & { startViewTransition?: unknown }
      ).startViewTransition === "function";

    if (!supportsVT) {
      setTheme(next);
      return;
    }

    const x = e.clientX;
    const y = e.clientY;

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = (
      document as Document & {
        startViewTransition(cb: () => void): { ready: Promise<void> };
      }
    ).startViewTransition(() => {
      setTheme(next);
    });

    await transition.ready;

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 400,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  };

  const isDark = theme === "dark";

  return (
    <GlassButton
      type="button"
      size="sm"
      material="clear"
      role="switch"
      aria-checked={isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      onClick={toggleTheme}
      className={cn("relative h-9 w-9 px-0 rounded-full", className)}
    >
      <span className="relative grid h-4 w-4 place-items-center">
        <span
          className={cn(
            "absolute grid place-items-center transition-all duration-300",
            isDark
              ? "rotate-90 scale-0 opacity-0"
              : "rotate-0 scale-100 opacity-100"
          )}
        >
          <FaIcon icon={faSun} className="h-3.5 w-3.5" />
        </span>
        <span
          className={cn(
            "absolute grid place-items-center transition-all duration-300",
            isDark
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-0 opacity-0"
          )}
        >
          <FaIcon icon={faMoon} className="h-3.5 w-3.5" />
        </span>
      </span>
    </GlassButton>
  );
}
