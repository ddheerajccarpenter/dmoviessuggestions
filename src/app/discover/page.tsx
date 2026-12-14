import Link from "next/link";
import {
  Sparkles,
  Heart,
  Smile,
  Moon,
  Eye,
  Flame,
  Brain,
  Coffee,
  GlassWater,
  Users,
  User,
  Hourglass,
  Timer,
  Tv,
  Film,
  Globe,
  Compass,
} from "lucide-react";
import { GlassCard } from "@/components/liquid-glass";

const MOODS = [
  { name: "Mind Blowing", icon: Sparkles },
  { name: "Emotional", icon: Heart },
  { name: "Feel Good", icon: Smile },
  { name: "Dark", icon: Moon },
  { name: "Suspenseful", icon: Eye },
  { name: "Intense", icon: Flame },
  { name: "Thought Provoking", icon: Brain },
  { name: "Funny", icon: Coffee },
];

const SITUATIONS = [
  { name: "Date Night", icon: GlassWater, param: "Date Night" },
  { name: "Family Night", icon: Users, param: "Family Night" },
  { name: "Solo Watching", icon: User, param: "Solo Watching" },
  { name: "Friends Gathering", icon: Users, param: "Friends Gathering" },
  { name: "Late Night Movies", icon: Moon, param: "Late Night Movies" },
];

const RUNTIMES = [
  { name: "Under 90 min", icon: Timer, param: "90" },
  { name: "Under 2 hours", icon: Hourglass, param: "120" },
  { name: "Long Epics", icon: Compass, param: "180" },
  { name: "Binge-worthy Series", icon: Tv, param: "series" },
];

const ERAS = [
  { name: "1980s", param: "1980" },
  { name: "1990s", param: "1990" },
  { name: "2000s", param: "2000" },
  { name: "2010s", param: "2010" },
  { name: "Modern Cinema", param: "modern" },
];

const LANGUAGES = [
  { name: "English", code: "en" },
  { name: "Hindi", code: "hi" },
  { name: "Korean", code: "ko" },
  { name: "Japanese", code: "ja" },
  { name: "Spanish", code: "es" },
  { name: "International", code: "intl" },
];

export default function DiscoverPage() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-12">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-default sm:text-3xl">
          Discover
        </h1>
        <p className="text-sm text-muted mt-1 max-w-md">
          Browse films and series by mood, situation, runtime, or era.
        </p>
      </div>

      {/* Mood */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-default">
          How are you feeling?
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {MOODS.map((mood) => {
            const Icon = mood.icon;
            return (
              <Link
                key={mood.name}
                href={`/search?mood=${encodeURIComponent(mood.name)}`}
                className="group block focus-ring rounded-2xl"
              >
                <GlassCard
                  material="clear"
                  className="flex flex-col items-center justify-center gap-2.5 p-5 text-center rounded-2xl transition-transform duration-200 group-hover:-translate-y-0.5"
                >
                  <Icon
                    className="h-6 w-6 text-muted group-hover:text-accent transition-colors"
                    strokeWidth={1.5}
                  />
                  <span className="text-sm font-medium text-default group-hover:text-accent transition-colors">
                    {mood.name}
                  </span>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Situation */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-default">
          What&apos;s the situation?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {SITUATIONS.map((sit) => {
            const Icon = sit.icon;
            return (
              <Link
                key={sit.name}
                href={`/search?situation=${encodeURIComponent(sit.param)}`}
                className="group block focus-ring rounded-2xl"
              >
                <GlassCard
                  material="clear"
                  className="flex items-center gap-3 p-4 rounded-2xl transition-transform duration-200 group-hover:-translate-y-0.5"
                >
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-subtle group-hover:bg-accent-soft transition-colors shrink-0">
                    <Icon className="h-4 w-4 text-muted group-hover:text-accent transition-colors" />
                  </div>
                  <span className="text-sm font-medium text-default group-hover:text-accent transition-colors">
                    {sit.name}
                  </span>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Runtime & Era */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-default">How much time?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RUNTIMES.map((run) => {
              const Icon = run.icon;
              return (
                <Link
                  key={run.name}
                  href={`/search?runtime=${encodeURIComponent(run.param)}`}
                  className="group block focus-ring rounded-2xl"
                >
                  <GlassCard
                    material="clear"
                    className="flex items-center gap-3 p-4 rounded-2xl transition-transform duration-200 group-hover:-translate-y-0.5"
                  >
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-subtle group-hover:bg-accent-soft transition-colors shrink-0">
                      <Icon className="h-4 w-4 text-muted group-hover:text-accent transition-colors" />
                    </div>
                    <span className="text-sm font-medium text-default group-hover:text-accent transition-colors">
                      {run.name}
                    </span>
                  </GlassCard>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-default">Choose an era</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ERAS.map((era) => (
              <Link
                key={era.name}
                href={`/search?decade=${encodeURIComponent(era.param)}`}
                className="group block focus-ring rounded-2xl"
              >
                <GlassCard
                  material="clear"
                  className="flex items-center gap-3 p-4 rounded-2xl transition-transform duration-200 group-hover:-translate-y-0.5"
                >
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-subtle group-hover:bg-accent-soft transition-colors shrink-0">
                    <Film className="h-4 w-4 text-muted group-hover:text-accent transition-colors" />
                  </div>
                  <span className="text-sm font-medium text-default group-hover:text-accent transition-colors">
                    {era.name}
                  </span>
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Language */}
      <section className="space-y-4 pb-4">
        <h2 className="text-lg font-semibold text-default">
          Language & Region
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {LANGUAGES.map((lang) => (
            <Link
              key={lang.name}
              href={`/search?language=${encodeURIComponent(lang.code)}`}
              className="group block focus-ring rounded-2xl"
            >
              <GlassCard
                material="clear"
                className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl text-center transition-transform duration-200 group-hover:-translate-y-0.5"
              >
                <Globe className="h-4 w-4 text-muted group-hover:text-accent transition-colors" />
                <span className="text-xs font-medium text-default group-hover:text-accent transition-colors">
                  {lang.name}
                </span>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
