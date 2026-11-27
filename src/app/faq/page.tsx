import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { IkatBand } from "@/components/brand/IkatBand";

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "FAQ, Shelf Life, Handloom Care & Shipping",
  description:
    "Answers about Telanganam masala shelf life, small-batch pindi vantalu freshness, Pochampally silk & cotton care, Hyderabad vs Pan-India shipping, and catering bookings.",
};

const FAQS = [
  {
    q: "How are Telanganam masalas different from supermarket spice packets?",
    a: "We follow the exact kitchen standards of Pakka Telangana (SR Nagar & Kompally): whole spices are slow-roasted and stone-ground in small batches inside our own kitchen with zero fillers or artificial colour.",
  },
  {
    q: "How long do pindi vantalu stay fresh, and can you ship outside Hyderabad?",
    a: "Yes, we pack Sakinalu, Chekkalu, Murukulu, Bellam Gavvalu, Nuvvula Undalu, and Sunnundalu in food-grade airtight pouches and boxes. Dry snacks stay crisp for 25–30 days; Ariselu and Garijalu are best enjoyed within 18–20 days.",
  },
  {
    q: "Are your Pochampally handlooms sourced directly from weavers?",
    a: "Yes. Every Pochampally ikat silk saree, cotton saree, dupatta and length of ikat yardage comes straight from handloom weavers in Bhoodan Pochampally (named one of the UNWTO's Best Tourism Villages in 2021).",
  },
  {
    q: "How do I care for a Pochampally ikat silk saree compared with cotton ikat?",
    a: "Silk sarees should be dry-cleaned only and stored in unbleached muslin cloth away from sunlight. Cotton sarees, dupattas, and yardage should be cold-washed gently and separately for the first wash, then dried in shade.",
  },
  {
    q: "What is the minimum guest count for a home dawath or catering?",
    a: "Home dawaths start from 25 guests upwards with our cooks coming to your home or sending fresh handis. Weddings, family functions, and corporate buffets scale from 50 to 1,500+ guests with either traditional istharaku floor seating or modern buffet service.",
  },
  {
    q: "How far in advance should we book a Maisamma or Yellamma panduga, folk artists, or a Neera or Padi station?",
    a: "For weekends and auspicious festival dates, booking 10–21 days ahead ensures availability of our dappu artists, panduga cooks, and live station teams. For urgent requests in Hyderabad, reach out via WhatsApp and we confirm same-day.",
  },
];

export default function FaqPage() {
  return (
    <>
      <IkatBand />
      <section>
        <div className="mx-auto max-w-[960px] px-4 sm:px-8 pt-12 sm:pt-16">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
            Freshness, handloom care &amp; ordering FAQ
          </h1>
            <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
              సందేహాలు, సమాధానాలు
            </span>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[960px] px-4 sm:px-8">
          <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {FAQS.map((item) => (
              <article key={item.q} className="py-6">
                <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
                  {item.q}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {item.a}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[var(--text-secondary)]">
              Still planning an order or event?
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="control-transition rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                Visit shop
              </Link>
              <Link
                href="/book"
                className="control-transition rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
              >
                Book event
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
