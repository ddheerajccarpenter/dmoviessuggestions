"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  faCalendar,
  faCheck,
  faChevronLeft,
  faChevronRight,
  faRotateLeft,
  faStar,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import { getWatchTonightRecommendations } from "@/lib/actions";
import { posterUrl } from "@/lib/image";
import { WatchlistButton } from "@/components/movie/watchlist-button";
import {
  GlassButton,
  GlassCard,
} from "@/components/liquid-glass";
import { GlassPill } from "@/components/ui/glass-pill";
import { toast } from "@/components/liquid-glass/glass-toast";
import { FaIcon } from "@/components/ui/fa-icon";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: "mood",
    title: "What is the vibe tonight?",
    options: [
      "Mind Blowing",
      "Feel Good",
      "Emotional",
      "Suspenseful",
      "Dark",
      "Intense",
    ],
  },
  {
    id: "type",
    title: "What format are you looking for?",
    options: ["Movie", "Series"],
  },
  {
    id: "language",
    title: "Preferred Language?",
    options: ["English", "Hindi", "Korean", "Japanese", "intl"],
    labels: { intl: "International" } as Record<string, string>,
  },
  {
    id: "runtime",
    title: "How much time do you have?",
    options: ["Under 90 Minutes", "Under 2 Hours", "Any length"],
  },
  {
    id: "group",
    title: "Who are you watching with?",
    options: ["Solo", "Date Night", "Family", "Friends"],
  },
];

export default function WatchTonightPage() {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const [results, setResults] = useState<any[] | null>(null);

  const currentStep = STEPS[stepIndex];

  const lastAnswer = useRef(-Infinity);
  const handleNext = (val: string) => {
    if (isPending || performance.now() - lastAnswer.current < 160) return;
    lastAnswer.current = performance.now();
    const updatedAnswers = { ...answers, [currentStep.id]: val };
    if (val !== answers[currentStep.id]) {
      for (const later of STEPS.slice(stepIndex + 1)) delete updatedAnswers[later.id];
    }
    setAnswers(updatedAnswers);

    let nextIndex = stepIndex + 1;
    if (currentStep.id === "type" && val === "Series") {
      nextIndex = STEPS.findIndex((s) => s.id === "language");
    }

    if (nextIndex < STEPS.length) {
      setStepIndex(nextIndex);
    } else {
      handleSubmit(updatedAnswers);
    }
  };

  const handlePrev = () => {
    let prevIndex = stepIndex - 1;
    if (currentStep.id === "language" && answers?.type === "Series") {
      prevIndex = STEPS.findIndex((s) => s.id === "type");
    }
    if (prevIndex >= 0) {
      setStepIndex(prevIndex);
    }
  };

  const handleSubmit = (finalAnswers: Record<string, string>) => {
    startTransition(async () => {
      try {
        const recs = await getWatchTonightRecommendations({
          mood: finalAnswers.mood || "Feel Good",
          type: finalAnswers.type || "Movie",
          language: finalAnswers.language || "English",
          runtime: finalAnswers.runtime || "Any length",
          group: finalAnswers.group || "Solo",
        });
        setResults(recs);
      } catch (err) {
        console.error(err);
        toast.error("Could not generate recommendations. Please try again.");
      }
    });
  };

  const resetForm = () => {
    setAnswers({});
    setStepIndex(0);
    setResults(null);
  };

  const progressPercent = Math.round(((stepIndex + 1) / STEPS.length) * 100);

  if (isPending) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center p-6 text-center">
        <GlassCard
          material="clear"
          className="p-8 rounded-3xl max-w-sm w-full space-y-5 flex flex-col items-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="text-accent motion-reduce:animate-pulse"
          >
            <FaIcon icon={faWandMagicSparkles} className="h-9 w-9" />
          </motion.div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-default">
              Finding your match…
            </h2>
            <p className="text-sm text-muted">
              Analyzing moods, genres, and matching compatibility with Gemini AI.
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (results) {
    const topMatch = results[0];
    const runnerUps = results.slice(1);

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-10">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-default sm:text-3xl">
              Tonight&apos;s Match
            </h1>
            <p className="text-sm text-muted mt-1">
              AI-curated recommendations tailored to your vibe.
            </p>
          </div>
          <GlassButton
            onClick={resetForm}
            size="sm"
            material="clear"
            icon={<FaIcon icon={faRotateLeft} className="h-3.5 w-3.5" />}
            iconPosition="start"
          >
            Try Again
          </GlassButton>
        </div>

        {topMatch ? (
          <GlassCard
            material="clear"
            className="p-6 sm:p-8 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-8 items-start"
          >
            {/* Poster Card */}
            <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden shadow-elevated border border-default">
              <Image
                src={
                  posterUrl(topMatch.posterPath, "lg") || "/icons/icon-512.png"
                }
                alt={topMatch.title}
                fill
                className="object-cover"
              />
              <GlassPill
                material="tinted"
                className="absolute top-3 right-3 bg-amber-500 text-black text-xs font-bold px-3 py-1 shadow-sm"
              >
                {topMatch.matchScore}% Match
              </GlassPill>
            </div>

            {/* Movie Info */}
            <div className="md:col-span-2 space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-default tracking-tight">
                  {topMatch.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted font-medium">
                  {topMatch.voteAverage != null && (
                    <span className="flex items-center gap-1">
                      <FaIcon icon={faStar} className="h-3.5 w-3.5 text-amber-400" />
                      <span className="text-default font-semibold">
                        {topMatch.voteAverage.toFixed(1)}
                      </span>
                    </span>
                  )}
                  {topMatch.year && (
                    <span className="flex items-center gap-1">
                      <FaIcon icon={faCalendar} className="h-3.5 w-3.5" />
                      {topMatch.year}
                    </span>
                  )}
                </div>
              </div>

              {/* AI reasoning */}
              <GlassCard
                material="tinted"
                className="p-4 rounded-2xl bg-accent-soft space-y-1.5"
              >
                <h4 className="text-xs font-semibold text-accent flex items-center gap-1.5">
                  <FaIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5" /> Why we
                  picked this for you
                </h4>
                <p className="text-sm leading-relaxed text-soft italic">
                  &ldquo;{topMatch.reasoning}&rdquo;
                </p>
              </GlassCard>

              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-muted">Overview</h4>
                <p className="text-sm leading-relaxed text-soft">
                  {topMatch.overview}
                </p>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <WatchlistButton
                  mediaId={topMatch.id}
                  mediaType={topMatch.mediaType}
                  title={topMatch.title}
                  posterPath={topMatch.posterPath}
                  releaseDate={topMatch.releaseDate}
                  voteAverage={topMatch.voteAverage}
                />
                <GlassButton asChild material="clear">
                  <Link
                    href={
                      topMatch.mediaType === "tv"
                        ? `/series/${topMatch.id}`
                        : `/movies/${topMatch.id}`
                    }
                  >
                    View Details
                  </Link>
                </GlassButton>
              </div>
            </div>
          </GlassCard>
        ) : (
          <GlassCard
            material="clear"
            className="text-center py-12 px-6 rounded-3xl space-y-4 text-muted"
          >
            <p className="text-sm">
              No recommendations found. Try changing your filters.
            </p>
            <GlassButton
              onClick={resetForm}
              size="sm"
              material="tinted"
              className="bg-accent text-accent-contrast"
              icon={<FaIcon icon={faRotateLeft} className="h-3.5 w-3.5" />}
              iconPosition="start"
            >
              Try Again
            </GlassButton>
          </GlassCard>
        )}

        {/* Runner-Ups */}
        {runnerUps.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-default">
            <h3 className="text-base font-semibold text-default">
              Alternative Matches
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {runnerUps.map((movie) => (
                <GlassCard
                  key={`${movie.mediaType}-${movie.id}`}
                  material="clear"
                  className="flex gap-4 p-4 rounded-2xl"
                >
                  <div className="relative w-16 aspect-[2/3] rounded-lg overflow-hidden flex-shrink-0 bg-subtle">
                    <Image
                      src={
                        posterUrl(movie.posterPath, "sm") ||
                        "/icons/icon-512.png"
                      }
                      alt={movie.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-default truncate">
                          {movie.title}
                        </h4>
                        <GlassPill
                          material="tinted"
                          className="text-[11px] font-bold text-accent shrink-0 bg-accent-soft px-2.5 py-0.5"
                        >
                          {movie.matchScore}%
                        </GlassPill>
                      </div>
                      <p className="text-xs text-muted line-clamp-2 italic">
                        &ldquo;{movie.reasoning}&rdquo;
                      </p>
                    </div>
                    <GlassButton
                      asChild
                      size="sm"
                      material="clear"
                      className="mt-2 w-fit"
                    >
                      <Link
                        href={
                          movie.mediaType === "tv"
                            ? `/series/${movie.id}`
                            : `/movies/${movie.id}`
                        }
                      >
                        View details
                      </Link>
                    </GlassButton>
                  </div>
                </GlassCard>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-4 sm:px-6 sm:py-8 flex flex-col sm:min-h-[70dvh] justify-between">
      {/* Top Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Questionnaire</span>
          <span>
            Step {stepIndex + 1} of {STEPS.length}
          </span>
        </div>
        <div role="progressbar" aria-label="Questionnaire" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={stepIndex + 1} className="h-1.5 w-full bg-subtle rounded-full overflow-hidden">
          <motion.div
            className="h-full origin-left bg-accent rounded-full"
            initial={false}
            animate={{ scaleX: progressPercent / 100 }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Chosen Answers Chips */}
      {Object.keys(answers).length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-4">
          {Object.entries(answers).map(([k, v]) => (
            <GlassPill
              key={k}
              material="clear"
              tint={0.62}
              className="px-2.5 py-0.5 text-[11px] font-medium text-soft"
            >
              {v === "intl" ? "International" : v}
            </GlassPill>
          ))}
        </div>
      )}

      {/* Main wizard prompt */}
      <div className="my-4 sm:my-8 flex-1 flex flex-col justify-center">
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0.65, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
          >
            <GlassCard material="clear" className="p-4 sm:p-8 rounded-3xl space-y-4 sm:space-y-6">
              <h2 aria-live="polite" className="text-xl sm:text-3xl font-bold text-default leading-tight">
                {currentStep.title}
              </h2>

              <div className="grid grid-cols-1 gap-2 sm:gap-3">
                {currentStep.options.map((opt) => {
                  const isSelected = answers[currentStep.id] === opt;
                  const label = currentStep.labels
                    ? currentStep.labels[opt] || opt
                    : opt;

                  return (
                    <GlassButton
                      key={opt}
                      type="button"
                      size="lg"
                      material={isSelected ? "tinted" : "clear"}
                      onClick={() => handleNext(opt)}
                      icon={
                        isSelected ? (
                          <FaIcon icon={faCheck} className="h-3.5 w-3.5" />
                        ) : (
                          <FaIcon icon={faChevronRight} className="h-3.5 w-3.5 opacity-60" />
                        )
                      }
                      iconPosition="end"
                      className={cn(
                        "h-auto min-h-12 w-full justify-between rounded-2xl px-4 py-3 text-left whitespace-normal",
                        isSelected && "bg-accent text-accent-contrast"
                      )}
                    >
                      {label}
                    </GlassButton>
                  );
                })}
              </div>
            </GlassCard>
          </motion.div>
      </div>

      {/* Footer controls */}
      <div className="flex items-center justify-between pt-4 border-t border-default">
        <GlassButton
          onClick={handlePrev}
          disabled={stepIndex === 0}
          size="sm"
          material="clear"
          icon={<FaIcon icon={faChevronLeft} className="h-3.5 w-3.5" />}
          iconPosition="start"
          className={cn("min-h-11", stepIndex === 0 && "invisible")}
        >
          Back
        </GlassButton>
        {stepIndex > 0 && (
          <GlassButton
            type="button"
            size="sm"
            material="clear"
            onClick={resetForm}
            className="min-h-11"
            icon={<FaIcon icon={faRotateLeft} className="h-3 w-3" />}
            iconPosition="start"
          >
            Start Over
          </GlassButton>
        )}
      </div>
    </div>
  );
}
