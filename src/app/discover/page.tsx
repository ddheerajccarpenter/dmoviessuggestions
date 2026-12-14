import type { Metadata } from "next";
import Link from "next/link";
import {
  faArrowRight,
  faBrain,
  faChampagneGlasses,
  faCompass,
  faEye,
  faFaceSmile,
  faFilm,
  faFire,
  faGlobe,
  faHeart,
  faHourglassHalf,
  faMoon,
  faMugHot,
  faStopwatch,
  faTv,
  faUser,
  faUsers,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import { DiscoverSearchCard } from "@/components/discover/discover-search-card";
import { GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";
import { LiquidReveal } from "@/components/ui/liquid-reveal";

const MOODS = [
  { name: "Mind Blowing", icon: faWandMagicSparkles },
  { name: "Emotional", icon: faHeart },
  { name: "Feel Good", icon: faFaceSmile },
  { name: "Dark", icon: faMoon },
  { name: "Suspenseful", icon: faEye },
  { name: "Intense", icon: faFire },
  { name: "Thought Provoking", icon: faBrain },
  { name: "Funny", icon: faMugHot },
];

const SITUATIONS = [
  { name: "Date Night", icon: faChampagneGlasses, param: "Date Night" },
  { name: "Family Night", icon: faUsers, param: "Family Night" },
  { name: "Solo Watching", icon: faUser, param: "Solo Watching" },
  { name: "Friends Gathering", icon: faUsers, param: "Friends Gathering" },
  { name: "Late Night Movies", icon: faMoon, param: "Late Night Movies" },
];

const RUNTIMES = [
  { name: "Under 90 min", icon: faStopwatch, param: "90" },
  { name: "Under 2 hours", icon: faHourglassHalf, param: "120" },
  { name: "Long Epics", icon: faCompass, param: "180" },
  { name: "Binge-worthy Series", icon: faTv, param: "series" },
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

export const metadata: Metadata = {
  title: "Discover",
};

export default function DiscoverPage() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-12">
      {/* Page Header + Quick Launch */}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-default sm:text-3xl">
            Discover
          </h1>
          <p className="text-sm text-muted mt-1 max-w-md">
            Browse films and series by mood, situation, runtime, or era.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/watch-tonight" className="group block focus-ring rounded-3xl">
            <GlassCard
              material="clear"
              className="flex h-full items-center justify-between gap-3 p-4 sm:p-5 rounded-3xl transition-transform duration-200 group-hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <GlassPill material="tinted" className="h-11 w-11 rounded-2xl bg-accent-soft text-accent shrink-0">
                  <FaIcon icon={faWandMagicSparkles} className="h-4 w-4" />
                </GlassPill>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-default group-hover:text-accent transition-colors">
                    Watch Tonight
                  </p>
                    <p className="text-xs leading-relaxed text-muted">
                      Answer 5 questions for tonight’s pick.
                    </p>
                </div>
              </div>
              <FaIcon
                icon={faArrowRight}
                className="h-3.5 w-3.5 text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-[transform,color] duration-150 ease-out"
              />
            </GlassCard>
          </Link>

          <DiscoverSearchCard />
        </div>
      </div>

      {/* Mood */}
      <LiquidReveal>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-default">
          How are you feeling?
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {MOODS.map((mood) => (
            <Link
              key={mood.name}
              href={`/search?mood=${encodeURIComponent(mood.name)}`}
              className="group block focus-ring rounded-2xl"
            >
              <GlassCard
                material="clear"
                className="flex flex-col items-center justify-center gap-2.5 p-5 text-center rounded-2xl transition-transform duration-200 group-hover:-translate-y-0.5"
              >
                <FaIcon
                  icon={mood.icon}
                  className="h-5 w-5 text-muted group-hover:text-accent transition-colors"
                />
                <span className="text-sm font-medium text-default group-hover:text-accent transition-colors">
                  {mood.name}
                </span>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>
      </LiquidReveal>

      {/* Situation */}
      <LiquidReveal>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-default">
          What&apos;s the situation?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {SITUATIONS.map((sit) => (
            <Link
              key={sit.name}
              href={`/search?situation=${encodeURIComponent(sit.param)}`}
              className="group block focus-ring rounded-2xl"
            >
              <GlassCard
                material="clear"
                className="flex items-center gap-3 p-4 rounded-2xl transition-transform duration-200 group-hover:-translate-y-0.5"
              >
                <GlassPill material="clear" tint={0.65} className="h-9 w-9 rounded-lg group-hover:bg-accent-soft transition-colors shrink-0">
                  <FaIcon
                    icon={sit.icon}
                    className="h-3.5 w-3.5 text-muted group-hover:text-accent transition-colors"
                  />
                </GlassPill>
                <span className="text-sm font-medium text-default group-hover:text-accent transition-colors">
                  {sit.name}
                </span>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>
      </LiquidReveal>

      {/* Runtime & Era */}
      <LiquidReveal>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-default">How much time?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RUNTIMES.map((run) => (
              <Link
                key={run.name}
                href={`/search?runtime=${encodeURIComponent(run.param)}`}
                className="group block focus-ring rounded-2xl"
              >
                <GlassCard
                  material="clear"
                  className="flex items-center gap-3 p-4 rounded-2xl transition-transform duration-200 group-hover:-translate-y-0.5"
                >
                  <GlassPill material="clear" tint={0.65} className="h-9 w-9 rounded-lg group-hover:bg-accent-soft transition-colors shrink-0">
                    <FaIcon
                      icon={run.icon}
                      className="h-3.5 w-3.5 text-muted group-hover:text-accent transition-colors"
                    />
                  </GlassPill>
                  <span className="text-sm font-medium text-default group-hover:text-accent transition-colors">
                    {run.name}
                  </span>
                </GlassCard>
              </Link>
            ))}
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
                  <GlassPill material="clear" tint={0.65} className="h-9 w-9 rounded-lg group-hover:bg-accent-soft transition-colors shrink-0">
                    <FaIcon
                      icon={faFilm}
                      className="h-3.5 w-3.5 text-muted group-hover:text-accent transition-colors"
                    />
                  </GlassPill>
                  <span className="text-sm font-medium text-default group-hover:text-accent transition-colors">
                    {era.name}
                  </span>
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>
      </div>
      </LiquidReveal>

      {/* Language */}
      <LiquidReveal>
      <section className="space-y-4 pb-4">
        <h2 className="text-lg font-semibold text-default">
          Language &amp; Region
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
                <FaIcon
                  icon={faGlobe}
                  className="h-4 w-4 text-muted group-hover:text-accent transition-colors"
                />
                <span className="text-xs font-medium text-default group-hover:text-accent transition-colors">
                  {lang.name}
                </span>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>
      </LiquidReveal>
    </div>
  );
}
