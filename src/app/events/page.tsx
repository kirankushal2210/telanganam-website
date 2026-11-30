import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { IkatBand } from "@/components/brand/IkatBand";
import { EventTiles } from "@/components/home/EventTiles";
import { EVENTS_SECTION } from "@/data/sections";

export const metadata: Metadata = {
  alternates: { canonical: "/events" },
  title: "Events: Telangana catering, pandugas and folk artists",
  description:
    "Plan your occasion with Telanganam: Telangana catering and home dawaths, Maisamma, Yellamma and Bonalu pandugas, and dappu and folk artists from the Telangana Dhaba stage.",
};

export default function EventsPage() {
  return (
    <>
      <IkatBand />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <header className="max-w-2xl mb-8">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
                {EVENTS_SECTION.label}
              </h1>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                {EVENTS_SECTION.te}
              </span>
            </div>
            <p className="mt-3 text-[var(--text-muted)]">{EVENTS_SECTION.line}</p>
          </header>

          <EventTiles headingLevel="h2" />

          <div className="mt-12 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[var(--text-muted)] max-w-xl">
              Not sure what you need? Tell us the date and the number of guests, and we&apos;ll put together catering, a panduga or artists for you.
            </p>
            <Link
              href="/book"
              className="control-transition shrink-0 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              Send an enquiry
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
