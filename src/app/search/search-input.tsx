"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, Sparkles, X, Clock } from "lucide-react";
import { useRecentSearches } from "@/hooks/use-recent-searches";
import { cn } from "@/lib/utils";

export function SearchInput({ initialValue = "" }: { initialValue?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);
  const [isPending, startTransition] = useTransition();
  const [isFocused, setIsFocused] = useState(false);
  
  const { searches, push, remove } = useRecentSearches();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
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
      <form onSubmit={onSubmit} className="relative flex items-center">
        <input
          type="text"
          placeholder="Search by title, actor, genre, or mood..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          className={cn(
            "w-full rounded-xl border border-default bg-surface py-3.5 pl-11 pr-28 text-sm text-default",
            "placeholder:text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent",
            "transition-all duration-150 shadow-soft"
          )}
        />
        <div className="absolute left-3.5 text-muted pointer-events-none">
          <Search className="h-4 w-4" />
        </div>
        <div className="absolute right-2 flex items-center gap-1.5">
          {value && (
            <button
              type="button"
              onClick={() => {
                setValue("");
                handleSearch("");
              }}
              className="text-muted hover:text-default p-1.5 rounded-lg hover:bg-surface-hover transition-colors"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="submit"
            disabled={isPending}
            className={cn(
              "flex items-center gap-1.5 h-8 px-3.5 text-xs font-semibold rounded-lg",
              "bg-accent text-accent-contrast hover:opacity-90 active:scale-95",
              "transition-all duration-150 shadow-soft"
            )}
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <>
                <Sparkles className="h-3 w-3" />
                Find
              </>
            )}
          </button>
        </div>
      </form>

      {/* Recent Searches Dropdown */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-default bg-elevated shadow-elevated z-50 overflow-hidden fade-in-up">
          <div className="px-3.5 py-2 border-b border-default text-xs font-medium text-muted">
            Recent Searches
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-[var(--border)]">
            {searches.map((s) => (
              <div
                key={s}
                className="group flex items-center justify-between px-3.5 py-2.5 hover:bg-surface-hover transition-colors cursor-pointer"
                onClick={() => {
                  setValue(s);
                  handleSearch(s);
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Clock className="h-3.5 w-3.5 text-muted shrink-0" />
                  <span className="text-sm text-default truncate">{s}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(s);
                  }}
                  className="p-1 text-muted hover:text-default rounded-md hover:bg-surface transition-colors"
                  aria-label={`Remove ${s}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
