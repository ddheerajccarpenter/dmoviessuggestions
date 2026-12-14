"use client";

import { useLayoutEffect, useRef } from "react";
import type { MouseEvent } from "react";

// Keep focus and horizontal rail offsets local to the originating history entry.
// The router owns vertical restoration. Intervene only when it leaves the link obscured.
export function useCardReturn(scope: string) {
  const container = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = container.current;
    const saved = history.state?.dmCard;
    if (!node || saved?.scope !== scope) return;
    const link = node.querySelector<HTMLAnchorElement>(`a[href="${CSS.escape(saved.href)}"]`);
    if (!link) return;
    const rail = link.closest<HTMLElement>(".scroll-rail");
    if (rail) rail.scrollLeft = saved.left;
    const frame = requestAnimationFrame(() => {
      if (!link.isConnected) return;
      link.focus({ preventScroll: true });
      const rect = link.getBoundingClientRect();
      if (rect.top < 84 || rect.bottom > innerHeight - 96 || rect.left < 0 || rect.right > innerWidth) {
        link.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      }
      if (history.state?.dmCard?.scope === scope) {
        const { dmCard, ...rest } = history.state;
        history.replaceState(rest, "");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [scope]);

  function remember(event: MouseEvent<HTMLDivElement>) {
    if (event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const link = (event.target as Element).closest("a");
    const href = link?.getAttribute("href");
    if (!href || !/^\/(movies|series)\//.test(href)) return;
    const left = link?.closest(".scroll-rail")?.scrollLeft ?? 0;
    history.replaceState({ ...history.state, dmCard: { scope, href, left } }, "");
  }

  return { ref: container, onClickCapture: remember };
}
