"use client";

import { useRef } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggleTheme = async (e: React.MouseEvent<HTMLButtonElement>) => {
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
    <button
      ref={buttonRef}
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      onClick={toggleTheme}
      className={cn(
        "focus-ring relative grid h-9 w-9 place-items-center",
        "border border-border rounded-xl bg-app text-default",
        "transition-all duration-150 invert-on-hover",
        "active:scale-90",
        className
      )}
    >
      <Sun
        className={cn(
          "absolute h-[16px] w-[16px] transition-all duration-400",
          isDark
            ? "rotate-90 scale-0 opacity-0"
            : "rotate-0 scale-100 opacity-100"
        )}
        strokeWidth={2.5}
      />
      <Moon
        className={cn(
          "absolute h-[16px] w-[16px] transition-all duration-400",
          isDark
            ? "rotate-0 scale-100 opacity-100"
            : "-rotate-90 scale-0 opacity-0"
        )}
        strokeWidth={2.5}
      />
    </button>
  );
}
