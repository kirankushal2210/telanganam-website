import React, { Suspense } from "react";
import type { Metadata } from "next";
import { BookPageClient } from "@/components/booking/BookPageClient";
import { BOOKING_STEPS } from "@/data/booking-steps";
import { CollectionHeader } from "@/components/shop/CollectionHeader";
import { LoadingLine } from "@/components/ui/Notice";

export const metadata: Metadata = {
  alternates: { canonical: "/book" },
  title: "Book Catering, Dawath, Festival or Bulk Order",
  description:
    "Tell Telangaanam about your wedding, dawath at home, Maisamma or Yellamma festival, folk artist event, Neera/Padi station, or bulk pindi vantalu order.",
};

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
      <CollectionHeader
        crumbs={[{ href: "/", label: "Home" }, { href: "/events", label: "Events" }, { label: "Send an enquiry" }]}
        title="Tell us about your occasion"
        description="Tell us the date, roughly how many guests, and what you'd like. Our Hyderabad team replies on WhatsApp or calls you with a quote."
      />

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
              {BOOKING_STEPS.map((s, i) => (
                <li key={s.title} className="max-w-[var(--measure)]">
                  <strong className="block font-semibold text-[var(--text-primary)]">{i + 1}. {s.title}</strong>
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
