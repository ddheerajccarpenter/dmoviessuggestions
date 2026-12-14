"use client";

import { AccountAvatar } from "@/components/ui/account-avatar";
import { useAuthActions, useSafeUser } from "@/lib/auth-client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  faBookmark,
  faChevronDown,
  faCompass,
  faGear,
  faHeart,
  faRightFromBracket,
  faUser,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { GlassButton } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";

export function UserMenu() {
  const { isSignedIn, isLoaded, user } = useSafeUser();
  const { signOut } = useAuthActions();
  const pathname = usePathname();
  const router = useRouter();

  const signInHref =
    pathname && pathname !== "/sign-in" && pathname !== "/sign-up"
      ? `/sign-in?redirectTo=${encodeURIComponent(pathname)}`
      : "/sign-in";

  if (!isLoaded) return <span className="size-11 shrink-0 rounded-full bg-subtle sm:w-24" aria-label="Loading account" role="status" />;
  if (!isSignedIn && (pathname === "/sign-in" || pathname === "/sign-up")) return null;
  if (!isSignedIn) {
    return (
      <GlassButton
        asChild
        size="sm"
        material="clear"
        icon={<FaIcon icon={faUser} className="size-3.5" />}
        iconPosition="start"
        className="h-10 w-10 px-0 sm:w-auto sm:px-4 rounded-full"
      >
        <Link href={signInHref} aria-label="Sign In">
          <span className="hidden text-sm font-semibold sm:inline">Sign In</span>
        </Link>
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
    { href: "/profile", label: "Profile", icon: faUser },
    { href: "/watchlist", label: "Watchlist", icon: faBookmark },
    { href: "/favorites", label: "Favorites", icon: faHeart },
    { href: "/rooms", label: "Friend Rooms", icon: faUsers },
    { href: "/collections", label: "Collections", icon: faCompass },
    { href: "/settings", label: "Settings", icon: faGear },
  ];

  return (
    <Menu>
      <MenuTrigger
        render={
          <GlassButton
            type="button"
            size="sm"
            material="clear"
            aria-label="Account menu"
            className="h-11! w-11 px-0! gap-1.5 sm:w-auto sm:px-3!"
          >
            <AccountAvatar src={user?.imageUrl} name={user?.fullName || user?.email} className="size-6 text-sm" />
            <FaIcon icon={faChevronDown} className="hidden size-3 opacity-70 sm:block" />
          </GlassButton>
        }
      />

      <MenuContent
        data-glass-panel=""
        data-glass-skip=""
        align="end"
        sideOffset={8}
        className="z-[80] w-64 max-w-[calc(100vw-1.5rem)] overflow-x-hidden rounded-3xl p-1.5 text-[15px] text-default outline-none"
      >
        <div className="px-3 py-2 border-b border-black/10 dark:border-white/10 mb-1">
          <p className="text-sm font-semibold truncate text-default">
            {user?.fullName || "User"}
          </p>
          <p className="text-xs text-muted truncate">{user?.email}</p>
        </div>

        {menuItems.map(({ href, label, icon }) => (
          <MenuItem
            key={href}
            aria-current={pathname === href ? "page" : undefined}
            onSelect={() => router.push(href)}
            className="relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium outline-none select-none data-[highlighted]:bg-black/8 dark:data-[highlighted]:bg-white/10"
          >
            <FaIcon icon={icon} className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span className="truncate">{label}</span>
          </MenuItem>
        ))}

        <MenuSeparator className="mx-3.5 my-1 h-px shrink-0 bg-black/10 dark:bg-white/10" />

        <MenuItem
          destructive
          onSelect={handleSignOut}
          className="relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium text-red-600 dark:text-red-400 outline-none select-none data-[highlighted]:bg-red-500/10"
        >
          <FaIcon icon={faRightFromBracket} className="h-3.5 w-3.5 shrink-0" />
          <span>Sign Out</span>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
