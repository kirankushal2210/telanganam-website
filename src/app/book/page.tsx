import React, { Suspense } from "react";
import type { Metadata } from "next";
import { IkatBand } from "@/components/brand/IkatBand";
import { BookPageClient } from "@/components/booking/BookPageClient";

export const metadata: Metadata = {
  alternates: { canonical: "/book" },
  title: "Book Catering, Dawath, Panduga or Bulk Order",
  description:
    "Tell Telanganam about your wedding, dawath at home, Maisamma or Yellamma panduga, folk artist event, Neera/Padi station, or bulk pindi vantalu order.",
};

export default function BookPage() {
  return (
    <>
      <IkatBand />
      <section>
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 pt-12 sm:pt-16">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
            Tell us about your occasion
          </h1>
            <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
              బుక్ చేసుకోండి
            </span>
          </div>
          <p className="mt-3 text-[var(--text-secondary)] max-w-2xl">
            Share your event date, guest estimate, and dishes or stations of
            interest. Our Hyderabad team replies on WhatsApp and calls back with
            a tailored quote.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] mb-4">
              How booking works
            </h2>
            <ol className="space-y-4 text-sm text-[var(--text-secondary)] border-t border-[var(--border)] pt-4 tabular-nums">
              <li>
                <strong className="font-medium text-[var(--text-primary)] block">
                  1. Instant WhatsApp brief
                </strong>
                Your event summary opens pre-filled for our team. No advance
                payment is needed to enquire.
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)] block">
                  2. Menu &amp; artist plan
                </strong>
                We call you the same day to confirm veg/non-veg counts,
                istharaku or buffet service, folk artists, or live stations.
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)] block">
                  3. Served Telangana style
                </strong>
                Our cooks, serving crew, and artists arrive on schedule and run
                the celebration end to end.
              </li>
            </ol>
          </div>

          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="rounded-xl surface-card p-8 text-sm text-[var(--text-muted)]">
                  Loading booking planner…
                </div>
              }
            >
              <BookPageClient />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
