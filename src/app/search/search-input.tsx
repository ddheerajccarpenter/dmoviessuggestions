"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  faClock,
  faMagnifyingGlass,
  faWandMagicSparkles,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useRecentSearches } from "@/hooks/use-recent-searches";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { FaIcon } from "@/components/ui/fa-icon";

export function SearchInput({ initialValue = "" }: { initialValue?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);
  const [isPending, startTransition] = useTransition();
  const [isFocused, setIsFocused] = useState(false);

  const { searches, push, remove } = useRecentSearches();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    function handleClickOutside(event: PointerEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    }
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  const handleSearch = (query: string) => {
    const trimmed = query.trim();
    if (trimmed) {
      push(trimmed);
      startTransition(() => {
        router.push(`/search?q=${encodeURIComponent(trimmed)}`);
      });
      setIsFocused(false);
    } else {
      startTransition(() => {
        router.push("/search");
      });
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(value);
  };

  const showDropdown = isFocused && searches.length > 0;

  return (
    <div
      className="relative w-full max-w-2xl"
      ref={dropdownRef}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && showDropdown) {
          event.preventDefault();
          dropdownRef.current?.querySelector("input")?.focus();
          setIsFocused(false);
        }
      }}
    >
      <form onSubmit={onSubmit} className="flex items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <GlassInput
            size="lg"
            type="text"
            start={<FaIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5 opacity-60" />}
            aria-label="Search by title, actor, genre, or mood"
            placeholder="Title or mood"
            enterKeyHint="search"
            value={value}
            onValueChange={(next) => {
              setValue(next);
              if (next === "" && initialValue !== "") {
                handleSearch("");
              }
            }}
            onFocus={() => setIsFocused(true)}
            onClick={() => setIsFocused(true)}
            clearLabel="Clear search"
            className="!w-full min-w-0"
          />
        </div>

        <GlassButton
          type="submit"
          size="lg"
          material="tinted"
          className="bg-accent text-accent-contrast shrink-0 px-4 sm:px-6"
          aria-busy={isPending}
          icon={<FaIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5" />}
          disabled={isPending}
        >
          {isPending ? "Finding…" : "Find"}
        </GlassButton>
      </form>

      {/* Recent Searches Dropdown */}
      {showDropdown && (
        <GlassCard
          material="clear"
          tint={0.78}
          blur={10}
          className="absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-elevated z-30 overflow-hidden fade-in-up"
        >
          <div className="px-4 py-2.5 border-b border-black/10 dark:border-white/10 text-xs font-medium text-muted">
            Recent Searches
          </div>
          <div className="max-h-56 overflow-y-auto overscroll-contain divide-y divide-[var(--border)]">
            {searches.map((s) => (
              <div key={s} className="flex items-center gap-1 px-2">
                <button
                  type="button"
                  className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl px-2 text-left hover:bg-[var(--accent-soft)]"
                  onClick={() => {
                    setValue(s);
                    handleSearch(s);
                  }}
                >
                  <FaIcon icon={faClock} className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <span className="truncate text-sm text-default">{s}</span>
                </button>
                <GlassButton
                  type="button"
                  size="sm"
                  material="clear"
                  onClick={() => remove(s)}
                  className="relative h-10 w-10 px-0 rounded-full shrink-0 after:absolute after:-inset-0.5 after:content-['']"
                  aria-label={`Remove ${s}`}
                >
                  <FaIcon icon={faXmark} className="size-3.5" />
                </GlassButton>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
