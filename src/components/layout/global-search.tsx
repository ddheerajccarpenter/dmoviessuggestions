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
import { usePathname, useRouter } from "next/navigation";
import {
  faBookmark,
  faClock,
  faCompass,
  faFilm,
  faFire,
  faLayerGroup,
  faMagnifyingGlass,
  faTv,
  faUsers,
  faWandMagicSparkles,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import {
  GlassSearch,
  type GlassSearchItem,
  type GlassSearchLayer,
} from "@/components/liquid-glass/glass-search";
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

const QUICK_ROUTES: GlassSearchItem[] = [
  {
    value: "route:/watch-tonight",
    label: "Watch Tonight Wizard",
    description: "5 quick questions to pick a title",
    keywords: ["wizard", "recommend", "pick", "help", "ai", "tonight"],
    icon: <FaIcon icon={faWandMagicSparkles} className="h-4 w-4 text-accent" />,
  },
  {
    value: "route:/discover",
    label: "Discover by Mood & Era",
    description: "Moods, situations, runtimes, and decades",
    keywords: ["mood", "genre", "decade", "discover", "language"],
    icon: <FaIcon icon={faCompass} className="h-4 w-4 text-accent" />,
  },
  {
    value: "route:/swipe",
    label: "Swipe Mode",
    description: "Tinder-style deck to train your taste profile",
    keywords: ["swipe", "cards", "like", "taste"],
    icon: <FaIcon icon={faFire} className="h-4 w-4 text-accent" />,
  },
  {
    value: "route:/rooms",
    label: "Watch Together Rooms",
    description: "Create or join a live room with friends",
    keywords: ["friends", "room", "vote", "party", "group"],
    icon: <FaIcon icon={faUsers} className="h-4 w-4 text-accent" />,
  },
  {
    value: "route:/collections",
    label: "Curated Collections",
    description: "Hand-picked films & series by theme",
    keywords: ["nolan", "date night", "sci-fi", "collections", "curated"],
    icon: <FaIcon icon={faLayerGroup} className="h-4 w-4 text-accent" />,
  },
  {
    value: "route:/watchlist",
    label: "Your Watchlists",
    description: "Saved playlists & watch later",
    keywords: ["saved", "playlist", "bookmark", "watchlist"],
    icon: <FaIcon icon={faBookmark} className="h-4 w-4 text-accent" />,
  },
  {
    value: "mood:Mind Blowing",
    label: "Mind Blowing Movies",
    description: "Plot twists, cerebral thrillers & sci-fi",
    keywords: ["inception", "interstellar", "twist", "smart"],
  },
  {
    value: "mood:Feel Good",
    label: "Feel Good Picks",
    description: "Warm, uplifting films & comfort shows",
    keywords: ["happy", "comedy", "comfort", "cozy"],
  },
  {
    value: "mood:Dark",
    label: "Dark & Gritty",
    description: "Noir thrillers, crime drama & tension",
    keywords: ["thriller", "crime", "mystery", "dark"],
  },
  {
    value: "situation:Date Night",
    label: "Date Night Ideas",
    description: "Great stories to share together tonight",
    keywords: ["romance", "date", "couple"],
  },
];

const SUGGESTION_CHIPS = [
  "Inception",
  "Interstellar",
  "90s sci-fi thriller",
  "Mind-bending mystery",
  "Feel good comedy",
];

export function GlobalSearchProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [defaultLayer, setDefaultLayer] = useState<string | null>(null);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const openSearch = useCallback((initialLayer: string | null = null) => {
    setDefaultLayer(initialLayer);
    setIsOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Global keyboard shortcuts: Cmd+K / Ctrl+K or `/` outside form fields
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }

      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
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
  }, [openSearch]);

  const value = useMemo(
    () => ({ isOpen, defaultLayer, openSearch, closeSearch }),
    [isOpen, defaultLayer, openSearch, closeSearch]
  );

  return (
    <GlobalSearchContext.Provider value={value}>
      {children}
      {/* Subtle full-page blur veil behind TopNav while searching */}
      {isOpen && (
        <div
          aria-hidden
          onClick={closeSearch}
          className="fixed inset-0 z-40 bg-black/15 dark:bg-black/35 backdrop-blur-[6px] transition-opacity duration-200 animate-[glass-fade_.18s_ease-out]"
        />
      )}
    </GlobalSearchContext.Provider>
  );
}

/**
 * In-place pop-up Liquid Glass search anchored right inside TopNav at the Search button's position.
 */
export function TopNavSearchSlot() {
  const router = useRouter();
  const { isOpen, defaultLayer, openSearch, closeSearch } = useGlobalSearch();
  const [queryText, setQueryText] = useState("");
  const [activeLayer, setActiveLayer] = useState<string | null>(defaultLayer);
  const slotRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { searches, push } = useRecentSearches();

  useEffect(() => {
    setActiveLayer(defaultLayer);
  }, [defaultLayer]);

  // Autofocus the GlassSearch input when opened; reset text on close
  useEffect(() => {
    if (!isOpen) {
      setQueryText("");
      setActiveLayer(null);
      return;
    }
    const id = requestAnimationFrame(() => {
      const input = slotRef.current?.querySelector<HTMLInputElement>("input");
      input?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [isOpen]);

  // Escape closes if GlassSearch didn't already clear its query/layer
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        closeSearch();
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeSearch]);

  const navigateAndClose = useCallback(
    (href: string, searchQueryToRecord?: string) => {
      if (searchQueryToRecord) push(searchQueryToRecord);
      closeSearch();
      router.push(href);
    },
    [push, closeSearch, router]
  );

  const layers = useMemo<GlassSearchLayer[]>(
    () => [
      {
        value: "movies",
        label: "Movies",
        icon: <FaIcon icon={faFilm} className="h-4 w-4 text-accent" />,
        search: async (query, signal) => {
          const trimmed = query.trim();
          if (trimmed.length < 2) return [];
          const res = await fetch(
            `/api/search?q=${encodeURIComponent(trimmed)}&type=movie`,
            { signal }
          );
          if (!res.ok) return [];
          const data = (await res.json()) as { items?: ApiSearchItem[] };
          return (data.items || []).slice(0, 6).map((item) => ({
            value: `movie:${item.id}`,
            label: item.title,
            description: [
              item.year || "Movie",
              item.voteAverage && item.voteAverage > 0
                ? `${item.voteAverage.toFixed(1)} rating`
                : null,
            ]
              .filter(Boolean)
              .join(" · "),
          }));
        },
      },
      {
        value: "series",
        label: "Series",
        icon: <FaIcon icon={faTv} className="h-4 w-4 text-accent" />,
        search: async (query, signal) => {
          const trimmed = query.trim();
          if (trimmed.length < 2) return [];
          const res = await fetch(
            `/api/search?q=${encodeURIComponent(trimmed)}&type=tv`,
            { signal }
          );
          if (!res.ok) return [];
          const data = (await res.json()) as { items?: ApiSearchItem[] };
          return (data.items || []).slice(0, 5).map((item) => ({
            value: `tv:${item.id}`,
            label: item.title,
            description: [
              item.year || "TV Series",
              item.voteAverage && item.voteAverage > 0
                ? `${item.voteAverage.toFixed(1)} rating`
                : null,
            ]
              .filter(Boolean)
              .join(" · "),
          }));
        },
      },
      {
        value: "ai",
        label: "AI Vibe",
        icon: <FaIcon icon={faWandMagicSparkles} className="h-4 w-4 text-accent" />,
        search: async (query) => {
          const trimmed = query.trim();
          if (trimmed.length < 2) return [];
          return [
            {
              value: `search:${trimmed}`,
              label: `Search all & AI matches for "${trimmed}"`,
              description: "Ask Gemini AI + view all TMDB results",
              keywords: trimmed.split(/\s+/),
            },
          ];
        },
      },
      {
        value: "explore",
        label: "Quick Go",
        icon: <FaIcon icon={faCompass} className="h-4 w-4 text-muted" />,
        items: QUICK_ROUTES,
        search: async (query, signal) => {
          const trimmed = query.trim();
          if (trimmed.length < 2) return [];
          const res = await fetch(
            `/api/search?q=${encodeURIComponent(trimmed)}&type=collections`,
            { signal }
          );
          if (!res.ok) return [];
          const data = (await res.json()) as {
            collections?: ApiCollectionItem[];
          };
          return (data.collections || []).map((col) => ({
            value: `collection:${col.slug}`,
            label: col.name,
            description: col.description,
            icon: <FaIcon icon={faLayerGroup} className="h-4 w-4 text-accent" />,
          }));
        },
      },
    ],
    []
  );

  const handleAction = useCallback(
    (item: GlassSearchItem) => {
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
        const mood = val.slice(5);
        navigateAndClose(`/search?mood=${encodeURIComponent(mood)}`);
        return;
      }
      if (val.startsWith("situation:")) {
        const situation = val.slice(10);
        navigateAndClose(`/search?situation=${encodeURIComponent(situation)}`);
        return;
      }
      if (val.startsWith("route:")) {
        navigateAndClose(val.slice(6));
      }
    },
    [navigateAndClose]
  );

  return (
    <div ref={slotRef} className="relative flex items-center">
      <GlassButton
        ref={triggerRef}
        type="button"
        size="sm"
        material="clear"
        onClick={() => (isOpen ? closeSearch() : openSearch())}
        aria-expanded={isOpen}
        aria-label="Open instant search"
        className="h-9 sm:w-auto w-9 px-0 sm:px-3.5 rounded-full gap-2"
      >
        <FaIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" />
        <span className="hidden sm:inline text-xs font-medium text-muted">
          Search
        </span>
        <kbd className="hidden md:inline-flex items-center rounded-md border border-black/10 dark:border-white/15 px-1.5 py-0.5 text-[10px] font-mono text-muted">
          ⌘K
        </kbd>
      </GlassButton>

      {/* Anchored in-place Liquid Glass popup (at exact Search position on sm+, top row on mobile) */}
      {isOpen && (
        <div
          className="fixed inset-x-3 top-[calc(0.5rem+env(safe-area-inset-top))] sm:inset-x-auto sm:absolute sm:-top-1.5 sm:right-0 z-[70] sm:w-[min(30rem,calc(100vw-11rem))] lg:w-[32rem] origin-top-right space-y-2.5 liquid-drop-in"
          role="dialog"
          aria-label="Instant search"
        >
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <GlassSearch
                key={`search-${defaultLayer || "all"}`}
                label="Search movies, series, and moods"
                placeholder="Search movies, series, vibes, or moods..."
                layers={layers}
                defaultLayer={defaultLayer}
                onLayerChange={setActiveLayer}
                arrive
                tempo="quick"
                layersAfter={800}
                onQueryChange={setQueryText}
                onAction={handleAction}
                empty="No matching titles — try AI Vibe or another keyword."
                className="w-full"
              />
            </div>

            <GlassButton
              type="button"
              size="sm"
              material="clear"
              onClick={closeSearch}
              aria-label="Close search"
              className="h-12 w-12 px-0 rounded-full shrink-0"
            >
              <FaIcon icon={faXmark} className="h-4 w-4" />
            </GlassButton>
          </div>

          {queryText.trim() === "" && activeLayer === null && (
            <GlassCard
              material="clear"
              tint={0.8}
              blur={14}
              className="rounded-3xl p-4 space-y-3 border border-black/10 dark:border-white/15 shadow-elevated"
            >
              {searches.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                    <FaIcon icon={faClock} className="h-3 w-3" />
                    Recent
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {searches.slice(0, 5).map((term) => (
                      <GlassButton
                        key={term}
                        type="button"
                        size="sm"
                        material="clear"
                        onClick={() =>
                          navigateAndClose(
                            `/search?q=${encodeURIComponent(term)}`,
                            term
                          )
                        }
                        className="h-7 px-3 text-xs rounded-full"
                      >
                        {term}
                      </GlassButton>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Popular Prompts
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTION_CHIPS.map((sample) => (
                    <GlassButton
                      key={sample}
                      type="button"
                      size="sm"
                      material="clear"
                      onClick={() =>
                        navigateAndClose(
                          `/search?q=${encodeURIComponent(sample)}`,
                          sample
                        )
                      }
                      className="h-7 px-3 text-xs rounded-full"
                    >
                      {sample}
                    </GlassButton>
                  ))}
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
}
