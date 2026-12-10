import React from "react";
import type { Metadata } from "next";
import { EventsTrail } from "@/components/home/EventTiles";
import { StoryBlock } from "@/components/home/StoryBlock";
import { ButtonLink } from "@/components/ui/Button";
import { CateringConfigurator } from "@/components/booking/CateringConfigurator";

export const metadata: Metadata = {
  alternates: { canonical: "/events/catering" },
  title: "Telangana Catering & Dawath at Home",
  description:
    "Authentic Telangana wedding catering, corporate thalis, and in-home dawaths from 25 guests up — Bagara annam, mutton curry, natukodi pulusu, mutton dalcha and more.",
};

/* Headings run h1 (hero) → h2 per package → h2 "Shortlist your menu" →
   h2 in the form's confirmation, so no level is skipped (audit #22). */
export default function CateringPage() {
  return (
    <>
      <div className="container-page pt-4 sm:pt-6">
        <EventsTrail current="Catering" />
        <StoryBlock
          variant="hero"
          className="pt-2"
          image="/images/catering.jpg"
          alt="Telangana catering spread on istharaku leaf plate"
          priority
          title="Telangana catering & dawath at home"
          body={
            <p>
              Every wedding pangati, office lunch, and home dawath follows the kitchen standards of{" "}
              <strong className="font-semibold text-[var(--text-primary)]">Pakka Telangana</strong>: stone-ground
              masalas, fresh morning mutton, in-house ginger-garlic paste, and traditional istharaku or buffet service.
            </p>
          }
          fact="Home dawaths from 25 guests, served on istharaku or as a buffet, across Hyderabad and Telangana"
          actions={
            // Audit #16: the enquiry is on the first screen
            <ButtonLink href="#catering-quote-form" variant="primary" size="md">
              Send an enquiry
            </ButtonLink>
          }
        />
      </div>

      <CateringConfigurator />
    </>
  );
}
