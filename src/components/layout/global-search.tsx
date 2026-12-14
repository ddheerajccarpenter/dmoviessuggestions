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
import * as Dialog from "@radix-ui/react-dialog";
import { Command, CommandInput, CommandItem, CommandList } from "@ui-sdk/react/command";
import { cn } from "@/lib/utils";
import type { GlassSearchItem } from "@/components/liquid-glass/glass-search";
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
    description: "Swipe through titles to refine your picks",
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
  const opener = useRef<HTMLElement | null>(null);
  const [defaultLayer, setDefaultLayer] = useState<string | null>(null);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const openSearch = useCallback((initialLayer: string | null = null) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setDefaultLayer(initialLayer);
    setIsOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Global keyboard shortcuts: Cmd+K / Ctrl+K or `/` outside form fields
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat || e.defaultPrevented) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) closeSearch();
        else openSearch();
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
  }, [openSearch, closeSearch, isOpen]);

  const value = useMemo(
    () => ({ isOpen, defaultLayer, openSearch, closeSearch }),
    [isOpen, defaultLayer, openSearch, closeSearch]
  );

  return (
    <GlobalSearchContext.Provider value={value}>
      {children}
      <Dialog.Root open={isOpen} onOpenChange={(open) => !open && closeSearch()}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-[3px]" />
          <Dialog.Content
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              opener.current?.focus({ preventScroll: true });
            }}
            className="search-panel fixed inset-x-3 z-[70] mx-auto max-w-xl overflow-hidden rounded-3xl border border-strong text-default shadow-xl outline-none liquid-drop-in"
          >
            <Dialog.Title className="sr-only">Instant search</Dialog.Title>
            <SearchPanel key={defaultLayer} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </GlobalSearchContext.Provider>
  );
}

export function TopNavSearchSlot() {
  const { isOpen, openSearch } = useGlobalSearch();
  const [shortcut, setShortcut] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut("⌘K");
  }, []);
  return (
    <button
      type="button"
      aria-label="Open instant search"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      onClick={() => openSearch()}
      className="nav-action sm:w-auto sm:gap-2 sm:px-4"
    >
      <FaIcon icon={faMagnifyingGlass} className="size-4" />
      <span className="hidden text-sm sm:inline">Search</span>
      <kbd className="hidden rounded-md border border-strong px-1.5 py-0.5 font-sans text-xs text-muted md:inline-flex">
        {shortcut}
      </kbd>
    </button>
  );
}

const SCOPES = [
  { value: "movies", label: "Movies", icon: faFilm },
  { value: "series", label: "Series", icon: faTv },
  { value: "ai", label: "AI Vibe", icon: faWandMagicSparkles },
  { value: "explore", label: "Quick Go", icon: faCompass },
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
    if (query.length < 2) return;
    const controller = new AbortController();
    const { signal } = controller;
    // The endpoint already returns titles and collections together.
    const deadline = setTimeout(() => {
      controller.abort();
      setMatches({ query, items: [], collections: [], failed: true });
    }, 7000);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal });
        if (!res.ok) throw new Error();
        const { items, collections } = await res.json();
        if (!signal.aborted) setMatches({ query, items, collections });
      } catch {
        if (!signal.aborted) setMatches({ query, items: [], collections: [], failed: true });
      } finally {
        clearTimeout(deadline);
      }
    }, 220);
    return () => {
      clearTimeout(deadline);
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);
  return matches?.query === query ? matches : null;
}

function SearchPanel() {
  const router = useRouter();
  const { defaultLayer, closeSearch } = useGlobalSearch();
  const [scope, setScope] = useState(defaultLayer);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { searches, push } = useRecentSearches();
  const term = query.trim();
  const matches = useMatches(scope === "ai" ? "" : term);
  const loading = scope !== "ai" && term.length >= 2 && !matches;

  // Mobile browsers can shrink only the visual viewport when the keyboard opens.
  useEffect(() => {
    const viewport = window.visualViewport;
    const dialog = panel.current?.closest<HTMLElement>('[role="dialog"]');
    if (!viewport || !dialog) return;
    const resize = () => {
      dialog.style.setProperty("--visible-height", `${viewport.height}px`);
      dialog.style.setProperty("--visible-top", `${viewport.offsetTop}px`);
    };
    resize();
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", resize);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", resize);
    };
  }, []);

  // Wait for titles before registering shortcuts so Enter targets the top result.
  const results: GlassSearchItem[] = [];
  if (!scope || scope === "movies" || scope === "series") {
    for (const item of matches?.items ?? []) {
      const movie = item.mediaType === "movie";
      if (scope && scope !== (movie ? "movies" : "series")) continue;
      results.push({
        value: `${item.mediaType}:${item.id}`,
        label: item.title,
        description: [movie ? "Movie" : "Series", item.year, item.voteAverage ? item.voteAverage.toFixed(1) + " rating" : ""].filter(Boolean).join(" · "),
        icon: <FaIcon icon={movie ? faFilm : faTv} className="size-4" />,
      });
    }
  }
  if (scope === "explore" || (!scope && term.length >= 2 && !loading)) {
    const needle = term.toLowerCase();
    results.push(...QUICK_ROUTES.filter((item) =>
      [item.label, ...(item.keywords ?? [])].some((text) => text.toLowerCase().includes(needle))
    ));
    for (const col of matches?.collections ?? []) {
      results.push({
        value: `collection:${col.slug}`,
        label: col.name,
        description: col.description,
        icon: <FaIcon icon={faLayerGroup} className="size-4" />,
      });
    }
  }
  if (term && (!scope || scope === "ai") && !loading) {
    results.push({
      value: `search:${term}`,
      label: `Search for “${term}”`,
      description: "All results and AI matches",
      icon: <FaIcon icon={faWandMagicSparkles} className="size-4" />,
    });
  }

  const navigateAndClose = useCallback(
    (href: string, searchQueryToRecord?: string) => {
      if (searchQueryToRecord) push(searchQueryToRecord);
      closeSearch();
      router.push(href);
    },
    [push, closeSearch, router]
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

  const suggestions = !term && scope !== "explore";
  const recent = searches.slice(0, 5);
  const popular = SUGGESTION_CHIPS.filter(
    (sample) => !recent.some((entry) => entry.toLowerCase() === sample.toLowerCase())
  );
  const message = matches?.failed
    ? "Suggestions unavailable. Try again or use full search."
    : loading
      ? "Searching…"
      : !suggestions && !results.length
        ? term.length < 2 ? "Enter at least two characters." : "No matches. Try another title or filter."
        : "";

  return (
    <Command
      ref={panel}
      query={query}
      onQueryChange={setQuery}
      filter={false}
      announcement={() => null}
      status={loading ? "loading" : "idle"}
      onAction={(value) => {
        const item = results.find((result) => result.value === value);
        if (item) handleAction(item);
      }}
      className="flex max-h-[inherit] flex-col"
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-default py-2 pr-2 pl-5">
        <FaIcon icon={faMagnifyingGlass} className="size-4 text-muted" />
        <CommandInput
          ref={input}
          aria-label="Search movies, series, and moods"
          placeholder={scope === "ai" ? "Describe a mood" : "Search titles"}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Backspace" && !query) setScope(null);
            if (event.key === "Enter" && term && results.length === 0) {
              event.preventDefault();
              navigateAndClose(`/search?q=${encodeURIComponent(term)}`, term);
            }
          }}
          className="h-11 min-w-0 flex-1 truncate bg-transparent text-base outline-none placeholder:text-muted"
        />
        <Dialog.Close aria-label="Close search" className="nav-action">
          <FaIcon icon={faXmark} className="size-4" />
        </Dialog.Close>
      </div>

      <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-default p-1.5 sm:p-2" role="group" aria-label="Search filters">
        {SCOPES.map(({ value, label, icon }) => (
          <button
            type="button"
            key={value}
            aria-pressed={scope === value}
            onClick={() => {
              setScope(scope === value ? null : value);
              input.current?.focus({ preventScroll: true });
            }}
            className={cn(
              "flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-xs font-medium sm:flex-row sm:gap-2 sm:text-sm",
              scope === value ? "bg-accent text-accent-contrast" : "text-soft hover:bg-[var(--accent-soft)]"
            )}
          >
            <FaIcon icon={icon} className="size-3.5" />
            {label}
          </button>
        ))}
      </div>

      <span role="status" className="sr-only">{message || (term ? `${results.length} options` : "Search suggestions")}</span>
      <div className="min-h-0 overflow-y-auto overscroll-contain">
        {suggestions && (
          <div className="space-y-4 p-4">
            {[{ label: "Recent", terms: recent }, { label: "Popular prompts", terms: popular }].map(({ label, terms }) =>
              terms.length > 0 && (
                <div key={label} className="space-y-2">
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    {label === "Recent" && <FaIcon icon={faClock} className="size-3 text-muted" />}
                    {label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {terms.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => {
                          if (scope === "movies" || scope === "series") {
                            setQuery(sample);
                            input.current?.focus();
                          } else {
                            navigateAndClose(`/search?q=${encodeURIComponent(sample)}`, sample);
                          }
                        }}
                        className="min-h-11 max-w-full cursor-pointer truncate rounded-full border border-default bg-subtle px-3.5 text-sm hover:bg-[var(--accent-soft)]"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        )}
        {message && <p role="status" className="px-5 py-3 text-sm text-muted">{message}</p>}
        <CommandList aria-label="Search results" className="empty:hidden p-1.5">
          {results.map((item) => (
            <CommandItem
              key={item.value}
              value={item.value}
              label={item.label}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 aria-selected:bg-[var(--accent-soft)] data-[highlighted]:bg-[var(--accent-soft)] hover:bg-[var(--accent-soft)]"
            >
              <span className="grid size-6 shrink-0 place-items-center text-accent">
                {item.icon ?? <FaIcon icon={faCompass} className="size-4" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{item.label}</span>
                <span className="block truncate text-xs text-muted">{item.description}</span>
              </span>
            </CommandItem>
          ))}
        </CommandList>
      </div>
    </Command>
  );
}
