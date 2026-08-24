export type MediaType = "movie" | "tv";

export interface MediaItem {
  id: number;
  title: string;
  originalTitle?: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  year: string | null;
  voteAverage: number | null;
  voteCount: number | null;
  mediaType: MediaType;
  genreIds?: number[];
  popularity?: number;
  runtime?: number | null;
}

export interface PagedResponse<T> {
  page: number;
  results: T[];
  totalPages: number;
  totalResults: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface HomeSection {
  id: string;
  title: string;
  subtitle?: string;
  items: MediaItem[];
}

export interface TmdbConfig {
  images: {
    secureBaseUrl: string;
    posterSizes: string[];
    backdropSizes: string[];
    profileSizes: string[];
  };
}

export interface HeroSlide extends MediaItem {
  tagline?: string;
  genres: string[];
}
