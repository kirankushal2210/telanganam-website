import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { IkatBand } from "@/components/brand/IkatBand";
import { EventsTrail } from "@/components/home/EventTiles";
import { ARTISTS } from "@/data/services";

export const metadata: Metadata = {
  alternates: { canonical: "/events/artists" },
  title: "Book a Telangana folk artist: dappu, Oggu katha, folk singers",
  description:
    "Book dappu ensembles, Oggu katha and Burra katha storytellers and Telangana folk singers from the Telangana Dhaba stage for weddings, pandugas and events.",
};

export default function ArtistsPage() {
  const anySample = ARTISTS.some((a) => a.sample);
  return (
    <>
      <IkatBand />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <EventsTrail current="Book an artist" />
          <header className="mt-3 max-w-2xl mb-8">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
                Book an artist
              </h1>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                కళాకారులను బుక్ చేయండి
              </span>
            </div>
            <p className="mt-3 text-[var(--text-muted)]">
              Roughly 300 folk singers, dappu performers and storytellers have played the Telangana Dhaba stage. Pick one and we&apos;ll confirm the date and fee.
            </p>
            {anySample ? (
              <p className="mt-3 rounded-lg bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)]">
                Sample listings: the kinds of artists we arrange. Named artists and photos are coming soon.
              </p>
            ) : null}
          </header>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ARTISTS.map((a) => (
              <li key={a.id} className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
                <div className="relative aspect-[4/3] bg-[var(--surface-subtle)]">
                  <Image src={a.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px" className="object-cover" />
                  {a.sample ? (
                    <span className="absolute left-2 top-2 rounded-full bg-[var(--bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)]">
                      Sample
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">{a.name}</h2>
                    <span lang="te" className="font-telugu text-xs text-[var(--text-muted)]">{a.te}</span>
                  </div>
                  <p className="text-xs font-medium text-[var(--text-muted)]">{a.art}</p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed flex-1">{a.summary}</p>
                  <p className="mt-3 text-xs text-[var(--text-muted)]">Good for: {a.suits.join(", ")}</p>
                  <Link
                    href={`/book?service=${encodeURIComponent("Folk performance")}&notes=${encodeURIComponent(`Artist: ${a.name}`)}`}
                    className="control-transition mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-[var(--accent)] text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-white"
                  >
                    Book {a.name}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
