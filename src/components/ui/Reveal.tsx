"use client";

import React, { useEffect, useRef } from "react";

/* Section reveal (P9, motion.md): the cards or media row of a band fades up
   12px, once, as it scrolls into view. Use it on rows of cards and photos,
   never on headings, running text or anything above the fold. Content that is
   already on screen when the page opens is left alone, and with reduced motion
   it only fades (150ms). Without script nothing is hidden. Only opacity and
   translate change, so there is no layout shift. */

export function Reveal({
  as: Tag = "div",
  className = "",
  children,
}: {
  as?: "div" | "section" | "ul" | "ol";
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.reveal === "in") return;
    // Already on screen (or no observer): show it as it is
    const r = el.getBoundingClientRect();
    if (typeof IntersectionObserver === "undefined" || r.top < window.innerHeight * 0.9) {
      el.dataset.reveal = "in";
      return;
    }
    el.dataset.reveal = "wait";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "in";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref as React.Ref<never>} className={`reveal ${className}`}>
      {children}
    </Tag>
  );
}
