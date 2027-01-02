import React from "react";
import type { Metadata } from "next";
import { CollectionHeader } from "@/components/shop/CollectionHeader";
import { ButtonLink } from "@/components/ui/Button";
import { CateringConfigurator } from "@/components/booking/CateringConfigurator";
import { ServiceQuestions } from "@/components/booking/ServiceQuestions";
import { cateringQuestions } from "@/data/service-questions";

export const metadata: Metadata = {
  alternates: { canonical: "/events/catering" },
  title: "Telangana Catering & Dawath at Home",
  description:
    "Authentic Telangana wedding catering, corporate thalis, and in-home dawaths from 25 guests up — Bagara annam, mutton curry, natukodi pulusu, mutton dalcha and more.",
};

/* Headings run h1 (header) → h2 per package → h2 "Shortlist your menu" →
   h2 in the form's confirmation, so no level is skipped (audit #22). */
export default function CateringPage() {
  return (
    <>
      <CollectionHeader
        crumbs={[{ href: "/", label: "Home" }, { href: "/events", label: "Events" }, { label: "Catering" }]}
        title="Telangana catering & dawath at home"
        description={
          <>
            Every wedding pangati, office lunch, and home dawath follows the kitchen standards of{" "}
            <strong className="font-semibold text-[var(--text-primary)]">Pakka Telangana</strong>: stone-ground masalas,
            fresh morning mutton, in-house ginger-garlic paste, and traditional istharaku or buffet service.
          </>
        }
        image="/images/service-catering-feast.jpg"
      >
        {/* Audit #16: the enquiry is on the first screen */}
        <ButtonLink href="#catering-quote-form" variant="primary" size="md">
          Send an enquiry
        </ButtonLink>
        <p className="mt-5 max-w-[60ch] text-[15px] text-[var(--text-primary)]">
          Home dawaths from 25 guests, served on istharaku or as a buffet, across Hyderabad and Telangana.
        </p>
      </CollectionHeader>

      <CateringConfigurator />
      <ServiceQuestions items={cateringQuestions()} />
    </>
  );
}
