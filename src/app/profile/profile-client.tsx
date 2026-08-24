"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Settings2, History, Check, Save, Loader2, Heart, X } from "lucide-react";
import { updatePreferences } from "@/lib/actions";
import { posterUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

const RUNTIMES_OPTIONS = ["Under 90 Minutes", "Under 2 Hours", "Any length"];
const LANGUAGES_OPTIONS = ["English", "Hindi", "Korean", "Japanese", "Spanish", "International"];
const DECADES_OPTIONS = ["1980s", "1990s", "2000s", "2010s", "Modern Cinema"];

interface ProfileClientProps {
  profile: any;
  initialHistory: any[];
}

export function ProfileClient({ profile, initialHistory }: ProfileClientProps) {
  const [activeTab, setActiveTab] = useState<"taste" | "pref" | "history">("taste");
  const [runtimes, setRuntimes] = useState<string[]>(profile?.preferences?.runtimes || []);
  const [languages, setLanguages] = useState<string[]>(profile?.preferences?.languages || []);
  const [decades, setDecades] = useState<string[]>(profile?.preferences?.decades || []);
  const [isPending, startTransition] = useTransition();
  const [saveSuccess, setSaveSuccess] = useState(false);

  const tasteData = Object.entries(profile?.taste_profile || {}).map(([genre, pct]) => ({
    genre,
    pct: pct as number,
  })).sort((a, b) => b.pct - a.pct);

  const toggle = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val];

  const handleSavePreferences = () => {
    setSaveSuccess(false);
    startTransition(async () => {
      try {
        await updatePreferences({ runtimes, languages, decades });
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } catch (err) {
        console.error(err);
      }
    });
  };

  const tabs = [
    { id: "taste" as const, label: "Taste Profile", icon: Sparkles },
    { id: "pref" as const, label: "Preferences", icon: Settings2 },
    { id: "history" as const, label: "Swipe History", icon: History },
  ];

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-surface border border-default w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-all",
              activeTab === id
                ? "bg-accent text-accent-contrast shadow-soft"
                : "text-muted hover:text-default hover:bg-subtle"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Panels */}
      {activeTab === "taste" && (
        <div className="p-6 border border-default bg-surface rounded-xl space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-default">Your Taste Signature</h2>
            <p className="text-sm text-muted mt-1">
              Built from movies you&apos;ve liked in Swipe Mode.
            </p>
          </div>

          {tasteData.length > 0 ? (
            <div className="space-y-4 max-w-xl">
              {tasteData.map(({ genre, pct }) => (
                <div key={genre} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-default">{genre}</span>
                    <span className="text-muted">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-subtle rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 max-w-sm mx-auto">
              <Sparkles className="h-8 w-8 text-muted" />
              <div className="space-y-1">
                <h3 className="font-semibold text-default">No data yet</h3>
                <p className="text-sm text-muted">
                  Swipe on movies to start building your taste profile.
                </p>
              </div>
              <Link
                href="/swipe"
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-contrast text-sm font-semibold hover:opacity-90 transition-opacity active:scale-95"
              >
                Start Swiping
              </Link>
            </div>
          )}
        </div>
      )}

      {activeTab === "pref" && (
        <div className="p-6 border border-default bg-surface rounded-xl space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-semibold text-default">Watching Preferences</h2>
              <p className="text-sm text-muted mt-1">Refine your recommendation filters.</p>
            </div>
            <button
              onClick={handleSavePreferences}
              disabled={isPending}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-sm font-semibold",
                saveSuccess
                  ? "bg-green-600 text-white"
                  : "bg-accent text-accent-contrast hover:opacity-90",
                "transition-all duration-200 active:scale-95"
              )}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : saveSuccess ? (
                <><Check className="h-4 w-4" /> Saved</>
              ) : (
                <><Save className="h-4 w-4" /> Save</>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "Runtimes", options: RUNTIMES_OPTIONS, selected: runtimes, toggle: (v: string) => setRuntimes(toggle(runtimes, v)) },
              { title: "Languages", options: LANGUAGES_OPTIONS, selected: languages, toggle: (v: string) => setLanguages(toggle(languages, v)) },
              { title: "Eras", options: DECADES_OPTIONS, selected: decades, toggle: (v: string) => setDecades(toggle(decades, v)) },
            ].map(({ title, options, selected, toggle: onToggle }) => (
              <div key={title} className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">{title}</h3>
                <div className="space-y-2">
                  {options.map((opt) => {
                    const isSelected = selected.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onToggle(opt)}
                        className={cn(
                          "flex items-center justify-between w-full px-3 py-2.5 rounded-lg border text-left text-sm font-medium transition-all",
                          isSelected
                            ? "border-accent bg-accent-soft text-accent"
                            : "border-default bg-surface hover:bg-subtle text-default"
                        )}
                      >
                        {opt}
                        {isSelected && <Check className="h-4 w-4 text-accent" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "history" && (
        <div className="p-6 border border-default bg-surface rounded-xl space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-default">Swipe History</h2>
            <p className="text-sm text-muted mt-1">Your past matches and passes.</p>
          </div>

          {initialHistory.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {initialHistory.map((swipe) => {
                const href = swipe.media_type === "tv" ? `/series/${swipe.media_id}` : `/movies/${swipe.media_id}`;
                return (
                  <div
                    key={swipe.id}
                    className="flex gap-3 p-3 rounded-xl border border-default bg-subtle/50 items-center justify-between"
                  >
                    <div className="flex gap-3 items-center min-w-0">
                      <div className="relative w-10 h-[60px] rounded-lg overflow-hidden flex-shrink-0 bg-subtle">
                        <Image
                          src={posterUrl(swipe.poster_path, "sm") || "/icons/icon-512.png"}
                          alt={swipe.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <Link href={href} className="text-sm font-medium text-default hover:text-accent truncate block transition-colors">
                          {swipe.title}
                        </Link>
                        <span className="text-xs text-muted capitalize block">
                          {swipe.media_type === "tv" ? "TV Series" : "Movie"}
                        </span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 ml-2">
                      {swipe.direction === "like" ? (
                        <div className="grid h-7 w-7 place-items-center rounded-full bg-green-500/10 text-green-500">
                          <Heart className="h-3.5 w-3.5 fill-current" />
                        </div>
                      ) : (
                        <div className="grid h-7 w-7 place-items-center rounded-full bg-subtle text-muted">
                          <X className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted py-10 text-center">No swipe history yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
