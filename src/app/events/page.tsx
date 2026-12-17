import React from "react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { EventTiles } from "@/components/home/EventTiles";
import { EVENTS_SECTION } from "@/data/sections";

export const metadata: Metadata = {
  alternates: { canonical: "/events" },
  title: "Events: Telangana catering, festivals and folk artists",
  description:
    "Plan your occasion with Telangaanam: Telangana catering and home dawaths, Maisamma, Yellamma and Bonalu festivals, and dappu and folk artists from the Telangana Dhaba stage.",
};

export default function EventsPage() {
  return (
    <>
      <div className="container-page pt-4 sm:pt-6">
        <h1 className="type-editorial-xl mt-2">{EVENTS_SECTION.label}</h1>
        <p className="mt-4 max-w-[var(--measure)] text-[17px] leading-[1.6] text-[var(--text-muted)]">{EVENTS_SECTION.line}</p>
        {/* Audit #16: the enquiry line and its button sit under the heading,
            on the first screen, instead of at the foot of the page */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className="max-w-[var(--measure)] flex-[1_1_22rem] text-[15px] leading-normal text-[var(--text-muted)]">
            Not sure what you need? Tell us the date and the number of guests, and we&apos;ll put together catering, a
            festival or artists for you.
          </p>
          <ButtonLink href="/book" variant="primary" size="md" className="shrink-0">
            Send an enquiry
          </ButtonLink>
        </div>
      </div>

      <div className="container-page pt-8 pb-[var(--section-y)] lg:pt-12">
        <EventTiles headingLevel="h2" firstOnScreen />
        <div className="ikat-rule mt-[var(--section-y)]" aria-hidden="true" />
      </div>
    </>
  );
}
