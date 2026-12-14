"use client";

import { useState } from "react";

export function AccountAvatar({ src, name, className }: {
  src?: string | null;
  name?: string | null;
  className: string;
}) {
  const [unavailable, setUnavailable] = useState<string>();
  return (
    <span aria-hidden className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-subtle font-semibold text-default ${className}`}>
      {Array.from(name?.trim() || "D")[0].toUpperCase()}
      {src && unavailable !== src && (
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setUnavailable(src)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}
