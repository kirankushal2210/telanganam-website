import React from "react";
import Link from "next/link";
import Image from "next/image";
import { EVENT_PAGES } from "@/data/sections";

/* The three Events pages as photo tiles: Catering, Festivals, Book an artist.
   Used on the home page and the Events page. */
export function EventTiles({
  headingLevel = "h3",
  tone = "light",
  firstOnScreen = false,
}: {
  headingLevel?: "h2" | "h3";
  tone?: "light" | "dark";
  // True where the first tile is on screen when the page opens (the Events
  // page): it is then the largest thing on a phone, so it loads first
  firstOnScreen?: boolean;
}) {
  const Heading = headingLevel;
  const dark = tone === "dark";
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {EVENT_PAGES.map((p, i) => (
        <li key={p.id}>
          <Link
            href={p.href}
            className={`group flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2 ${dark ? "focus-visible:outline-[var(--turmeric)]" : "focus-visible:outline-[var(--accent)]"} rounded-[var(--radius-card)]`}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-subtle)]">
              <Image
                src={p.image}
                alt=""
                fill
                // One tile per row on phones, three from 640 px
                sizes="(max-width: 639px) 100vw, (max-width: 1024px) 33vw, 380px"
                loading={firstOnScreen && i === 0 ? "eager" : "lazy"}
                fetchPriority={firstOnScreen && i === 0 ? "high" : undefined}
                className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
            <div className="flex flex-1 flex-col pt-3">
              <Heading className={`font-display text-2xl leading-tight ${dark ? "text-[var(--on-forest)]" : "text-[var(--text-primary)]"}`}>
                {p.label}
              </Heading>
              <p className={`mt-1 text-[15px] leading-snug ${dark ? "text-[var(--on-forest-muted)]" : "text-[var(--text-muted)]"}`}>
                {p.line}
              </p>
              <span className={`mt-2 inline-flex items-center min-h-11 text-base font-semibold underline underline-offset-4 ${dark ? "text-[var(--on-forest)]" : "text-[var(--text-primary)]"}`}>
                {p.id === "artists" ? "See the artists" : `Explore ${p.label.toLowerCase()}`}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// "Events / Catering" trail at the top of each Events page
export function EventsTrail({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs font-medium text-[var(--text-muted)]">
      <Link href="/events" className="hover:text-[var(--accent-text)] underline underline-offset-2">
        Events
      </Link>
      <span aria-hidden="true"> / </span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}
