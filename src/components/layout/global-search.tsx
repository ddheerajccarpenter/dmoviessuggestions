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
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import {
  faBookmark,
  faClock,
  faCompass,
  faFilm,
  faFire,
  faLayerGroup,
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
  openSearch: (initialLayer?: string | null) => void;
  closeSearch: () => void;
};

const GlobalSearchContext = createContext<SearchContextValue>({
  isOpen: false,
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
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [defaultLayer, setDefaultLayer] = useState<string | null>(null);
  const [activeLayer, setActiveLayer] = useState<string | null>(null);
  const [queryText, setQueryText] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const { searches, push } = useRecentSearches();

  const openSearch = useCallback((initialLayer: string | null = null) => {
    setDefaultLayer(initialLayer);
    setActiveLayer(initialLayer);
    setQueryText("");
    setIsOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    setActiveLayer(null);
    setQueryText("");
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

  // Autofocus the GlassSearch input immediately when opened
  useEffect(() => {
    if (!isOpen) return;
    const id = requestAnimationFrame(() => {
      const input = containerRef.current?.querySelector<HTMLInputElement>(
        "input"
      );
      input?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [isOpen]);

  const navigateAndClose = useCallback(
    (href: string, searchQueryToRecord?: string) => {
      if (searchQueryToRecord) {
        push(searchQueryToRecord);
      }
      setIsOpen(false);
      setQueryText("");
      router.push(href);
    },
    [push, router]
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

  const value = useMemo(
    () => ({ isOpen, openSearch, closeSearch }),
    [isOpen, openSearch, closeSearch]
  );

  return (
    <GlobalSearchContext.Provider value={value}>
      {children}

      <Dialog open={isOpen} onOpenChange={setIsOpen} modal="trap-focus">
        <DialogBackdrop className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-md transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <DialogContent
          className="fixed inset-0 z-[71] flex flex-col items-center pt-[9vh] sm:pt-[13vh] px-4 outline-none pointer-events-none"
          aria-label="Instant search"
        >
          <div
            ref={containerRef}
            className="pointer-events-auto w-full max-w-xl space-y-4 transition-all duration-200"
          >
            <div className="flex items-center justify-between px-1">
              <DialogTitle className="text-xs font-semibold uppercase tracking-wider text-white/80 flex items-center gap-2">
                <FaIcon icon={faWandMagicSparkles} className="h-3.5 w-3.5 text-amber-300" />
                Instant Liquid Glass Search
              </DialogTitle>
              <DialogClose
                render={
                  <GlassButton
                    type="button"
                    size="sm"
                    material="clear"
                    className="h-8 w-8 px-0 rounded-full text-white bg-black/35 border-white/20 hover:bg-black/55"
                    aria-label="Close search"
                  >
                    <FaIcon icon={faXmark} className="h-3.5 w-3.5" />
                  </GlassButton>
                }
              />
            </div>

            <GlassSearch
              key={isOpen ? `open-${defaultLayer || "all"}` : "closed"}
              label="Search movies, series, and moods"
              placeholder="Search movies, series, vibes, or pages..."
              layers={layers}
              defaultLayer={defaultLayer}
              onLayerChange={setActiveLayer}
              arrive
              tempo="quick"
              layersAfter={900}
              onQueryChange={setQueryText}
              onAction={handleAction}
              empty="No matching titles — try AI Vibe or another keyword."
              className="w-full"
            />

            {/* Quick suggestions & recent searches when input and layer filter are empty */}
            {queryText.trim() === "" && activeLayer === null && (
              <GlassCard
                material="clear"
                tint={0.74}
                blur={12}
                className="rounded-3xl p-4 sm:p-5 space-y-4 border border-white/20"
              >
                {searches.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                      <FaIcon icon={faClock} className="h-3 w-3" />
                      Recent Searches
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

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Try Asking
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

                <div className="flex items-center justify-between pt-2 border-t border-black/10 dark:border-white/10 text-[11px] text-muted">
                  <span>Tip: Pause a moment to filter by Movies, Series, or AI Vibe</span>
                  <span className="hidden sm:inline font-mono">Esc to close</span>
                </div>
              </GlassCard>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </GlobalSearchContext.Provider>
  );
}
