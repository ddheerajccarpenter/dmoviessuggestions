"use client";

import { setPageOption } from "@/lib/ui-state";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  faClockRotateLeft,
  faFloppyDisk,
  faHeart,
  faSliders,
  faWandMagicSparkles,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { updatePreferences } from "@/lib/actions";
import { posterUrl } from "@/lib/image";
import {
  GlassActionButton,
  GlassButton,
  GlassCard,
  GlassTabs,
} from "@/components/liquid-glass";
import { Checkbox } from "@/components/liquid-glass/controls/Checkbox";
import { toast } from "@/components/liquid-glass/glass-toast";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";

const RUNTIMES_OPTIONS = ["Under 90 Minutes", "Under 2 Hours", "Any length"];
const LANGUAGES_OPTIONS = [
  "English",
  "Hindi",
  "Korean",
  "Japanese",
  "Spanish",
  "International",
];
const DECADES_OPTIONS = [
  "1980s",
  "1990s",
  "2000s",
  "2010s",
  "Modern Cinema",
];

type ProfileTab = "taste" | "pref" | "history";

interface ProfileClientProps {
  profile: any;
  initialHistory: any[];
  initialTab?: ProfileTab;
}

export function ProfileClient({
  profile,
  initialHistory,
  initialTab = "taste",
}: ProfileClientProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [runtimes, setRuntimes] = useState<string[]>(
    profile?.preferences?.runtimes || []
  );
  const [languages, setLanguages] = useState<string[]>(
    profile?.preferences?.languages || []
  );
  const [decades, setDecades] = useState<string[]>(
    profile?.preferences?.decades || []
  );

  const tasteData = Object.entries(profile?.taste_profile || {})
    .map(([genre, pct]) => ({
      genre,
      pct: Math.min(100, Math.max(0, Number(pct) || 0)),
    }))
    .sort((a, b) => b.pct - a.pct);

  const toggle = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val];

  const toggleRuntime = (val: string) => {
    setRuntimes((prev) => {
      if (val === "Any length") {
        return prev.includes("Any length") ? [] : ["Any length"];
      }
      const next = prev.filter((item) => item !== "Any length");
      return next.includes(val) ? next.filter((v) => v !== val) : [...next, val];
    });
  };

  const handleSavePreferences = async () => {
    await updatePreferences({ runtimes, languages, decades });
    toast.success("Watching preferences saved");
  };

  return (
    <div className="min-w-0 max-w-full space-y-6">
      {/* Liquid Glass Segmented Tabs */}
      <div className="max-w-full overflow-hidden">
        <GlassTabs<ProfileTab>
          aria-label="Profile sections"
          value={activeTab}
          className="profile-tabs"
        onValueChange={tab => {
          setPageOption("tab", tab);
          setActiveTab(tab);
        }}
        size="md"
        options={[
          {
            value: "taste",
            label: "Taste Profile",
            icon: <FaIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5" />,
          },
          {
            value: "pref",
            label: "Preferences",
            icon: <FaIcon icon={faSliders} className="h-3.5 w-3.5" />,
          },
          {
            value: "history",
            label: "Swipe History",
            icon: <FaIcon icon={faClockRotateLeft} className="h-3.5 w-3.5" />,
          },
        ]}
        />
      </div>

      {/* Panels */}
      {activeTab === "taste" && (
        <GlassCard material="clear" className="min-w-0 max-w-full overflow-hidden p-5 sm:p-6 rounded-3xl space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-default">
              Your Taste Signature
            </h2>
            <p className="text-sm text-muted mt-1">
              Each bar shows the share of your liked titles that include that genre, so totals can exceed 100%.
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
                  <div className="h-2 w-full bg-subtle rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-[width] duration-300 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-4 max-w-sm mx-auto">
              <FaIcon icon={faWandMagicSparkles} className="h-7 w-7 text-muted" />
              <div className="space-y-1">
                <h3 className="font-semibold text-default">No data yet</h3>
                <p className="text-sm text-muted">
                  Swipe on movies to start building your taste profile.
                </p>
              </div>
              <GlassButton
                asChild
                material="tinted"
                className="bg-accent text-accent-contrast"
              >
                <Link href="/swipe">Start Swiping</Link>
              </GlassButton>
            </div>
          )}
        </GlassCard>
      )}

      {activeTab === "pref" && (
        <GlassCard material="clear" className="min-w-0 max-w-full overflow-hidden p-5 sm:p-6 rounded-3xl space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 min-w-0">
            <div>
              <h2 className="text-lg font-semibold text-default">
                Watching Preferences
              </h2>
              <p className="text-sm text-muted mt-1">
                Refine your recommendation filters.
              </p>
            </div>
            <GlassActionButton
              material="tinted"
              className="bg-accent text-accent-contrast"
              icon={<FaIcon icon={faFloppyDisk} className="h-3.5 w-3.5" />}
              pendingLabel="Saving"
              successLabel="Saved"
              errorLabel="Retry"
              resetAfter={2000}
              onAction={handleSavePreferences}
              onActionError={() => toast.error("Failed to save preferences")}
            >
              Save
            </GlassActionButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Runtimes",
                options: RUNTIMES_OPTIONS,
                selected: runtimes,
                toggleVal: toggleRuntime,
              },
              {
                title: "Languages",
                options: LANGUAGES_OPTIONS,
                selected: languages,
                toggleVal: (v: string) => setLanguages(toggle(languages, v)),
              },
              {
                title: "Eras",
                options: DECADES_OPTIONS,
                selected: decades,
                toggleVal: (v: string) => setDecades(toggle(decades, v)),
              },
            ].map(({ title, options, selected, toggleVal }) => (
              <div key={title} className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {title}
                </h3>
                <div className="space-y-2.5">
                  {options.map((opt) => (
                    <GlassCard
                      key={opt}
                      material="clear"
                      tint={0.55}
                      className="flex items-center rounded-xl px-3.5 py-2.5"
                    >
                      <Checkbox
                        checked={selected.includes(opt)}
                        onChange={() => toggleVal(opt)}
                        label={opt}
                        size="sm"
                        className="w-full"
                      />
                    </GlassCard>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {activeTab === "history" && (
        <GlassCard material="clear" className="min-w-0 max-w-full overflow-hidden p-5 sm:p-6 rounded-3xl space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-default">Swipe History</h2>
            <p className="text-sm text-muted mt-1">
              Your past matches and passes.
            </p>
          </div>

          {initialHistory.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {initialHistory.map((swipe) => {
                const href =
                  swipe.media_type === "tv"
                    ? `/series/${swipe.media_id}`
                    : `/movies/${swipe.media_id}`;
                return (
                  <GlassCard
                    key={swipe.id}
                    material="clear"
                    tint={0.55}
                    className="flex gap-3 p-3 rounded-2xl items-center justify-between"
                  >
                    <div className="flex gap-3 items-center min-w-0">
                      <div className="relative w-10 h-[60px] rounded-lg overflow-hidden flex-shrink-0 bg-subtle">
                        <Image
                          src={
                            posterUrl(swipe.poster_path, "sm") ||
                            "/icons/icon-512.png"
                          }
                          alt={swipe.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={href}
                          className="text-sm font-medium text-default hover:text-accent truncate block transition-colors"
                        >
                          {swipe.title}
                        </Link>
                        <span className="text-xs text-muted capitalize block">
                          {swipe.media_type === "tv" ? "TV Series" : "Movie"}
                        </span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 ml-2">
                      {swipe.direction === "like" ? (
                        <GlassPill material="tinted" className="h-7 w-7 bg-green-500/15 text-green-500">
                          <FaIcon icon={faHeart} className="h-3 w-3" />
                        </GlassPill>
                      ) : (
                        <GlassPill material="clear" tint={0.65} className="h-7 w-7 text-muted">
                          <FaIcon icon={faXmark} className="h-3 w-3" />
                        </GlassPill>
                      )}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted py-10 text-center">
              No swipe history yet.
            </p>
          )}
        </GlassCard>
      )}
    </div>
  );
}
