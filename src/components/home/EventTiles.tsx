import React from "react";
import Link from "next/link";
import Image from "next/image";
import { EVENT_PAGES } from "@/data/sections";

/* The three Events pages as photo tiles: Catering, Pandugas, Book an artist.
   Used on the home page and the Events page. */
export function EventTiles({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <ul className="grid grid-cols-3 gap-3 sm:gap-5">
      {EVENT_PAGES.map((p) => (
        <li key={p.id}>
          <Link
            href={p.href}
            className="group flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-[var(--surface-subtle)]">
              <Image
                src={p.image}
                alt=""
                fill
                sizes="(max-width: 1024px) 33vw, 380px"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
            <div className="flex flex-1 flex-col p-2.5 sm:p-4">
              <Heading className="font-display text-sm sm:text-lg font-semibold leading-tight text-[var(--text-primary)]">
                {p.label}
              </Heading>
              <span lang="te" className="font-telugu text-[11px] sm:text-xs text-[var(--text-muted)]">
                {p.te}
              </span>
              <p className="hidden sm:block mt-1 mb-4 text-sm text-[var(--text-muted)] leading-snug">
                {p.line}
              </p>
              <span className="control-transition mt-auto pt-2 sm:pt-0 inline-flex h-8 sm:h-9 items-center justify-center rounded-lg border border-[var(--accent)] text-xs sm:text-sm font-semibold text-[var(--accent-text)] group-hover:bg-[var(--accent)] group-hover:text-white">
                Explore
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
