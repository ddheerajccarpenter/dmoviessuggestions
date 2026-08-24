"use client";

import { useEffect } from "react";
import { pushRecentlyViewed } from "@/hooks/use-recently-viewed";

interface Props {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  year: string | null;
  voteAverage: number | null;
}

/**
 * Zero-UI component — mounts on the detail page and records
 * the view in localStorage so the home page can show "Continue Watching".
 */
export function TrackView({ id, mediaType, title, posterPath, year, voteAverage }: Props) {
  useEffect(() => {
    pushRecentlyViewed({ id, mediaType, title, posterPath, year, voteAverage });
  }, [id, mediaType, title, posterPath, year, voteAverage]);

  return null;
}
