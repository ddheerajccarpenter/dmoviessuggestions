const IMG_BASE = "https://image.tmdb.org/t/p";

export type ImageSize = "sm" | "md" | "lg" | "xl" | "original";

const POSTER_SIZES: Record<ImageSize, string> = {
  sm: "w185",
  md: "w342",
  lg: "w500",
  xl: "w780",
  original: "original",
};

const BACKDROP_SIZES: Record<ImageSize, string> = {
  sm: "w300",
  md: "w780",
  lg: "w1280",
  xl: "w1280",
  original: "original",
};

export function posterUrl(path: string | null, size: ImageSize = "md") {
  if (!path) return null;
  return `${IMG_BASE}/${POSTER_SIZES[size]}${path}`;
}

export function backdropUrl(path: string | null, size: ImageSize = "lg") {
  if (!path) return null;
  return `${IMG_BASE}/${BACKDROP_SIZES[size]}${path}`;
}
