import React, { Suspense } from "react";
import type { Metadata } from "next";
import { BookPageClient } from "@/components/booking/BookPageClient";
import { LoadingLine } from "@/components/ui/Notice";

export const metadata: Metadata = {
  alternates: { canonical: "/book" },
  title: "Book Catering, Dawath, Festival or Bulk Order",
  description:
    "Tell Telangaanam about your wedding, dawath at home, Maisamma or Yellamma festival, folk artist event, Neera/Padi station, or bulk pindi vantalu order.",
};

const STEPS = [
  {
    title: "1. Send your enquiry",
    body: "You get a reference number straight away, and can send the summary to us on WhatsApp in one tap. No advance payment is needed to enquire.",
  },
  {
    title: "2. Menu & artist plan",
    body: "We call you to confirm veg/non-veg counts, istharaku or buffet service, folk artists, or live stations.",
  },
  {
    // BK-2: "on schedule" left out until the owner confirms it
    title: "3. Served Telangana style",
    body: "Our cooks, serving crew and artists arrive and run the celebration end to end.",
  },
];

// BK-3: a status line plus a static skeleton the height of the form (P8),
// so nothing jumps when the form arrives
function FormLoading() {
  return (
    <div className="surface-card rounded-[var(--radius-card)] p-5 sm:p-8">
      <LoadingLine>Loading the enquiry form…</LoadingLine>
      <div aria-hidden="true" className="mt-4 grid gap-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="grid gap-2">
            <div className="ui-skeleton h-3.5 w-[35%] rounded-[var(--radius-button)]" />
            <div className="ui-skeleton h-12 rounded-[var(--radius-button)]" />
          </div>
        ))}
        <div className="ui-skeleton h-[52px] rounded-[var(--radius-button)]" />
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <>
      <div className="container-page pt-4 sm:pt-6">
        <h1 className="type-editorial-xl mt-2">Tell us about your occasion</h1>
        <p className="mt-4 max-w-[var(--measure)] text-[17px] leading-[1.6] text-[var(--text-muted)]">
          Tell us the date, roughly how many guests, and what you&apos;d like. Our Hyderabad team replies on WhatsApp or
          calls you with a quote.
        </p>
      </div>

      {/* The form comes first at every width; "How booking works" follows it
          on phones and sits beside it from 1024px */}
      <div className="container-page pt-8 pb-[var(--section-y)]">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <Suspense fallback={<FormLoading />}>
              <BookPageClient />
            </Suspense>
          </div>

          <aside aria-labelledby="how-booking-works" className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:col-span-5">
            <h2 id="how-booking-works" className="type-editorial-m">
              How booking works
            </h2>
            <ol className="mt-4 grid gap-4 border-t border-[var(--border)] pt-4 text-[15px] leading-normal text-[var(--text-muted)]">
              {STEPS.map((s) => (
                <li key={s.title} className="max-w-[var(--measure)]">
                  <strong className="block font-semibold text-[var(--text-primary)]">{s.title}</strong>
                  {s.body}
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </div>
    </>
  );
}
