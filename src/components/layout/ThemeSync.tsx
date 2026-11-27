"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { BROWN_THEME_PATHS } from "@/lib/theme";

/* The theme is keyed to the URL, not to markup inside a page: Next keeps
   visited pages mounted (hidden) for fast back-navigation, so a marker
   inside the home page would leak onto /shop. */

export function ThemeSync() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (BROWN_THEME_PATHS.includes(pathname)) {
      root.dataset.siteTheme = "brown";
    } else {
      delete root.dataset.siteTheme;
    }
  }, [pathname]);

  return null;
}
