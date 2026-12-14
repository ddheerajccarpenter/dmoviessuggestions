"use client";

import { useAuthActions, useSafeUser } from "@/lib/auth-client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  User,
  Settings,
  Bookmark,
  Heart,
  Users2,
  Compass,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";
import { GlassButton } from "@/components/liquid-glass";
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from "@/components/liquid-glass/glass-dropdown-menu";

export function UserMenu() {
  const { isSignedIn, user } = useSafeUser();
  const { signOut } = useAuthActions();
  const pathname = usePathname();
  const router = useRouter();

  const signInHref =
    pathname && pathname !== "/sign-in" && pathname !== "/sign-up"
      ? `/sign-in?redirectTo=${encodeURIComponent(pathname)}`
      : "/sign-in";

  if (!isSignedIn) {
    return (
      <GlassButton
        asChild
        size="sm"
        material="clear"
        icon={<User className="h-4 w-4" />}
        iconPosition="start"
      >
        <Link href={signInHref}>Sign In</Link>
      </GlassButton>
    );
  }

  const handleSignOut = async () => {
    CacheStorage.remove(CACHE_KEYS.VIEWED);
    CacheStorage.remove(CACHE_KEYS.RECENT_SEARCHES);
    CacheStorage.remove(CACHE_KEYS.SWIPE_CACHE);
    CacheStorage.remove(CACHE_KEYS.WATCHLIST_PREVIEWS);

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
    router.refresh();
  };

  const menuItems = [
    { href: "/profile", label: "Profile", icon: User },
    { href: "/watchlist", label: "Watchlist", icon: Bookmark },
    { href: "/favorites", label: "Favorites", icon: Heart },
    { href: "/rooms", label: "Friend Rooms", icon: Users2 },
    { href: "/collections", label: "Collections", icon: Compass },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <GlassDropdownMenu tempo="quick">
      <GlassDropdownMenuTrigger
        aria-label="Account menu"
        className="h-9 px-2 gap-1.5"
      >
        {user?.imageUrl ? (
          <img
            src={user.imageUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-6 w-6 rounded-full object-cover"
          />
        ) : (
          <div className="grid h-6 w-6 place-items-center rounded-full bg-surface text-muted">
            <User className="h-3.5 w-3.5" />
          </div>
        )}
        <ChevronDown className="h-3.5 w-3.5 opacity-70" />
      </GlassDropdownMenuTrigger>

      <GlassDropdownMenuContent align="end" className="w-56">
        <div className="px-3 py-2 border-b border-black/10 dark:border-white/10 mb-1">
          <p className="text-sm font-semibold truncate">
            {user?.fullName || "User"}
          </p>
          <p className="text-xs opacity-65 truncate">{user?.email}</p>
        </div>

        {menuItems.map(({ href, label, icon: Icon }) => (
          <GlassDropdownMenuItem
            key={href}
            onSelect={() => router.push(href)}
            className="gap-2.5"
          >
            <Icon className="h-4 w-4 opacity-75" />
            <span>{label}</span>
          </GlassDropdownMenuItem>
        ))}

        <GlassDropdownMenuSeparator />

        <GlassDropdownMenuItem
          destructive
          onSelect={handleSignOut}
          className="gap-2.5"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </GlassDropdownMenuItem>
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  );
}
