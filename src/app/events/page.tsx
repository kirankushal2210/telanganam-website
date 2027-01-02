import React from "react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { EventTiles } from "@/components/home/EventTiles";
import { CollectionHeader } from "@/components/shop/CollectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ServiceQuestions } from "@/components/booking/ServiceQuestions";
import { BOOKING_STEPS } from "@/data/booking-steps";
import { eventQuestions } from "@/data/service-questions";
import { EVENTS_SECTION } from "@/data/sections";

export const metadata: Metadata = {
  alternates: { canonical: "/events" },
  title: "Events: Telangana catering, festivals and folk artists",
  description:
    "Plan your occasion: Telangana catering and home dawaths, Maisamma, Yellamma and Bonalu festivals, and dappu and folk artists from the Telangana Dhaba stage.",
};

export default function EventsPage() {
  return (
    <>
      <CollectionHeader
        crumbs={[{ href: "/", label: "Home" }, { label: EVENTS_SECTION.label }]}
        title={EVENTS_SECTION.label}
        description={EVENTS_SECTION.line}
        image={EVENTS_SECTION.image}
      >
        {/* Audit #16: the enquiry button is on the first screen */}
        <ButtonLink href="/book" variant="primary" size="md">
          Send an enquiry
        </ButtonLink>
      </CollectionHeader>

      <div className="container-page pt-8 lg:pt-12">
        <EventTiles headingLevel="h2" firstOnScreen />
      </div>

      <section aria-labelledby="how-heading" className="container-page section-y">
        <h2 id="how-heading" className="type-editorial-l">
          How booking works
        </h2>
        <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.6] text-[var(--text-muted)]">
          Not sure what you need? Tell us the date and the number of guests, and we&apos;ll put together catering, a
          festival or artists for you.
        </p>
        <Reveal as="ul" className="mt-8 grid gap-6 md:grid-cols-3 lg:gap-10">
          {BOOKING_STEPS.map((s, i) => (
            <li key={s.title} className="border-t border-[var(--border-strong)] pt-4">
              <h3 className="type-panel">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-muted)]">{s.body}</p>
            </li>
          ))}
        </Reveal>
      </section>

      <ServiceQuestions items={eventQuestions()} />
    </>
  );
}
