"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import Image, { getImageProps } from "next/image";

/* Product photos, after flamingoestate.com. From 1024px: small photos down
   the left and one large rounded stage with arrows, which stays in view
   beside the buying panel. On phones and small tablets the same photos are
   one row to swipe, the next one showing at the edge, with a short line per
   photo underneath (each line is a button).
   The frame keeps its shape with a tint fill if a photo fails. */

const SWIPE_ROW = "(max-width: 1023px)";
const watchSwipeRow = (onChange: () => void) => {
  const query = window.matchMedia(SWIPE_ROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

// Studio photos stand on a plain backdrop, so on the wide stage they are
// shown whole and the backdrop is carried on to the edges; the others fill it
const onBackdrop = (src: string) => /-(studio|pack|photo)\.jpg$/.test(src);

// The photo's outermost strip, mirrored and stretched beside it, so its
// colour, light and table line run on. A small copy of the photo is enough
function BackdropEdge({ src, side }: { src: string; side: "left" | "right" }) {
  const { props } = getImageProps({ src, alt: "", width: 256, height: 256 });
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-y-0 hidden w-[calc(50%-var(--stage)/2+4px)] -scale-x-100 bg-no-repeat lg:block ${side === "left" ? "left-0" : "right-0"}`}
      style={{ backgroundImage: `url("${props.src}")`, backgroundSize: "4000% 100%", backgroundPosition: `${side} center` }}
    />
  );
}

export function ProductGallery({
  photos,
  alt,
  textile,
}: {
  photos: string[];
  alt: string;
  textile: boolean;
}) {
  const rowRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const many = photos.length > 1;
  // The row can be scrolled with the arrow keys, so Tab has to reach it;
  // the stage doesn't scroll and is no stop
  const swipes = useSyncExternalStore(watchSwipeRow, () => window.matchMedia(SWIPE_ROW).matches, () => false);
  // Square on phones so the name and price reach the first screen
  const frame = textile ? "aspect-square sm:aspect-[4/5]" : "aspect-square";

  const onScroll = () => {
    const row = rowRef.current;
    if (!row || !swipes) return;
    // At the far end the last photo is the one in view, though its left
    // edge never reaches the row's start
    const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
    const step = (row.children[1] as HTMLElement | undefined)?.offsetLeft ?? row.clientWidth;
    const first = (row.children[0] as HTMLElement | undefined)?.offsetLeft ?? 0;
    setCurrent(atEnd ? photos.length - 1 : Math.round(row.scrollLeft / Math.max(1, step - first)));
  };

  const show = (i: number) => {
    if (!swipes) {
      setCurrent((i + photos.length) % photos.length);
      return;
    }
    const row = rowRef.current;
    const item = row?.children[i] as HTMLElement | undefined;
    const first = row?.children[0] as HTMLElement | undefined;
    if (row && item && first) row.scrollTo({ left: item.offsetLeft - first.offsetLeft });
  };

  return (
    <div className="lg:flex lg:gap-3">
      {/* Small photos, from 1024px. The column keeps its width with one
          photo, so every product page lines up */}
      <div className="hidden w-[60px] shrink-0 lg:block">
        {many ? (
          <div role="group" aria-label="Choose a photo" className="flex flex-col gap-2">
            {photos.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => show(i)}
                aria-label={`Show photo ${i + 1} of ${photos.length}`}
                aria-current={i === current ? "true" : undefined}
                className="relative aspect-square w-full cursor-pointer overflow-hidden rounded-[6px] opacity-50 transition-opacity duration-[var(--dur-fast)] hover:opacity-100 aria-[current=true]:opacity-100"
              >
                <Image src={src} alt="" fill sizes="60px" className="object-cover" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative min-w-0 flex-1">
        <ul
          ref={rowRef}
          onScroll={many ? onScroll : undefined}
          tabIndex={many && swipes ? 0 : undefined}
          aria-label={many ? `Photos of ${alt}` : undefined}
          className={`relative flex gap-2 max-lg:-mx-[var(--gutter)] max-lg:px-[var(--gutter)] lg:h-[var(--stage)] lg:overflow-hidden lg:rounded-[14px] lg:bg-[var(--surface-subtle)] ${
            many
              ? "max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-[var(--gutter)] max-lg:overflow-x-auto max-lg:overscroll-x-contain motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              : ""
          }`}
        >
          {photos.map((src, i) => {
            const blend = onBackdrop(src);
            return (
              <li
                key={src}
                className={`relative ${frame} shrink-0 snap-start overflow-hidden bg-[var(--surface-subtle)] max-lg:rounded-[10px] lg:absolute lg:inset-0 lg:aspect-auto lg:w-full lg:transition-[opacity,visibility] lg:duration-[var(--dur-slow)] ${
                  many ? "w-[88%] sm:w-[47%]" : "w-full"
                } ${i === current ? "" : "lg:invisible lg:opacity-0"}`}
              >
                {blend ? (
                  <>
                    <BackdropEdge src={src} side="left" />
                    <BackdropEdge src={src} side="right" />
                  </>
                ) : null}
                <div className={`absolute inset-0 ${blend ? "lg:inset-x-auto lg:left-1/2 lg:aspect-square lg:h-full lg:-translate-x-1/2" : ""}`}>
                  <Image
                    src={src}
                    alt={many ? `${alt}, photo ${i + 1} of ${photos.length}` : alt}
                    fill
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    sizes="(max-width: 639px) 90vw, (max-width: 1023px) 48vw, 60vw"
                    className="object-cover"
                  />
                </div>
              </li>
            );
          })}
        </ul>

        {many ? (
          <>
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => show(current + dir)}
                aria-label={dir < 0 ? "Previous photo" : "Next photo"}
                className={`absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-[var(--surface)] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--ink)] hover:text-[var(--on-ink)] lg:grid ${
                  dir < 0 ? "left-3" : "right-3"
                }`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={dir < 0 ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
                </svg>
              </button>
            ))}
            <div role="group" aria-label="Choose a photo" className="flex justify-center lg:hidden">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => show(i)}
                  aria-label={`Show photo ${i + 1} of ${photos.length}`}
                  aria-current={i === current ? "true" : undefined}
                  className="flex h-11 w-11 items-center justify-center px-1"
                >
                  <span
                    aria-hidden="true"
                    className={`block h-0.5 w-full transition-colors duration-[var(--dur-fast)] ${
                      i === current ? "bg-[var(--ink)]" : "bg-[var(--border-strong)] opacity-50"
                    }`}
                  />
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
