import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowIcon } from "@/components/brand/Icons";
import { Reveal } from "@/components/ui/Reveal";

/* Collection / category / story card (spec §4, P5): the whole card is one
   link; photo, then title (DM Sans 20px), one craft line (max 2 lines) and a
   quiet cue that is a span, not a second link. Text sits below the photo,
   never on it. Hover and keyboard focus zoom the photo (`.media-card`,
   globals.css). Words come from copy.md HM-2 to HM-8, HM-16 to HM-18,
   HM-24 to HM-27 and EV-9. */

export interface CollectionItem {
  href: string;
  image: string;
  title: string;
  line: string;
  /** The cue words, e.g. "Plan an event", "Shop silk sarees", "Read" */
  cue: string;
  /** Which part of the photo to keep when it is cropped, e.g. "50% 0%" */
  focus?: string;
}

type Ratio = "4/5" | "4/3" | "1/1" | "3/2";
const RATIO: Record<Ratio, string> = {
  "4/5": "aspect-[4/5]",
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
  "3/2": "aspect-[3/2]",
};

// Phone / wide columns. 4 = 2 on phones, 4 from 1024px (category cards);
// 3 = 1, then 3 from 768px; 2 = 1, then 2 from 640px.
const GRID: Record<2 | 3 | 4, string> = {
  2: "grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-4 lg:gap-x-8 lg:gap-y-12",
  3: "grid-cols-1 md:grid-cols-3 gap-y-8 gap-x-4 md:gap-x-6 lg:gap-x-8 lg:gap-y-12",
  4: "grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-3 lg:gap-x-6 lg:gap-y-12",
};
const SIZES: Record<2 | 3 | 4, string> = {
  2: "(max-width: 639px) 100vw, 50vw",
  3: "(max-width: 767px) 100vw, 33vw",
  4: "(max-width: 1023px) 50vw, 25vw",
};

// Phones: cards 78% wide in one sideways row that snaps, up to the screen edge
export const RAIL =
  "max-sm:-mx-[var(--gutter)] max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-[var(--gutter)] max-sm:gap-4 max-sm:overflow-x-auto max-sm:px-[var(--gutter)] max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden max-sm:[&>li]:w-[78%] max-sm:[&>li]:shrink-0 max-sm:[&>li]:snap-start";

export function CollectionCards({
  items,
  ratio = "4/3",
  columns = 3,
  headingLevel = "h3",
  tone = "light",
  firstOnScreen = false,
  rail = false,
  className = "",
}: {
  items: CollectionItem[];
  ratio?: Ratio;
  columns?: 2 | 3 | 4;
  headingLevel?: "h2" | "h3";
  /** "dark" for cards on `.band-deep`: text uses --on-forest */
  tone?: "light" | "dark";
  /** True where the first card is on screen when the page opens: it loads first */
  firstOnScreen?: boolean;
  /** On phones: one row to swipe instead of a tall stack */
  rail?: boolean;
  className?: string;
}) {
  const Heading = headingLevel;
  const dark = tone === "dark";
  return (
    <Reveal as="ul" className={`${rail ? RAIL : ""} grid ${GRID[columns]} ${className}`}>
      {items.map((item, i) => (
        <li key={item.href + item.title} className="min-w-0">
          <Link href={item.href} className="media-card h-full">
            <div className={`card-media relative ${RATIO[ratio]}`}>
              <Image
                src={item.image}
                alt=""
                fill
                sizes={SIZES[columns]}
                loading={firstOnScreen && i === 0 ? "eager" : "lazy"}
                fetchPriority={firstOnScreen && i === 0 ? "high" : undefined}
                style={item.focus ? { objectPosition: item.focus } : undefined}
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col pt-4">
              <Heading className={`font-sans text-xl font-semibold leading-tight ${dark ? "text-[var(--on-forest)]" : "text-[var(--text-primary)]"}`}>
                {item.title}
              </Heading>
              <p className={`mt-1.5 line-clamp-2 text-[15px] leading-normal ${dark ? "text-[var(--on-forest-muted)]" : "text-[var(--text-muted)]"}`}>
                {item.line}
              </p>
              <span className={`mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold ${dark ? "text-[var(--on-forest)]" : "text-[var(--accent-text)]"}`}>
                {item.cue}
                <ArrowIcon />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}
