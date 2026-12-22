"use client";

import { useEffect, type RefObject } from "react";

/* While a pinned bottom bar shows, the page must scroll focused controls
   clear of it (spec §0 Focus). Pass the bar's ref and whether it is shown:
   sets `scroll-padding-bottom` on <html> to the bar's height plus the safe
   area, and removes it when the bar hides or unmounts. */
export function usePinnedBarPadding(ref: RefObject<HTMLElement | null>, shown: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!shown || !el) {
      root.style.removeProperty("scroll-padding-bottom");
      root.style.removeProperty("--pinned-bar-h");
      return;
    }
    const set = () => {
      root.style.setProperty("scroll-padding-bottom", `calc(${el.offsetHeight}px + env(safe-area-inset-bottom))`);
      // The back-to-top button sits above the bar
      root.style.setProperty("--pinned-bar-h", `${el.offsetHeight}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("scroll-padding-bottom");
      root.style.removeProperty("--pinned-bar-h");
    };
  }, [ref, shown]);
}
