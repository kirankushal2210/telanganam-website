import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { IkatBand } from "@/components/brand/IkatBand";
import { EventsTrail } from "@/components/home/EventTiles";
import { EVENT_PACKAGES } from "@/data/services";

export const metadata: Metadata = {
  alternates: { canonical: "/events/pandugas" },
  title: "Cultural Events, Maisamma & Yellamma Pandugas & Live Stations",
  description:
    "Book Maisamma & Yellamma pandugas end to end, Telangana folk artists and dappu nights, Bathukamma & Bonalu celebrations, and live Neera & Padi stations.",
};

export default function PandugasPage() {
  const pandugas = EVENT_PACKAGES.filter((p) => p.category === "Panduga");
  const cultural = EVENT_PACKAGES.filter(
    (p) => p.category === "Cultural Night",
  );
  const stations = EVENT_PACKAGES.filter((p) => p.category === "Live Station");

  return (
    <>
      <IkatBand />
      <section>
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 pt-12 sm:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <EventsTrail current="Pandugas" />
            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
              Pandugas, cultural nights &amp; live stations
            </h1>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                పండుగలు, సాంస్కృతిక కార్యక్రమాలు, లైవ్ స్టేషన్లు
              </span>
            </div>
            <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              From family Maisamma &amp; Yellamma pandugas to wedding dappu
              ensembles and chilled Neera &amp; Padi counters, drawn from the roughly 300 folk artists
              of the Telangana Dhaba stage.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/book?service=Maisamma+%2F+Yellamma+panduga"
                className="control-transition inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                Book a panduga
              </Link>
              <Link
                href="/events/artists"
                className="control-transition inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg)]"
              >
                Book folk artists
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative aspect-[16/11] rounded-xl overflow-hidden bg-[var(--surface)]">
            <Image
              src="/images/events.jpg"
              alt="Telangana dappu performers and courtyard cultural night"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* PANDUGAS */}
      <section id="pandugas" className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <div className="mb-8 max-w-2xl">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              Family &amp; colony pandugas
            </h2>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                మైసమ్మ, ఎల్లమ్మ పండుగలు
              </span>
            </div>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
              Traditional kitchen prep, serving, dappu percussion, and setup
              managed respectfully for your custom.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pandugas.map((pkg) => (
              <article
                key={pkg.id}
                className="border-t border-[var(--border-strong)] pt-6 flex flex-col"
              >
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  {pkg.title}
                </h3>
                  <span lang="te" className="font-telugu text-sm text-[var(--text-muted)]">
                    {pkg.te}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {pkg.summary}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-4 flex-1">
                  {pkg.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link
                  href={`/book?service=${encodeURIComponent(pkg.serviceOption)}`}
                  className="control-transition mt-6 inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg)] w-fit"
                >
                  Enquire about {pkg.title}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CULTURAL EVENTS */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <div className="mb-8 max-w-2xl">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              Folk artists, dappu &amp; festival nights
            </h2>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                తెలంగాణ దాబా స్టేజ్ నుండి
              </span>
            </div>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
              Roughly 300 folk singers, dappu performers, and artists have
              performed on our Telangana Dhaba stage. Bring that troupe to
              weddings, communities, and company days.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cultural.map((pkg) => (
              <article
                key={pkg.id}
                className="border-t border-[var(--border-strong)] pt-6 flex flex-col"
              >
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  {pkg.title}
                </h3>
                  <span lang="te" className="font-telugu text-sm text-[var(--text-muted)]">
                    {pkg.te}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {pkg.summary}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-4 flex-1">
                  {pkg.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link
                  href={`/book?service=${encodeURIComponent(pkg.serviceOption)}`}
                  className="control-transition mt-6 inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg)] w-fit"
                >
                  Plan celebration
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE STATIONS */}
      <section
        id="stations"
        className="py-16 lg:py-24"
      >
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <div className="mb-8 max-w-2xl">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              Neera &amp; Padi live stations
            </h2>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                లైవ్ స్టేషన్లు
              </span>
            </div>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
              Standalone village-jatara counters or add-ons to your wedding and
              panduga catering.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stations.map((pkg) => (
              <article
                key={pkg.id}
                className="border-t border-[var(--border-strong)] pt-6 flex flex-col"
              >
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                  {pkg.title}
                </h3>
                  <span lang="te" className="font-telugu text-sm text-[var(--text-muted)]">
                    {pkg.te}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {pkg.summary}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-4 flex-1">
                  {pkg.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link
                  href={`/book?service=${encodeURIComponent(pkg.serviceOption)}`}
                  className="control-transition mt-6 inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg)] w-fit"
                >
                  Add a {pkg.title}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
