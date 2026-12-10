import React from "react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/brand/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { EventsTrail } from "@/components/home/EventTiles";
import { StoryBlock } from "@/components/home/StoryBlock";
import { EVENT_PACKAGES, type EventPackage } from "@/data/services";

export const metadata: Metadata = {
  alternates: { canonical: "/events/festivals" },
  title: "Cultural Events, Maisamma & Yellamma Festivals & Live Stations",
  description:
    "Book Maisamma & Yellamma festivals end to end, Telangana folk artists and dappu nights, Bathukamma & Bonalu celebrations, and live Neera & Padi stations.",
};

// A package card: white, hairline, the one secondary enquiry link
function PackageCard({ pkg, label }: { pkg: EventPackage; label: string }) {
  return (
    <li data-page-theme="light" className="surface-card flex min-w-0 flex-col rounded-[var(--radius-card)] p-5 sm:p-6">
      <h3 className="type-panel">{pkg.title}</h3>
      <p className="mt-2 text-[15px] leading-normal text-[var(--text-muted)]">{pkg.summary}</p>
      <ul className="mt-4 grid flex-1 content-start gap-2 text-[15px] leading-normal text-[var(--text-muted)]">
        {pkg.includes.map((item) => (
          <li key={item} className="flex gap-2.5">
            <CheckIcon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[var(--ink)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <ButtonLink
        href={`/book?service=${encodeURIComponent(pkg.serviceOption)}`}
        variant="secondary"
        size="md"
        className="mt-6 self-start whitespace-normal"
      >
        {label}
      </ButtonLink>
    </li>
  );
}

function PackageSection({
  id,
  band,
  title,
  intro,
  packages,
  label,
}: {
  id: string;
  band: string;
  title: string;
  intro: string;
  packages: EventPackage[];
  label: (p: EventPackage) => string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`section-y ${band}`}>
      <div className="container-page">
        <div className="mb-8 max-w-[46rem]">
          <h2 id={`${id}-heading`} className="type-editorial-l">
            {title}
          </h2>
          <p className="mt-3 max-w-[var(--measure)] text-[17px] leading-[1.6] text-[var(--text-muted)]">{intro}</p>
        </div>
        <Reveal as="ul" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} label={label(pkg)} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export default function FestivalsPage() {
  const festivals = EVENT_PACKAGES.filter((p) => p.category === "Festival");
  const cultural = EVENT_PACKAGES.filter((p) => p.category === "Cultural Night");
  const stations = EVENT_PACKAGES.filter((p) => p.category === "Live Station");

  return (
    <>
      <div className="container-page pt-4 pb-[var(--section-y)] sm:pt-6">
        <EventsTrail current="Festivals" />
        <StoryBlock
          variant="hero"
          className="pt-2"
          image="/images/events.jpg"
          alt="Telangana dappu performers and courtyard cultural night"
          priority
          title="Festivals, cultural nights & live stations"
          body="From family Maisamma & Yellamma festivals to wedding dappu ensembles and chilled Neera & Padi counters, drawn from the roughly 300 folk artists of the Telangana Dhaba stage."
          actions={
            <>
              <ButtonLink href="/book?service=Maisamma+%2F+Yellamma+festival" variant="primary" size="md">
                Book a festival
              </ButtonLink>
              <ButtonLink href="/events/artists" variant="secondary" size="md">
                See the folk artists
              </ButtonLink>
            </>
          }
        />
      </div>

      <PackageSection
        id="festivals"
        band="band-white"
        title="Family & colony festivals"
        intro="Kitchen prep, serving, dappu and setup, planned around your family’s customs."
        packages={festivals}
        label={(p) => `Enquire about ${p.title}`}
      />
      {/* The one deep-earth band on this page (P16) */}
      <PackageSection
        id="cultural"
        band="band-deep"
        title="Folk artists, dappu & festival nights"
        intro="Roughly 300 folk singers, dappu performers, and artists have performed on our Telangana Dhaba stage. Bring that troupe to weddings, communities, and company days."
        packages={cultural}
        label={(p) => `Enquire about ${p.title}`}
      />
      <PackageSection
        id="stations"
        band=""
        title="Neera & Padi live stations"
        intro="Standalone village-jatara counters or add-ons to your wedding and festival catering."
        packages={stations}
        label={(p) => `Enquire about a ${p.title}`}
      />
    </>
  );
}
