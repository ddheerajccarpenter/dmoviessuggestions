import type { Genre, MediaItem } from "@/types/movie";

export const FALLBACK_GENRES: Genre[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
];

export interface FallbackItem extends MediaItem {
  tagline?: string;
  genres?: string[];
  originalLanguage?: string;
  seasons?: number;
  episodes?: number;
  trailerKey?: string;
}

export const FALLBACK_CATALOG: FallbackItem[] = [
  {
    id: 27205,
    mediaType: "movie",
    title: "Inception",
    tagline: "Your mind is the scene of the crime.",
    overview:
      "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: inception.",
    posterPath: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    backdropPath: "/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
    releaseDate: "2010-07-15",
    year: "2010",
    voteAverage: 8.4,
    voteCount: 36200,
    genreIds: [28, 878, 12],
    genres: ["Action", "Sci-Fi", "Adventure"],
    runtime: 148,
    popularity: 112,
    originalLanguage: "en",
    trailerKey: "YoHD9XEInc0",
  },
  {
    id: 157336,
    mediaType: "movie",
    title: "Interstellar",
    tagline: "Mankind was born on Earth. It was never meant to die here.",
    overview:
      "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    posterPath: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    backdropPath: "/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
    releaseDate: "2014-11-05",
    year: "2014",
    voteAverage: 8.4,
    voteCount: 35100,
    genreIds: [12, 18, 878],
    genres: ["Adventure", "Drama", "Sci-Fi"],
    runtime: 169,
    popularity: 145,
    originalLanguage: "en",
    trailerKey: "zSWdZVtXT7E",
  },
  {
    id: 693134,
    mediaType: "movie",
    title: "Dune: Part Two",
    tagline: "Long live the fighters.",
    overview:
      "Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family.",
    posterPath: "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    backdropPath: "/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    releaseDate: "2024-02-27",
    year: "2024",
    voteAverage: 8.2,
    voteCount: 5400,
    genreIds: [878, 12],
    genres: ["Sci-Fi", "Adventure"],
    runtime: 167,
    popularity: 165,
    originalLanguage: "en",
    trailerKey: "Way9Dexny3w",
  },
  {
    id: 155,
    mediaType: "movie",
    title: "The Dark Knight",
    tagline: "Welcome to a world without rules.",
    overview:
      "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.",
    posterPath: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdropPath: "/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg",
    releaseDate: "2008-07-16",
    year: "2008",
    voteAverage: 8.5,
    voteCount: 32500,
    genreIds: [18, 28, 80, 53],
    genres: ["Drama", "Action", "Crime", "Thriller"],
    runtime: 152,
    popularity: 120,
    originalLanguage: "en",
    trailerKey: "EXeTwQWrcwY",
  },
  {
    id: 872585,
    mediaType: "movie",
    title: "Oppenheimer",
    tagline: "The world forever changes.",
    overview:
      "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II.",
    posterPath: "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    backdropPath: "/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg",
    releaseDate: "2023-07-19",
    year: "2023",
    voteAverage: 8.1,
    voteCount: 8900,
    genreIds: [18, 36],
    genres: ["Drama", "History"],
    runtime: 181,
    popularity: 132,
    originalLanguage: "en",
    trailerKey: "uYPbbksJxIg",
  },
  {
    id: 496243,
    mediaType: "movie",
    title: "Parasite",
    tagline: "Act like you own the place.",
    overview:
      "All unemployed, Ki-taek's family takes peculiar interest in the wealthy and glamorous Parks for their livelihood until they get entangled in an unexpected incident.",
    posterPath: "/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    backdropPath: "/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
    releaseDate: "2019-05-30",
    year: "2019",
    voteAverage: 8.5,
    voteCount: 18000,
    genreIds: [35, 53, 18],
    genres: ["Comedy", "Thriller", "Drama"],
    runtime: 133,
    popularity: 88,
    originalLanguage: "ko",
    trailerKey: "5xH0HfJHsaY",
  },
  {
    id: 569094,
    mediaType: "movie",
    title: "Spider-Man: Across the Spider-Verse",
    tagline: "It's how you wear the mask that matters.",
    overview:
      "After reuniting with Gwen Stacy, Brooklyn's full-time, friendly neighborhood Spider-Man is catapulted across the Multiverse, where he encounters a team of Spider-People.",
    posterPath: "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    backdropPath: "/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg",
    releaseDate: "2023-05-31",
    year: "2023",
    voteAverage: 8.4,
    voteCount: 6800,
    genreIds: [16, 28, 12],
    genres: ["Animation", "Action", "Adventure"],
    runtime: 140,
    popularity: 109,
    originalLanguage: "en",
    trailerKey: "cqGjhVJWtEg",
  },
  {
    id: 545611,
    mediaType: "movie",
    title: "Everything Everywhere All at Once",
    tagline: "The universe is so much bigger than you realize.",
    overview:
      "An aging Chinese immigrant is swept up in an insane adventure, where she alone can save what's important to her by connecting with the lives she could have led.",
    posterPath: "/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
    backdropPath: "/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
    releaseDate: "2022-03-24",
    year: "2022",
    voteAverage: 7.8,
    voteCount: 6400,
    genreIds: [28, 12, 878],
    genres: ["Action", "Adventure", "Sci-Fi"],
    runtime: 139,
    popularity: 79,
    originalLanguage: "en",
    trailerKey: "wxN1T1uxQ2g",
  },
  {
    id: 329865,
    mediaType: "movie",
    title: "Arrival",
    tagline: "Why are they here?",
    overview:
      "Taking place after alien crafts land around the world, an expert linguist is recruited by the military to determine whether they come in peace or are a threat.",
    posterPath: "/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
    backdropPath: "/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
    releaseDate: "2016-11-10",
    year: "2016",
    voteAverage: 7.9,
    voteCount: 17500,
    genreIds: [18, 878, 9648],
    genres: ["Drama", "Sci-Fi", "Mystery"],
    runtime: 116,
    popularity: 54,
    originalLanguage: "en",
    trailerKey: "tFMo3UJ4B4g",
  },
  {
    id: 603,
    mediaType: "movie",
    title: "The Matrix",
    tagline: "Welcome to the Real World.",
    overview:
      "Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the earth.",
    posterPath: "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    backdropPath: "/icmmSD4vTTDKOq2vvdulafOGw93.jpg",
    releaseDate: "1999-03-31",
    year: "1999",
    voteAverage: 8.2,
    voteCount: 25400,
    genreIds: [28, 878],
    genres: ["Action", "Sci-Fi"],
    runtime: 136,
    popularity: 92,
    originalLanguage: "en",
    trailerKey: "vKQi3bBA1y8",
  },
  {
    id: 278,
    mediaType: "movie",
    title: "The Shawshank Redemption",
    tagline: "Fear can hold you prisoner. Hope can set you free.",
    overview:
      "Imprisoned in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison.",
    posterPath: "/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    backdropPath: "/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg",
    releaseDate: "1994-09-23",
    year: "1994",
    voteAverage: 8.7,
    voteCount: 26800,
    genreIds: [18, 80],
    genres: ["Drama", "Crime"],
    runtime: 142,
    popularity: 118,
    originalLanguage: "en",
    trailerKey: "PLl99DlL6b4",
  },
  {
    id: 313369,
    mediaType: "movie",
    title: "La La Land",
    tagline: "Here's to the fools who dream.",
    overview:
      "Mia, an aspiring actress, serves lattes to movie stars in between auditions and Sebastian, a jazz musician, scrapes by playing cocktail party gigs in dingy bars.",
    posterPath: "/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    backdropPath: "/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg",
    releaseDate: "2016-11-29",
    year: "2016",
    voteAverage: 7.9,
    voteCount: 16500,
    genreIds: [35, 18, 10749],
    genres: ["Comedy", "Drama", "Romance"],
    runtime: 129,
    popularity: 64,
    originalLanguage: "en",
    trailerKey: "0pdqf4P9MB8",
  },
  {
    id: 244786,
    mediaType: "movie",
    title: "Whiplash",
    tagline: "The road to greatness can take you to the edge.",
    overview:
      "Under the direction of a ruthless instructor, a talented young drummer begins to pursue perfection at any cost, even his humanity.",
    posterPath: "/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
    backdropPath: "/hZkgoQYus5vegHoetLkCJzb17zJ.jpg",
    releaseDate: "2014-10-10",
    year: "2014",
    voteAverage: 8.4,
    voteCount: 14900,
    genreIds: [18, 10402],
    genres: ["Drama", "Music"],
    runtime: 107,
    popularity: 58,
    originalLanguage: "en",
    trailerKey: "7d_jQycdQGo",
  },
  {
    id: 38,
    mediaType: "movie",
    title: "Eternal Sunshine of the Spotless Mind",
    tagline: "You can erase someone from your mind. Getting them out of your heart is another story.",
    overview:
      "Joel Barish, heartbroken that his girlfriend underwent a procedure to erase him from her memory, decides to do the same.",
    posterPath: "/5MwkWH9tYHv3mV9OdYTMR5qreIz.jpg",
    backdropPath: "/hZkgoQYus5vegHoetLkCJzb17zJ.jpg",
    releaseDate: "2004-03-19",
    year: "2004",
    voteAverage: 8.1,
    voteCount: 14700,
    genreIds: [878, 18, 10749],
    genres: ["Sci-Fi", "Drama", "Romance"],
    runtime: 108,
    popularity: 42,
    originalLanguage: "en",
    trailerKey: "07-QBnEkgXU",
  },
  {
    id: 1396,
    mediaType: "tv",
    title: "Breaking Bad",
    tagline: "Change the equation.",
    overview:
      "Walter White, a New Mexico chemistry teacher, is diagnosed with Stage III cancer and given a prognosis of only two years left to live.",
    posterPath: "/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
    backdropPath: "/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    releaseDate: "2008-01-20",
    year: "2008",
    voteAverage: 8.9,
    voteCount: 14200,
    genreIds: [18, 80],
    genres: ["Drama", "Crime"],
    runtime: 47,
    seasons: 5,
    episodes: 62,
    popularity: 140,
    originalLanguage: "en",
    trailerKey: "HhesaQXLuRY",
  },
  {
    id: 100088,
    mediaType: "tv",
    title: "The Last of Us",
    tagline: "When you're lost in the darkness, look for the light.",
    overview:
      "Twenty years after modern civilization has been destroyed, Joel, a hardened survivor, is hired to smuggle Ellie, a 14-year-old girl, out of an oppressive quarantine zone.",
    posterPath: "/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
    backdropPath: "/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    releaseDate: "2023-01-15",
    year: "2023",
    voteAverage: 8.6,
    voteCount: 5300,
    genreIds: [18],
    genres: ["Drama"],
    runtime: 55,
    seasons: 2,
    episodes: 16,
    popularity: 125,
    originalLanguage: "en",
    trailerKey: "uLtkt8BonwM",
  },
  {
    id: 70523,
    mediaType: "tv",
    title: "Dark",
    tagline: "Everything is connected.",
    overview:
      "A missing child causes four families to help each other for answers. What they could not imagine is that this mystery would be connected to innumerable other secrets of the small town.",
    posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    backdropPath: "/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
    releaseDate: "2017-12-01",
    year: "2017",
    voteAverage: 8.4,
    voteCount: 6600,
    genreIds: [80, 18, 10765, 9648],
    genres: ["Crime", "Drama", "Sci-Fi & Fantasy", "Mystery"],
    runtime: 53,
    seasons: 3,
    episodes: 26,
    popularity: 76,
    originalLanguage: "de",
    trailerKey: "rrwycJ08PSA",
  },
];

export function filterFallbackCatalog(
  type: "movie" | "tv",
  params: Record<string, string | number | boolean>
): MediaItem[] {
  let pool = FALLBACK_CATALOG.filter((item) => item.mediaType === type);

  const withGenresRaw = String(params.with_genres || "");
  if (withGenresRaw) {
    const allowed = new Set(
      withGenresRaw
        .split(/[|,]/)
        .map((s) => Number(s.trim()))
        .filter((n) => !Number.isNaN(n) && n > 0)
    );
    const matched = pool.filter((item) =>
      (item.genreIds || []).some((g) => allowed.has(g))
    );
    if (matched.length > 0) pool = matched;
  }

  const lang = String(params.with_original_language || "");
  if (lang) {
    const matched = pool.filter((item) => item.originalLanguage === lang);
    if (matched.length > 0) pool = matched;
  }

  const maxRuntime = Number(params["with_runtime.lte"] || 0);
  if (maxRuntime > 0) {
    const matched = pool.filter((item) => !item.runtime || item.runtime <= maxRuntime);
    if (matched.length > 0) pool = matched;
  }

  return pool.length > 0 ? pool : FALLBACK_CATALOG.filter((i) => i.mediaType === type);
}
