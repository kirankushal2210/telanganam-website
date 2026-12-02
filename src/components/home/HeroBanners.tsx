"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

/* Home banners: one wide picture at a time, each a link to its section.
   The pictures cross-fade and keep looping on their own (as on
   vellankifoods.com); the loop only waits while a finger is dragging, and
   it restarts its timer after every manual change. With reduced motion the
   change is instant instead of a fade. Arrows, dots, the keyboard and a
   swipe all change the slide. The words on the pictures are repeated in
   their alt text, so screen readers get them too. */

export interface HeroBanner {
  src: string;
  alt: string;
  href: string;
  // Where the printed words are: phones show that part of the picture
  focus?: "left" | "center" | "right";
}

const INTERVAL_MS = 6000;

export function HeroBanners({ banners }: { banners: HeroBanner[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;
  const go = useCallback((n: number) => setIndex(((n % count) + count) % count), [count]);

  // Auto-advance in a loop; `index` is a dependency so a manual change
  // gives the new picture a full interval before the next one
  useEffect(() => {
    if (count < 2 || paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => clearInterval(t);
  }, [count, paused, index]);

  // Swipe: a horizontal drag of 40px or more changes the slide
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    touch.current = { x: e.clientX, y: e.clientY };
    setPaused(true);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = touch.current;
    touch.current = null;
    setPaused(false);
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    }
  };

  // On phones the arrows sit beside the dots, so they never cover the words
  // printed on the pictures; from the sm breakpoint they float on the picture.
  const ARROW =
    "control-transition grid place-items-center w-11 h-11 rounded-full text-[var(--text-primary)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:absolute sm:top-1/2 sm:-translate-y-1/2 sm:bg-[rgba(255,255,255,0.85)] sm:shadow-sm sm:hover:bg-[var(--bg)]";
  const CHEVRON = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const prev = (
    <button type="button" onClick={() => go(index - 1)} aria-label="Previous banner" className={`${ARROW} sm:left-5`}>
      <svg {...CHEVRON}><path d="m15 18-6-6 6-6" /></svg>
    </button>
  );
  const next = (
    <button type="button" onClick={() => go(index + 1)} aria-label="Next banner" className={`${ARROW} sm:right-5`}>
      <svg {...CHEVRON}><path d="m9 18 6-6-6-6" /></svg>
    </button>
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative"
      onKeyDown={onKeyDown}
      data-hero-banners
    >
      <div
        className="relative overflow-hidden bg-[var(--surface-subtle)] touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          touch.current = null;
          setPaused(false);
        }}
      >
        {/* Slides stacked on top of each other; the current one fades in */}
        <ul className="relative aspect-[16/9] sm:aspect-[1600/629]" aria-live="off">
          {banners.map((b, i) => (
            <li
              key={b.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={i !== index}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            >
              <Link
                href={b.href}
                tabIndex={i === index ? 0 : -1}
                className="block absolute inset-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
              >
                <Image
                  src={b.src}
                  alt={b.alt}
                  fill
                  preload={i === 0}
                  quality={90}
                  sizes="100vw"
                  className={`object-cover sm:object-center ${b.focus === "left" ? "object-left" : b.focus === "center" ? "object-center" : "object-right"}`}
                />
              </Link>
            </li>
          ))}
        </ul>

        {count > 1 ? <div className="hidden sm:contents">{prev}{next}</div> : null}
      </div>

      {count > 1 ? (
        <div className="flex items-center justify-center gap-2 py-2 sm:py-3">
          <span className="sm:hidden">{prev}</span>
          {banners.map((b, i) => (
            <button
              key={b.src}
              type="button"
              aria-current={i === index ? "true" : undefined}
              data-banner-dot
              aria-label={`Banner ${i + 1}: ${b.alt.split(".")[0]}`}
              onClick={() => go(i)}
              className="grid place-items-center w-8 h-8 cursor-pointer"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${i === index ? "w-6 bg-[var(--accent)]" : "w-2 bg-[var(--border-strong)]"}`}
              />
            </button>
          ))}
          <span className="sm:hidden">{next}</span>
        </div>
      ) : null}
    </section>
  );
}
