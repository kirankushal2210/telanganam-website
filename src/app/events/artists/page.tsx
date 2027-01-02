import React from "react";
import Image from "next/image";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { UserIcon } from "@/components/brand/Icons";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";
import { CollectionHeader } from "@/components/shop/CollectionHeader";
import { ARTISTS } from "@/data/services";
import { ServiceQuestions } from "@/components/booking/ServiceQuestions";
import { artistQuestions } from "@/data/service-questions";

export const metadata: Metadata = {
  alternates: { canonical: "/events/artists" },
  title: "Book Telangana folk artists: dappu and Oggu katha",
  description:
    "Book dappu ensembles, Oggu katha and Burra katha storytellers and Telangana folk singers from the Telangana Dhaba stage for weddings, festivals and events.",
};

const ENQUIRY_HREF = `/book?service=${encodeURIComponent("Folk performance")}`;

export default function ArtistsPage() {
  const anySample = ARTISTS.some((a) => a.sample);
  const empty = ARTISTS.length === 0;
  return (
    <>
      {/* Audit #16: the page's one primary, on the first screen. With no
          listings the empty panel's button takes its place. */}
      <CollectionHeader
        crumbs={[{ href: "/", label: "Home" }, { href: "/events", label: "Events" }, { label: "Book an artist" }]}
        title="Book an artist"
        description="Roughly 300 folk singers, dappu performers and storytellers have played the Telangana Dhaba stage. Pick one and we'll confirm the date and fee."
        image="/images/service-artists-troupe.jpg"
        focus="50% 30%"
      >
        {!empty ? (
          <ButtonLink href={ENQUIRY_HREF} variant="primary" size="md">
            Send an enquiry
          </ButtonLink>
        ) : null}
      </CollectionHeader>
      {anySample ? (
        <div className="container-page pt-6">
          <Notice className="max-w-[var(--measure)]">
            Sample listings: the kinds of artists we arrange. Named artists and photos are coming soon.
          </Notice>
        </div>
      ) : null}

      <div className="container-page pt-8 pb-[var(--section-y)]">
        {empty ? (
          // EV-8
          <div className="empty-panel">
            <div className="icon-tile" aria-hidden="true">
              <UserIcon className="w-6 h-6" />
            </div>
            <h2 className="type-panel">Artist listings are coming soon.</h2>
            <p className="mx-auto mt-2 max-w-[var(--measure)] text-[15px] text-[var(--text-muted)]">
              Tell us the occasion and we&apos;ll suggest performers.
            </p>
            <div className="mt-6">
              <ButtonLink href={ENQUIRY_HREF} variant="primary" size="md">
                Send an enquiry
              </ButtonLink>
            </div>
          </div>
        ) : (
          <Reveal as="ul" className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
            {ARTISTS.map((a) => (
              <li
                key={a.id}
                className="raise-card flex min-w-0 flex-col"
              >
                <div className="card-media relative aspect-[4/5]">
                  <Image
                    src={a.image}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 25vw"
                    className="object-cover"
                  />
                  {a.sample ? (
                    // Tag on photo: maroon fill, so it shows on a pale sky too
                    <span className="absolute left-3 top-3 rounded-[var(--radius-button)] bg-[var(--forest)] px-2 py-0.5 text-[13px] font-medium text-[var(--on-forest)]">
                      Sample
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-1 pt-4">
                  <h2 className="type-panel">{a.name}</h2>
                  <p className="mt-1 text-sm font-medium text-[var(--text-muted)]">{a.art}</p>
                  <p className="mt-2 text-[15px] leading-normal text-[var(--text-muted)]">{a.summary}</p>
                  <p className="mt-3 text-sm text-[var(--text-muted)]">Good for: {a.suits.join(", ")}</p>
                  <div className="mt-auto pt-5">
                    <ButtonLink
                      href={`/book?service=${encodeURIComponent("Folk performance")}&notes=${encodeURIComponent(`Artist: ${a.name}`)}`}
                      variant="secondary"
                      size="sm"
                      full
                      className="whitespace-normal"
                    >
                      Book {a.name}
                    </ButtonLink>
                  </div>
                </div>
              </li>
            ))}
          </Reveal>
        )}
      </div>
      <ServiceQuestions items={artistQuestions()} />
    </>
  );
}
