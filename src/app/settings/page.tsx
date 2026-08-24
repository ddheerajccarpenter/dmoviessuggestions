"use client";

import { useState, useEffect } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  LogOut,
  Trash2,
  Clock,
  Globe,
  Shield,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CacheStorage, CACHE_KEYS } from "@/lib/cache";
import { clearRecentlyViewed } from "@/hooks/use-recently-viewed";

export default function SettingsPage() {
  const { user, isSignedIn, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const [clearConfirm, setClearConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in");
    }
  }, [isLoaded, isSignedIn, router]);

  if (!isLoaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted" />
      </div>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  const handleSignOut = async () => {
    // Clear all client state
    CacheStorage.remove(CACHE_KEYS.VIEWED);
    CacheStorage.remove(CACHE_KEYS.RECENT_SEARCHES);
    CacheStorage.remove(CACHE_KEYS.SWIPE_CACHE);
    CacheStorage.remove(CACHE_KEYS.WATCHLIST_PREVIEWS);

    await signOut();
    router.push("/");
  };

  const handleClearHistory = () => {
    if (clearConfirm) {
      clearRecentlyViewed();
      CacheStorage.remove(CACHE_KEYS.RECENT_SEARCHES);
      setCleared(true);
      setClearConfirm(false);
      setTimeout(() => setCleared(false), 3000);
    } else {
      setClearConfirm(true);
      setTimeout(() => setClearConfirm(false), 4000);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 space-y-8">
      {/* Page header */}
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
        <div className="rounded-xl border border-default bg-surface overflow-hidden divide-y divide-[var(--border)]">
          {/* Profile info */}
          <div className="flex items-center gap-4 p-4">
            {user?.imageUrl ? (
              <img
                src={user.imageUrl}
                alt=""
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="grid h-12 w-12 place-items-center rounded-full bg-subtle">
                <User className="h-5 w-5 text-muted" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-default truncate">
                {user?.fullName || "User"}
              </p>
              <p className="text-sm text-muted truncate">
                {user?.emailAddresses[0]?.emailAddress}
              </p>
            </div>
          </div>

          {/* Profile link */}
          <Link
            href="/profile"
            className="flex items-center justify-between p-4 hover:bg-surface-hover transition-colors"
          >
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-muted" />
              <span className="text-sm text-default">Profile & Taste</span>
            </div>
            <ChevronRight className="h-4 w-4 text-faint" />
          </Link>

          {/* Sign Out */}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 p-4 hover:bg-surface-hover transition-colors text-left"
          >
            <LogOut className="h-4 w-4 text-error" />
            <span className="text-sm text-error font-medium">Sign Out</span>
          </button>
        </div>
      </section>

      {/* Preferences section */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Preferences
        </h2>
        <div className="rounded-xl border border-default bg-surface overflow-hidden divide-y divide-[var(--border)]">
          <Link
            href="/profile"
            className="flex items-center justify-between p-4 hover:bg-surface-hover transition-colors"
          >
            <div className="flex items-center gap-3">
              <Globe className="h-4 w-4 text-muted" />
              <div>
                <span className="text-sm text-default block">Watching Preferences</span>
                <span className="text-xs text-muted">Languages, runtimes, eras</span>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-faint" />
          </Link>
        </div>
      </section>

      {/* Privacy & Data section */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Privacy & Data
        </h2>
        <div className="rounded-xl border border-default bg-surface overflow-hidden divide-y divide-[var(--border)]">
          {/* Clear viewing history */}
          <button
            type="button"
            onClick={handleClearHistory}
            className="flex w-full items-center justify-between p-4 hover:bg-surface-hover transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-muted" />
              <div>
                <span className="text-sm text-default block">
                  {cleared
                    ? "History Cleared"
                    : clearConfirm
                    ? "Tap again to confirm"
                    : "Clear Viewing History"}
                </span>
                <span className="text-xs text-muted">
                  Recently viewed movies and search history
                </span>
              </div>
            </div>
            {cleared ? (
              <span className="text-xs font-medium text-success">Done</span>
            ) : (
              <Trash2
                className={cn(
                  "h-4 w-4",
                  clearConfirm ? "text-error" : "text-faint"
                )}
              />
            )}
          </button>

          {/* Privacy info */}
          <div className="flex items-center gap-3 p-4">
            <Shield className="h-4 w-4 text-muted" />
            <div>
              <span className="text-sm text-default block">Your Data</span>
              <span className="text-xs text-muted">
                Viewing history is stored locally in your browser. 
                Watchlist and preferences are stored securely on our servers.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
