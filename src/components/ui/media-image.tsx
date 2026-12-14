"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type MediaImageProps = Omit<ImageProps, "src" | "onError"> & {
  src: string;
  fallbackSrc?: string | null;
};

/** Retry a missing backdrop with the title's poster, then leave the frame intact. */
export function MediaImage({ src, fallbackSrc, alt, ...props }: MediaImageProps) {
  const [failed, setFailed] = useState<string[]>([]);
  const source = [src, fallbackSrc].find((url) => url && !failed.includes(url));
  if (!source) {
    return alt ? (
      <span className="absolute inset-0 grid place-items-center p-3 text-center text-xs font-medium">
        {alt}
      </span>
    ) : null;
  }

  return (
    <Image
      {...props}
      alt={alt}
      src={source}
      onError={() => setFailed((previous) => [...previous, source])}
    />
  );
}
