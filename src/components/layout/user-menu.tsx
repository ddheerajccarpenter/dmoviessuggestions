"use client";

import { useState, useRef, useEffect } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Settings,
  Bookmark,
  Heart,
  Clock,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";

export function UserMenu() {
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("keydown", handleKey);
      return () => document.removeEventListener("keydown", handleKey);
    }
  }, [open]);

  if (!isSignedIn) {
    return (
      <Link
        href="/sign-in"
        className="focus-ring flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-default hover:bg-surface-hover transition-colors"
      >
        <User className="h-4 w-4" />
        <span className="hidden sm:inline">Sign In</span>
      </Link>
    );
  }

  const handleSignOut = async () => {
    setOpen(false);

    // Clear all client-side user state
    CacheStorage.remove(CACHE_KEYS.VIEWED);
    CacheStorage.remove(CACHE_KEYS.RECENT_SEARCHES);
    CacheStorage.remove(CACHE_KEYS.SWIPE_CACHE);
    CacheStorage.remove(CACHE_KEYS.WATCHLIST_PREVIEWS);

    // Clear any other localStorage items
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(CACHE_KEYS.VIEWED);
        localStorage.removeItem(CACHE_KEYS.RECENT_SEARCHES);
        localStorage.removeItem(CACHE_KEYS.SWIPE_CACHE);
        localStorage.removeItem(CACHE_KEYS.WATCHLIST_PREVIEWS);
      } catch {
        // Ignore
      }
    }

    await signOut();
    router.push("/");
  };

  const menuItems = [
    { href: "/profile", label: "Profile", icon: User },
    { href: "/watchlist", label: "Watchlist", icon: Bookmark },
    { href: "/favorites", label: "Favorites", icon: Heart },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Account menu"
        className={cn(
          "focus-ring flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors",
          open ? "bg-surface" : "hover:bg-surface-hover"
        )}
      >
        {user?.imageUrl ? (
          <img
            src={user.imageUrl}
            alt=""
            className="h-7 w-7 rounded-full object-cover"
          />
        ) : (
          <div className="grid h-7 w-7 place-items-center rounded-full bg-surface text-muted">
            <User className="h-4 w-4" />
          </div>
        )}
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-muted transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          className={cn(
            "absolute right-0 top-full mt-2 z-50 w-56",
            "rounded-xl border border-strong bg-elevated shadow-elevated",
            "fade-in-up overflow-hidden"
          )}
          role="menu"
        >
          {/* User info header */}
          <div className="px-4 py-3 border-b border-default">
            <p className="text-sm font-semibold text-default truncate">
              {user?.fullName || "User"}
            </p>
            <p className="text-xs text-muted truncate">
              {user?.emailAddresses[0]?.emailAddress}
            </p>
          </div>

          {/* Menu links */}
          <div className="py-1">
            {menuItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-soft hover:bg-surface-hover hover:text-default transition-colors"
                role="menuitem"
              >
                <Icon className="h-4 w-4 text-muted" />
                {label}
              </Link>
            ))}
          </div>

          {/* Sign Out */}
          <div className="border-t border-default py-1">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-soft hover:bg-surface-hover hover:text-error transition-colors"
              role="menuitem"
            >
              <LogOut className="h-4 w-4 text-muted" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
