import React from "react";
import Link from "next/link";
import Image from "next/image";
import { EVENT_PAGES } from "@/data/sections";

/* The three Events pages as photo tiles: Catering, Pandugas, Book an artist.
   Used on the home page and the Events page. */
export function EventTiles({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {EVENT_PAGES.map((p) => (
        <li key={p.id}>
          <Link
            href={p.href}
            className="group flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-2xl"
          >
            <div className="relative aspect-[4/3] sm:aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--surface-subtle)]">
              <Image
                src={p.image}
                alt=""
                fill
                sizes="(max-width: 1024px) 33vw, 380px"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
            <div className="flex flex-1 flex-col pt-3">
              <Heading className="font-display text-lg sm:text-xl font-semibold leading-tight text-[var(--text-primary)]">
                {p.label}
              </Heading>
              <p className="mt-1 text-sm text-[var(--text-muted)] leading-snug">
                {p.line}
              </p>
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
