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
import { GlassActionButton, GlassButton, GlassCard } from "@/components/liquid-glass";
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
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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
    <div className="relative w-full max-w-2xl" ref={dropdownRef}>
      <form onSubmit={onSubmit} className="flex items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <GlassInput
            size="lg"
            type="text"
            start={<FaIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5 opacity-60" />}
            placeholder="Search by title, actor, genre, or mood..."
            value={value}
            onValueChange={(next) => {
              setValue(next);
              if (next === "" && initialValue !== "") {
                handleSearch("");
              }
            }}
            onFocus={() => setIsFocused(true)}
            clearLabel="Clear search"
            className="!w-full min-w-0"
          />
        </div>

        <GlassActionButton
          type="button"
          size="lg"
          material="tinted"
          className="bg-accent text-accent-contrast shrink-0"
          pendingLabel="Finding"
          successLabel="Found"
          resetAfter={900}
          icon={<FaIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5" />}
          disabled={isPending}
          onAction={() => handleSearch(value)}
        >
          Find
        </GlassActionButton>
      </form>

      {/* Recent Searches Dropdown */}
      {showDropdown && (
        <GlassCard
          material="clear"
          tint={0.78}
          blur={10}
          className="absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-elevated z-50 overflow-hidden fade-in-up"
        >
          <div className="px-4 py-2.5 border-b border-black/10 dark:border-white/10 text-xs font-medium text-muted">
            Recent Searches
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-[var(--border)]">
            {searches.map((s) => (
              <div
                key={s}
                className="group flex items-center justify-between px-4 py-2.5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                onClick={() => {
                  setValue(s);
                  handleSearch(s);
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FaIcon icon={faClock} className="h-3.5 w-3.5 text-muted shrink-0" />
                  <span className="text-sm text-default truncate">{s}</span>
                </div>
                <GlassButton
                  type="button"
                  size="sm"
                  material="clear"
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(s);
                  }}
                  className="h-7 w-7 px-0 rounded-full shrink-0"
                  aria-label={`Remove ${s}`}
                >
                  <FaIcon icon={faXmark} className="h-3 w-3" />
                </GlassButton>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
