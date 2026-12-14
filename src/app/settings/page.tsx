"use client";

import { useState, useEffect } from "react";
import { useAuthActions, useSafeUser } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  faChevronRight,
  faClock,
  faGlobe,
  faPalette,
  faRightFromBracket,
  faShieldHalved,
  faSpinner,
  faTrash,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";
import { clearRecentlyViewed } from "@/hooks/use-recently-viewed";
import { useTheme } from "@/components/theme/theme-provider";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  createConfirm,
} from "@/components/liquid-glass/glass-dialog";
import { toast } from "@/components/liquid-glass/glass-toast";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";
import { AccountAvatar } from "@/components/ui/account-avatar";

export default function SettingsPage() {
  const { user, isSignedIn, isLoaded } = useSafeUser();
  const { signOut } = useAuthActions();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [confirmClear] = useState(() => createConfirm());

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in");
    }
  }, [isLoaded, isSignedIn, router]);

  if (!isLoaded) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <FaIcon icon={faSpinner} spin className="h-6 w-6 text-muted" />
      </div>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  const handleSignOut = async () => {
    CacheStorage.remove(CACHE_KEYS.VIEWED);
    CacheStorage.remove(CACHE_KEYS.RECENT_SEARCHES);
    CacheStorage.remove(CACHE_KEYS.SWIPE_CACHE);
    CacheStorage.remove(CACHE_KEYS.WATCHLIST_PREVIEWS);

    await signOut();
    router.push("/");
    router.refresh();
  };

  const handleClearHistory = async () => {
    const ok = await confirmClear();
    if (!ok) return;
    clearRecentlyViewed();
    CacheStorage.remove(CACHE_KEYS.RECENT_SEARCHES);
    toast.success("Viewing & search history cleared");
  };

  return (
    <>
      <GlassDialog alert controller={confirmClear.controller}>
        <GlassDialogContent>
          <GlassDialogTitle>Clear Viewing History?</GlassDialogTitle>
          <GlassDialogDescription>
            This removes all recently viewed movies and recent search queries
            from this browser.
          </GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>Cancel</GlassDialogClose>
            <GlassDialogClose variant="destructive" value="confirm">
              Clear History
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>

      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-default">Settings</h1>
          <p className="text-sm text-muted mt-1">
            Manage your account and preferences
          </p>
        </div>

        {/* Account section */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Account
          </h2>
          <GlassCard
            material="clear"
            className="rounded-2xl overflow-hidden divide-y divide-[var(--border)]"
          >
            <div className="flex items-center gap-4 p-4">
              <AccountAvatar
                src={user?.imageUrl}
                name={user?.fullName || user?.email}
                className="h-12 w-12 text-base"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-default truncate">
                  {user?.fullName || "User"}
                </p>
                <p className="text-sm text-muted truncate">{user?.email}</p>
              </div>
            </div>

            <Link
              href="/profile"
              className="flex items-center justify-between p-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              <div className="flex items-center gap-3">
                <FaIcon icon={faUser} className="h-4 w-4 text-muted" />
                <span className="text-sm text-default">Profile & Taste</span>
              </div>
              <FaIcon icon={faChevronRight} className="h-3.5 w-3.5 text-faint" />
            </Link>

            <div className="p-4">
              <GlassButton
                type="button"
                size="sm"
                material="clear"
                onClick={handleSignOut}
                icon={<FaIcon icon={faRightFromBracket} className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />}
                iconPosition="start"
                className="min-h-10 text-red-600 dark:text-red-400"
              >
                Sign Out
              </GlassButton>
            </div>
          </GlassCard>
        </section>

        {/* Appearance & Preferences */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Appearance & Preferences
          </h2>
          <GlassCard
            material="clear"
            className="rounded-2xl overflow-hidden divide-y divide-[var(--border)]"
          >
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <FaIcon icon={faPalette} className="h-4 w-4 text-muted" />
                <div>
                  <span className="text-sm text-default block">Dark Mode</span>
                  <span className="text-xs text-muted">
                    Cinema dark theme with Liquid Glass
                  </span>
                </div>
              </div>
              <Switch
                checked={theme === "dark"}
                onChange={(checked) => setTheme(checked ? "dark" : "light")}
                label=""
                aria-label="Dark mode"
                size="sm"
              />
            </div>

            <Link
              href="/profile?tab=pref"
              className="flex items-center justify-between p-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              <div className="flex items-center gap-3">
                <FaIcon icon={faGlobe} className="h-4 w-4 text-muted" />
                <div>
                  <span className="text-sm text-default block">
                    Watching Preferences
                  </span>
                  <span className="text-xs text-muted">
                    Languages, runtimes, eras
                  </span>
                </div>
              </div>
              <FaIcon icon={faChevronRight} className="h-3.5 w-3.5 text-faint" />
            </Link>
          </GlassCard>
        </section>

        {/* Privacy & Data section */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Privacy & Data
          </h2>
          <GlassCard
            material="clear"
            className="rounded-2xl overflow-hidden divide-y divide-[var(--border)]"
          >
            <div className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <FaIcon icon={faClock} className="h-4 w-4 text-muted" />
                <div>
                  <span className="text-sm text-default block">
                    Clear Viewing History
                  </span>
                  <span className="text-xs text-muted">
                    Recently viewed movies and search history
                  </span>
                </div>
              </div>
              <GlassButton
                type="button"
                size="sm"
                material="clear"
                onClick={handleClearHistory}
                icon={<FaIcon icon={faTrash} className="h-3 w-3 text-red-500" />}
                iconPosition="start"
                className="shrink-0"
              >
                Clear
              </GlassButton>
            </div>

            <div className="flex items-center gap-3 p-4">
              <FaIcon icon={faShieldHalved} className="h-4 w-4 text-muted shrink-0" />
              <div>
                <span className="text-sm text-default block">Your Data</span>
                <span className="text-xs text-muted">
                  Viewing history is stored locally in your browser. Watchlist
                  and preferences are stored securely on our servers.
                </span>
              </div>
            </div>
          </GlassCard>
        </section>
      </div>
    </>
  );
}
