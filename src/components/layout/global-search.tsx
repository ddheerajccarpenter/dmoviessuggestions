"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  faArrowRight,
  faBookmark,
  faClock,
  faCompass,
  faEraser,
  faFilm,
  faFire,
  faLayerGroup,
  faMagnifyingGlass,
  faSpinner,
  faStar,
  faTv,
  faUsers,
  faWandMagicSparkles,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "@/lib/utils";
import { posterUrl } from "@/lib/image";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { GlassPill } from "@/components/ui/glass-pill";
import { FaIcon } from "@/components/ui/fa-icon";
import { useRecentSearches } from "@/hooks/use-recent-searches";

type SearchContextValue = {
  isOpen: boolean;
  defaultLayer: string | null;
  openSearch: (initialLayer?: string | null) => void;
  closeSearch: () => void;
};

const GlobalSearchContext = createContext<SearchContextValue>({
  isOpen: false,
  defaultLayer: null,
  openSearch: () => {},
  closeSearch: () => {},
});

export function useGlobalSearch() {
  return useContext(GlobalSearchContext);
}

type ApiSearchItem = {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  year: string | null;
  voteAverage: number | null;
  posterPath: string | null;
};

type ApiCollectionItem = {
  slug: string;
  name: string;
  description: string;
};

type SearchResultEntry = {
  value: string;
  label: string;
  description: string;
  posterPath?: string | null;
  rating?: number | null;
  badge?: string;
  keywords?: string[];
  icon: ReactNode;
};

const QUICK_ROUTES: SearchResultEntry[] = [
  {
    value: "route:/watch-tonight",
    label: "Watch Tonight Wizard",
    description: "5 quick questions to pick a title",
    keywords: ["wizard", "recommend", "pick", "help", "ai", "tonight"],
    badge: "Wizard",
    icon: <FaIcon icon={faWandMagicSparkles} className="size-4 text-accent" />,
  },
  {
    value: "route:/discover",
    label: "Discover by Mood & Era",
    description: "Moods, situations, runtimes, and decades",
    keywords: ["mood", "genre", "decade", "discover", "language"],
    badge: "Discover",
    icon: <FaIcon icon={faCompass} className="size-4 text-accent" />,
  },
  {
    value: "route:/swipe",
    label: "Swipe Mode",
    description: "Swipe through titles to refine your picks",
    keywords: ["swipe", "cards", "like", "taste"],
    badge: "Swipe",
    icon: <FaIcon icon={faFire} className="size-4 text-accent" />,
  },
  {
    value: "route:/rooms",
    label: "Watch Together Rooms",
    description: "Create or join a live room with friends",
    keywords: ["friends", "room", "vote", "party", "group"],
    badge: "Rooms",
    icon: <FaIcon icon={faUsers} className="size-4 text-accent" />,
  },
  {
    value: "route:/collections",
    label: "Curated Collections",
    description: "Hand-picked films & series by theme",
    keywords: ["nolan", "date night", "sci-fi", "collections", "curated"],
    badge: "Collections",
    icon: <FaIcon icon={faLayerGroup} className="size-4 text-accent" />,
  },
  {
    value: "route:/watchlist",
    label: "Your Watchlists",
    description: "Saved playlists & watch later",
    keywords: ["saved", "playlist", "bookmark", "watchlist"],
    badge: "Saved",
    icon: <FaIcon icon={faBookmark} className="size-4 text-accent" />,
  },
  {
    value: "mood:Mind Blowing",
    label: "Mind Blowing Movies",
    description: "Plot twists, cerebral thrillers & sci-fi",
    keywords: ["inception", "interstellar", "twist", "smart"],
    badge: "Mood",
    icon: <FaIcon icon={faWandMagicSparkles} className="size-4 text-accent" />,
  },
  {
    value: "mood:Feel Good",
    label: "Feel Good Picks",
    description: "Warm, uplifting films & comfort shows",
    keywords: ["happy", "comedy", "comfort", "cozy"],
    badge: "Mood",
    icon: <FaIcon icon={faCompass} className="size-4 text-accent" />,
  },
  {
    value: "mood:Dark",
    label: "Dark & Gritty",
    description: "Noir thrillers, crime drama & tension",
    keywords: ["thriller", "crime", "mystery", "dark"],
    badge: "Mood",
    icon: <FaIcon icon={faCompass} className="size-4 text-accent" />,
  },
  {
    value: "situation:Date Night",
    label: "Date Night Ideas",
    description: "Great stories to share together tonight",
    keywords: ["romance", "date", "couple"],
    badge: "Situation",
    icon: <FaIcon icon={faUsers} className="size-4 text-accent" />,
  },
];

const SUGGESTION_CHIPS = [
  "Inception",
  "Interstellar",
  "90s sci-fi thriller",
  "Mind-bending mystery",
  "Feel good comedy",
];

type SearchScope = "all" | "movies" | "series" | "explore" | "ai";

const SCOPES: { value: SearchScope; label: string; icon: typeof faCompass }[] = [
  { value: "all", label: "All", icon: faCompass },
  { value: "movies", label: "Movies", icon: faFilm },
  { value: "series", label: "Series", icon: faTv },
  { value: "explore", label: "Guides", icon: faLayerGroup },
  { value: "ai", label: "AI Vibe", icon: faWandMagicSparkles },
];

type Matches = {
  query: string;
  items: ApiSearchItem[];
  collections: ApiCollectionItem[];
  failed?: boolean;
};

function useMatches(query: string) {
  const [matches, setMatches] = useState<Matches | null>(null);

  useEffect(() => {
    if (query.length < 2) {
      setMatches(null);
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const deadline = setTimeout(() => {
      controller.abort();
      setMatches({ query, items: [], collections: [], failed: true });
    }, 7000);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal,
        });
        if (!res.ok) throw new Error("Search fetch failed");
        const data = (await res.json()) as {
          items?: ApiSearchItem[];
          collections?: ApiCollectionItem[];
        };
        if (!signal.aborted) {
          setMatches({
            query,
            items: data.items ?? [],
            collections: data.collections ?? [],
          });
        }
      } catch {
        if (!signal.aborted) {
          setMatches({ query, items: [], collections: [], failed: true });
        }
      } finally {
        clearTimeout(deadline);
      }
    }, 180);

    return () => {
      clearTimeout(deadline);
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return matches?.query === query ? matches : null;
}

export function GlobalSearchProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [defaultLayer, setDefaultLayer] = useState<string | null>(null);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isOpen) {
      document.body.dataset.searchOpen = "true";
    } else {
      delete document.body.dataset.searchOpen;
    }
    return () => {
      delete document.body.dataset.searchOpen;
    };
  }, [isOpen]);

  const openSearch = useCallback((initialLayer: string | null = null) => {
    setDefaultLayer(initialLayer);
    setIsOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Global keyboard shortcuts: Cmd+K / Ctrl+K or `/` outside inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat || e.defaultPrevented) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }

      if (!isOpen && e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (
          tag === "input" ||
          tag === "textarea" ||
          tag === "select" ||
          target?.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        openSearch();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openSearch, isOpen]);

  const value = useMemo(
    () => ({ isOpen, defaultLayer, openSearch, closeSearch }),
    [isOpen, defaultLayer, openSearch, closeSearch]
  );

  return (
    <GlobalSearchContext.Provider value={value}>
      {children}
      {/* Subtle full-page blur backdrop beneath TopNav while searching */}
      {isOpen && (
        <div
          aria-hidden
          onClick={closeSearch}
          className="fixed inset-0 z-[55] bg-black/25 dark:bg-black/45 backdrop-blur-[6px] transition-opacity duration-150"
        />
      )}
    </GlobalSearchContext.Provider>
  );
}

/**
 * Search trigger + in-place Liquid Glass popup anchored cleanly inside TopNav's Search position.
 */
export function TopNavSearchSlot() {
  const { isOpen, defaultLayer, openSearch, closeSearch } = useGlobalSearch();
  const [shortcut, setShortcut] = useState("⌘K");
  const slotRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (
      typeof navigator !== "undefined" &&
      !/Mac|iPhone|iPad/.test(navigator.platform)
    ) {
      setShortcut("Ctrl K");
    }
  }, []);

  // Close when clicking outside the search slot
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (slotRef.current && !slotRef.current.contains(e.target as Node)) {
        closeSearch();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen, closeSearch]);

  const handleClose = useCallback(() => {
    closeSearch();
    requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  }, [closeSearch]);

  return (
    <div ref={slotRef} className="relative flex items-center">
      <GlassButton
        ref={triggerRef}
        type="button"
        size="sm"
        material="clear"
        aria-label="Open instant search"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => (isOpen ? handleClose() : openSearch())}
        className="h-11 w-11 px-0 sm:w-auto sm:px-3.5 rounded-full gap-2"
      >
        <FaIcon icon={faMagnifyingGlass} className="size-3.5" />
        <span className="hidden text-sm font-medium sm:inline">Search</span>
        <kbd className="hidden rounded-md border border-strong px-1.5 py-0.5 font-sans text-[11px] text-muted [@media(hover:hover)_and_(pointer:fine)]:inline-flex">
          {shortcut}
        </kbd>
      </GlassButton>

      {isOpen && (
        <SearchPopup
          key={defaultLayer || "all"}
          initialScope={(defaultLayer as SearchScope) || "all"}
          onClose={handleClose}
        />
      )}
    </div>
  );
}

function SearchPopup({
  initialScope,
  onClose,
}: {
  initialScope: SearchScope;
  onClose: () => void;
}) {
  const router = useRouter();
  const [scope, setScope] = useState<SearchScope>(initialScope);
  const [query, setQuery] = useState("");
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { searches, push, remove } = useRecentSearches();

  // Lock background scroll while popup is open without causing scrollbar width jump (DM-05)
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      const currentPad = parseFloat(getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${currentPad + scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, []);

  const term = query.trim();
  const matches = useMatches(scope === "ai" ? "" : term);
  const loading = scope !== "ai" && term.length >= 2 && !matches;

  // Focus input immediately on mount without scrolling the page
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Track visual viewport height so soft mobile keyboards never hide results
  useEffect(() => {
    const viewport = window.visualViewport;
    const el = popupRef.current;
    if (!viewport || !el) return;
    const resize = () => {
      el.style.setProperty("--visible-height", `${viewport.height}px`);
    };
    resize();
    viewport.addEventListener("resize", resize);
    return () => viewport.removeEventListener("resize", resize);
  }, []);

  const results = useMemo<SearchResultEntry[]>(() => {
    const out: SearchResultEntry[] = [];

    if (scope === "all" || scope === "movies" || scope === "series") {
      for (const item of matches?.items ?? []) {
        const isMovie = item.mediaType === "movie";
        if (scope === "movies" && !isMovie) continue;
        if (scope === "series" && isMovie) continue;
        out.push({
          value: `${item.mediaType}:${item.id}`,
          label: item.title,
          posterPath: item.posterPath,
          rating: item.voteAverage,
          badge: isMovie ? "Film" : "Series",
          description: [isMovie ? "Movie" : "TV Series", item.year]
            .filter(Boolean)
            .join(" · "),
          icon: <FaIcon icon={isMovie ? faFilm : faTv} className="size-4 text-accent" />,
        });
      }
    }

    if (scope === "explore" || (scope === "all" && term.length >= 2)) {
      const needle = term.toLowerCase();
      const filteredRoutes = needle
        ? QUICK_ROUTES.filter((entry) =>
            [entry.label, entry.description, ...(entry.keywords ?? [])].some((t) =>
              t.toLowerCase().includes(needle)
            )
          )
        : QUICK_ROUTES;
      out.push(...filteredRoutes);

      for (const col of matches?.collections ?? []) {
        out.push({
          value: `collection:${col.slug}`,
          label: col.name,
          description: col.description,
          badge: "Collection",
          icon: <FaIcon icon={faLayerGroup} className="size-4 text-accent" />,
        });
      }
    }

    if (term && (scope === "all" || scope === "ai")) {
      out.push({
        value: `search:${term}`,
        label: `Search “${term}” with AI`,
        description: "Full Gemini vibe recommendations & all matching titles",
        badge: "AI Search",
        icon: <FaIcon icon={faWandMagicSparkles} className="size-4 text-accent" />,
      });
    }

    return out;
  }, [matches, scope, term]);

  const activeIndex = useMemo(() => {
    if (!results.length) return 0;
    if (selectedValue) {
      const idx = results.findIndex((entry) => entry.value === selectedValue);
      if (idx !== -1) return idx;
    }
    return 0;
  }, [results, selectedValue]);

  // Reset highlighted option when query or filter changes so first match leads (DM-29)
  useEffect(() => {
    setSelectedValue(null);
  }, [term, scope]);

  // Keep active keyboard-selected result scrolled into view inside the listbox only
  useEffect(() => {
    const list = listRef.current;
    const el = document.getElementById(`search-opt-${activeIndex}`);
    if (!list || !el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < list.scrollTop) {
      list.scrollTop = top;
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }, [activeIndex]);

  const navigateAndClose = useCallback(
    (href: string, searchQueryToRecord?: string) => {
      if (searchQueryToRecord) push(searchQueryToRecord);
      onClose();
      router.push(href);
    },
    [push, onClose, router]
  );

  const handleAction = useCallback(
    (item: SearchResultEntry) => {
      const val = item.value;
      if (val.startsWith("movie:")) {
        navigateAndClose(`/movies/${val.slice(6)}`, item.label);
        return;
      }
      if (val.startsWith("tv:")) {
        navigateAndClose(`/series/${val.slice(3)}`, item.label);
        return;
      }
      if (val.startsWith("collection:")) {
        navigateAndClose(`/collections/${val.slice(11)}`);
        return;
      }
      if (val.startsWith("search:")) {
        const q = val.slice(7);
        navigateAndClose(`/search?q=${encodeURIComponent(q)}`, q);
        return;
      }
      if (val.startsWith("mood:")) {
        navigateAndClose(`/search?mood=${encodeURIComponent(val.slice(5))}`);
        return;
      }
      if (val.startsWith("situation:")) {
        navigateAndClose(`/search?situation=${encodeURIComponent(val.slice(10))}`);
        return;
      }
      if (val.startsWith("route:")) {
        navigateAndClose(val.slice(6));
      }
    },
    [navigateAndClose]
  );

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === "Escape") {
      e.preventDefault();
      if (query) {
        setQuery("");
      } else {
        onClose();
      }
      return;
    }

    if (e.key === "Backspace" && !query && scope !== "all") {
      e.preventDefault();
      setScope("all");
      return;
    }

    if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      const next = (activeIndex + 1) % results.length;
      setSelectedValue(results[next]?.value ?? null);
      return;
    }

    if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      const prev = (activeIndex - 1 + results.length) % results.length;
      setSelectedValue(results[prev]?.value ?? null);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (scope === "ai" && term) {
        navigateAndClose(`/search?q=${encodeURIComponent(term)}`, term);
        return;
      }
      if (loading && term) {
        navigateAndClose(`/search?q=${encodeURIComponent(term)}`, term);
        return;
      }
      const chosen = results[activeIndex] ?? results[0];
      if (chosen) {
        handleAction(chosen);
      } else if (term) {
        navigateAndClose(`/search?q=${encodeURIComponent(term)}`, term);
      }
    }
  };

  const showSuggestions = !term && scope !== "explore";
  const recent = searches.slice(0, 5);
  const popular = SUGGESTION_CHIPS.filter(
    (sample) => !recent.some((entry) => entry.toLowerCase() === sample.toLowerCase())
  );

  const statusText = matches?.failed
    ? "Quick results unavailable — press Enter for full search."
    : loading
      ? "Searching titles…"
      : !showSuggestions && results.length === 0
        ? term.length < 2
          ? "Type at least 2 characters, or choose an option above."
          : "No direct matches — press Enter to ask AI."
        : "";

  const onDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === "Escape") {
      e.preventDefault();
      if (query && document.activeElement === inputRef.current) {
        setQuery("");
      } else {
        onClose();
      }
      return;
    }

    if (e.key === "Tab" && popupRef.current) {
      const focusable = Array.from(
        popupRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      ref={popupRef}
      role="dialog"
      aria-modal="true"
      data-glass-skip=""
      aria-label="Instant search"
      onKeyDown={onDialogKeyDown}
      className="search-popup fixed inset-x-3 top-[calc(0.5rem+env(safe-area-inset-top))] sm:top-[calc(0.75rem+env(safe-area-inset-top))] md:inset-x-auto md:top-[-4px] md:right-0 md:absolute z-[70] md:w-[min(33rem,calc(100vw-14rem))] origin-top-right liquid-drop-in"
    >
      <GlassCard
        material="clear"
        tint={0.88}
        blur={16}
        className="flex flex-col max-h-[min(34rem,calc(var(--visible-height,100dvh)-env(safe-area-inset-top)-1.25rem))] rounded-[26px] border border-black/10 dark:border-white/18 shadow-elevated overflow-hidden"
      >
        {/* Top Input Row — sits in TopNav's own height */}
        <div className="flex shrink-0 items-center gap-2 border-b border-black/8 dark:border-white/10 px-3.5 sm:px-4 h-14 focus-within:bg-black/[0.02] dark:focus-within:bg-white/[0.03]">
          {loading ? (
            <FaIcon icon={faSpinner} spin className="size-4 text-accent shrink-0" />
          ) : (
            <FaIcon icon={faMagnifyingGlass} className="size-4 text-muted shrink-0" />
          )}

          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="instant-search-listbox"
            aria-activedescendant={
              results[activeIndex] ? `search-opt-${activeIndex}` : undefined
            }
            aria-label="Search movies, series, vibes, and moods"
            placeholder={
              scope === "ai"
                ? "Describe a vibe…"
                : "Search titles…"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            className="h-full min-w-0 flex-1 bg-transparent text-base sm:text-[15px] font-medium text-default outline-none placeholder:text-muted"
          />

          {query && (
            <GlassButton
              type="button"
              size="sm"
              material="clear"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus({ preventScroll: true });
              }}
              aria-label="Clear search query"
              className="relative h-10 w-10 px-0 rounded-full shrink-0 after:absolute after:-inset-0.5 after:content-['']"
            >
              <FaIcon icon={faEraser} className="size-3.5" />
            </GlassButton>
          )}

          <GlassButton
            type="button"
            size="sm"
            material="clear"
            onClick={onClose}
            aria-label="Close search"
            className="h-11 w-11 px-0 rounded-full shrink-0"
          >
            <FaIcon icon={faXmark} className="size-4" />
          </GlassButton>
        </div>

        {/* Filter Scopes Row */}
        <div
          className="scroll-rail flex shrink-0 items-center gap-1.5 overflow-x-auto scrollbar-none border-b border-black/8 dark:border-white/10 px-3 py-2"
          role="group"
          aria-label="Search filters"
        >
          {SCOPES.map(({ value, label, icon }) => {
            const selected = scope === value;
            return (
              <GlassButton
                key={value}
                type="button"
                size="sm"
                material={selected ? "tinted" : "clear"}
                aria-pressed={selected}
                onClick={() => {
                  setScope(selected && value !== "all" ? "all" : value);
                  inputRef.current?.focus({ preventScroll: true });
                }}
                icon={<FaIcon icon={icon} className="size-3" />}
                iconPosition="start"
                className={cn(
                  "h-8 shrink-0 rounded-full px-3 text-xs font-semibold",
                  selected && "bg-accent text-accent-contrast shadow-sm"
                )}
              >
                {label}
              </GlassButton>
            );
          })}
        </div>

        {/* Scrollable Body (Results + Empty Suggestions) */}
        <div
          ref={listRef}
          id="instant-search-listbox"
          role="listbox"
          aria-label="Search results"
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 space-y-1"
        >
          {showSuggestions && (
            <div className="space-y-4 p-2 sm:p-2.5">
              {recent.length > 0 && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <FaIcon icon={faClock} className="size-3" />
                    Recent
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {recent.map((entry) => (
                      <GlassPill
                        key={entry}
                        material="clear"
                        tint={0.62}
                        blur={8}
                        className="pl-1 pr-1 h-9 max-w-full gap-0.5"
                      >
                        <GlassButton
                          type="button"
                          size="sm"
                          material="clear"
                          onClick={() => {
                            if (scope === "movies" || scope === "series") {
                              setQuery(entry);
                              inputRef.current?.focus({ preventScroll: true });
                            } else {
                              navigateAndClose(
                                `/search?q=${encodeURIComponent(entry)}`,
                                entry
                              );
                            }
                          }}
                          className="h-7 px-2.5 text-xs font-medium max-w-[12rem] truncate"
                        >
                          {entry}
                        </GlassButton>
                        <GlassButton
                          type="button"
                          size="sm"
                          material="clear"
                          onClick={() => remove(entry)}
                          aria-label={`Remove ${entry}`}
                          className="relative size-7 px-0 rounded-full shrink-0 after:absolute after:-inset-1.5 after:content-['']"
                        >
                          <FaIcon icon={faXmark} className="size-2.5" />
                        </GlassButton>
                      </GlassPill>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Popular Prompts
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {popular.map((sample) => (
                    <GlassButton
                      key={sample}
                      type="button"
                      size="sm"
                      material="clear"
                      onClick={() => {
                        setQuery(sample);
                        inputRef.current?.focus({ preventScroll: true });
                      }}
                      className="h-8 rounded-full px-3 text-xs font-medium"
                    >
                      {sample}
                    </GlassButton>
                  ))}
                </div>
              </div>
            </div>
          )}

          {statusText && (
            <p role="status" className="px-3 py-3 text-xs text-muted">
              {statusText}
            </p>
          )}

          {results.map((item, idx) => {
            const thumb = item.posterPath ? posterUrl(item.posterPath, "sm") : null;
            const highlighted = idx === activeIndex;
            return (
              <button
                key={item.value}
                id={`search-opt-${idx}`}
                type="button"
                role="option"
                aria-selected={highlighted}
                onMouseEnter={() => setSelectedValue(item.value)}
                onClick={() => handleAction(item)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-left cursor-pointer transition-colors",
                  highlighted
                    ? "bg-[var(--accent-soft)]"
                    : "hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                )}
              >
                {thumb ? (
                  <div className="relative h-12 w-8 shrink-0 overflow-hidden rounded-lg bg-subtle ring-1 ring-black/10 dark:ring-white/15">
                    <Image
                      src={thumb}
                      alt={item.label}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-black/[0.05] dark:bg-white/[0.08]">
                    {item.icon}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-default leading-snug">
                    {item.label}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted mt-0.5 tabular-nums">
                    {item.description && (
                      <span className="truncate">{item.description}</span>
                    )}
                    {item.rating != null && item.rating > 0 && (
                      <span className="inline-flex items-center gap-1 text-amber-500 font-semibold shrink-0">
                        <FaIcon icon={faStar} className="size-2.5" />
                        {item.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>

                {item.badge && (
                  <span className="hidden sm:inline-flex shrink-0 rounded-full bg-black/[0.05] dark:bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-muted">
                    {item.badge}
                  </span>
                )}
                <FaIcon
                  icon={faArrowRight}
                  className={cn(
                    "size-3 shrink-0 transition-opacity",
                    highlighted ? "text-accent opacity-100" : "text-muted opacity-40"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Footer Shortcut Strip */}
        <div className="hidden sm:flex shrink-0 items-center justify-between border-t border-black/8 dark:border-white/10 px-4 py-2 text-[11px] text-muted">
          <span>↑↓ Navigate · Enter Open</span>
          <span>Esc Clear / Close</span>
        </div>
      </GlassCard>
    </div>
  );
}
