import React from "react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { StoryBlock } from "@/components/home/StoryBlock";
import { FAMILY_BRANDS, PROOF_STATS } from "@/data/services";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "Our family: Pakka Telangana, Telangana Dhaba and Telangaanam",
  description:
    "The story behind Telangaanam — Pakka Telangana in SR Nagar and Kompally (opened 31 Oct 2025), Telangana Dhaba's ~300 folk artists, stone-ground masalas and Pochampally handlooms.",
};

// Kitchen and weaver standards: facts from data/ only (owner decision 7)
const STANDARDS = [
  {
    title: "Stone-ground in small batches:",
    body: "Mutton, Chicken, Boti, and Talakaya masalas roasted and blended in our own kitchen with zero fillers.",
  },
  {
    // AB-1: sakinalu and chekkalu have no jaggery or ghee (catalog.ts)
    title: "Small-batch pindi vantalu:",
    body: "Sakinalu, chekkalu, ariselu and sunnundalu, made in small batches. The sweets use jaggery and ghee.",
  },
  {
    title: "Bhoodan Pochampally handlooms:",
    body: "Named one of the UNWTO’s Best Tourism Villages in 2021. Sourced directly from weaving households.",
  },
  {
    // AB-2
    title: "Gadwal sarees:",
    body: "woven in Gadwal, with the body and silk border interlocked on the loom (a GI-tagged weave).",
  },
];

export default function AboutPage() {
  return (
    <>
      <div className="ikat-rule" aria-hidden="true" />
      <div className="container-page pt-4 pb-10 sm:pt-6">
        <h1 className="type-editorial-xl mt-2 max-w-[20ch]">One Telangana family of kitchens, folk stages &amp; craft looms</h1>
        <p className="mt-4 max-w-[var(--measure)] text-[17px] leading-[1.6] text-[var(--text-muted)]">
          Telangaanam brings what we serve at our restaurant tables and dhaba nights directly to your pantry, wardrobe, and
          family celebrations, without middlemen.
        </p>
      </div>

      <div className="container-page">
        <dl className="grid grid-cols-2 gap-x-6 border-y border-[var(--border)] lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-[var(--border)]">
          {PROOF_STATS.map((stat) => (
            <div key={stat.value} className="flex flex-col-reverse py-5 lg:px-6 lg:first:pl-0">
              <dt className="mt-1 text-sm text-[var(--text-muted)]">{stat.label}</dt>
              <dd className="font-sans text-xl font-semibold tabular-nums text-[var(--text-primary)]">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section aria-label="Our family" className="container-page section-y">
        <Reveal className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-3">
          {FAMILY_BRANDS.map((brand) => (
            <article key={brand.id} className="flex min-w-0 flex-col border-t border-[var(--border-strong)] pt-6">
              <h2 className="type-editorial-m">{brand.name}</h2>
              <p className="mt-1 text-sm font-medium text-[var(--text-muted)]">{brand.role}</p>
              <p className="mt-3 max-w-[var(--measure)] text-[15px] leading-[1.6] text-[var(--text-muted)]">{brand.description}</p>
              <ul className="mt-4 grid flex-1 content-start gap-2 list-disc pl-5 text-[15px] leading-normal text-[var(--text-muted)]">
                {brand.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              {brand.href && brand.linkLabel ? (
                <p className="mt-3">
                  <a href={brand.href} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-11 items-center">
                    {brand.linkLabel}
                  </a>
                </p>
              ) : null}
            </article>
          ))}
        </Reveal>
      </section>

      <div className="container-page pb-[var(--section-y)]">
          <StoryBlock
            image="/images/talakaya-masala.jpg"
            alt="Stone-ground Telangana masala in mortar and pestle"
            ratio="3/2"
            title="Kitchen & weaver standards"
            titleSize="l"
            body={
              <ul className="grid list-disc gap-3 pl-5 text-base">
                {STANDARDS.map((s) => (
                  <li key={s.title}>
                    <strong className="font-semibold text-[var(--text-primary)]">{s.title}</strong> {s.body}
                  </li>
                ))}
              </ul>
            }
            actions={
              <>
                <ButtonLink href="/shop" variant="primary" size="md">
                  Browse the shop
                </ButtonLink>
                <ButtonLink href="/book" variant="secondary" size="md">
                  Plan an event
                </ButtonLink>
              </>
            }
          />
      </div>
    </>
  );
}
