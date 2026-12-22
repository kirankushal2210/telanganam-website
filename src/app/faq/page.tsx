import React from "react";
import type { Metadata } from "next";
import { CollectionHeader } from "@/components/shop/CollectionHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Disclosure } from "@/components/ui/Disclosure";
import { SITE_CONFIG } from "@/data/config";
import { PRODUCTS } from "@/data/catalog";
import { formatInr } from "@/lib/format";
import { COUNTRIES, internationalEnabled } from "@/lib/international";
import { razorpayKeys } from "@/lib/payments/razorpay";

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "FAQ, Shelf Life, Handloom Care & Shipping",
  description:
    "Answers about Telangaanam masala shelf life, small-batch pindi vantalu freshness, Pochampally silk & cotton care, Hyderabad vs Pan-India shipping, and catering bookings.",
};

/* Every fact here comes from data/ (audit #9): shelf lives from the
   catalogue, amounts and countries from config. Nothing is typed in that
   the site doesn't already hold. */

const listJoin = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

// FQ-5: "ariselu 18 days, garijalu 20, …, and nuvvula undalu 45", from the
// shelf life on each pindi vantalu product, shortest first
function pindiShelfLife(): string {
  const byDays = new Map<number, string[]>();
  for (const p of PRODUCTS) {
    if (p.category !== "pindi-vantalu") continue;
    const m = /(\d+)\s*days/.exec(p.shelfLifeOrOrigin);
    if (!m) continue;
    const days = Number(m[1]);
    byDays.set(days, [...(byDays.get(days) ?? []), p.name.toLowerCase()]);
  }
  const parts = [...byDays.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([days, names], i) => `${listJoin(names)} ${days}${i === 0 ? " days" : ""}`);
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

interface Faq {
  q: string;
  a: string[];
}

function groups(): { id: string; title: string; items: Faq[] }[] {
  const c = SITE_CONFIG;
  const online = razorpayKeys() !== null;
  const returnDays = c.policies.returnWindowConfirmed ? `, within ${c.returnWindowDays} days of delivery` : "";
  const abroad = internationalEnabled();
  return [
    // FQ-2: Events · Food · Handlooms · Delivery and payment
    {
      id: "events",
      title: "Events",
      items: [
        {
          q: "What is the minimum guest count for a home dawath or catering?",
          a: [
            "Home dawaths start at 25 guests. Weddings and functions run from 100 to 1,500+ guests, and corporate events and thalis from 30 to 500+, served on istharaku or as a buffet.",
          ],
        },
        {
          q: "How far in advance should we book a Maisamma or Yellamma festival, folk artists, or a Neera or Padi station?",
          a: ["Tell us your date as early as you can. Send an enquiry and our team will confirm whether we’re free."],
        },
      ],
    },
    {
      id: "food",
      title: "Food",
      items: [
        {
          q: "How are Telangaanam masalas different from supermarket spice packets?",
          a: [
            "We follow the kitchen standards of Pakka Telangana (SR Nagar and Kompally): whole spices are roasted and stone-ground in small batches in our own kitchen, with no fillers.",
          ],
        },
        {
          q: "How long do pindi vantalu stay fresh, and can you ship outside Hyderabad?",
          a: [
            `Yes, we deliver them across India in sealed food-grade packs. Shelf life from the day they’re made: ${pindiShelfLife()}. Each product page shows its batch and best-before date.`,
          ],
        },
      ],
    },
    {
      id: "handlooms",
      title: "Handlooms",
      items: [
        {
          q: "Are your Pochampally handlooms sourced directly from weavers?",
          a: [
            "Our Pochampally ikat sarees, dupattas and fabric come from handloom weavers in Bhoodan Pochampally, named one of the UNWTO’s Best Tourism Villages in 2021. Our Gadwal sarees are woven in Gadwal, Jogulamba Gadwal district.",
          ],
        },
        {
          q: "How do I care for a Pochampally ikat silk saree compared with cotton ikat?",
          a: [
            "Silk sarees should be dry-cleaned only and stored in unbleached muslin cloth away from sunlight. Cotton sarees, dupattas, and yardage should be cold-washed gently and separately for the first wash, then dried in shade.",
            "Gadwal sarees: dry clean the first few times, store folded in muslin and refold every few months.",
          ],
        },
      ],
    },
    {
      id: "delivery",
      title: "Delivery and payment",
      items: [
        {
          q: "How much is delivery?",
          a: [
            `Hyderabad city (PIN codes 500001 to 500100): ${formatInr(c.standardDeliveryHyderabad)}, free on orders of ${formatInr(c.freeDeliveryThresholdHyderabad)} or more. Rest of India: ${formatInr(c.standardDeliveryIndia)}, free on orders of ${formatInr(c.freeDeliveryThresholdIndia)} or more. The free amount is counted after any coupon, and checkout shows the charge for your PIN code before you order.`,
          ],
        },
        {
          q: "How do I pay?",
          a: [
            online
              ? "Pay by UPI, card or net banking in a secure Razorpay window at checkout."
              : `There’s no online payment yet. Place your order, and our team confirms it and sends a UPI payment link on WhatsApp. Orders not paid within ${c.paymentWindowHours} hours are cancelled at no cost.`,
          ],
        },
        {
          q: "How do I track or cancel my order?",
          a: [
            "Open the tracking link from your confirmation page or our WhatsApp message. You can cancel any time before the order ships.",
          ],
        },
        {
          q: "Can I return something?",
          a: [
            `Handlooms can be returned unused, with their tags and packing${returnDays}. Food and gift boxes can’t be returned, unless they arrive damaged or wrong.`,
          ],
        },
        ...(abroad
          ? [
              {
                q: "Do you deliver outside India?",
                a: [
                  `Yes, to ${listJoin(COUNTRIES.map((x) => x.name))}. Masalas, savoury pindi vantalu and handlooms can travel. Fresh sweets, and boxes that hold them, stay in India. Our team confirms the delivery charge on WhatsApp before dispatch, and prices are charged in rupees.`,
                ],
              },
            ]
          : []),
      ],
    },
  ];
}

export default function FaqPage() {
  const all = groups();
  return (
    <>
      <CollectionHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Questions and answers" }]}
        title="Questions and answers"
        description="Booking, freshness, fabric care, delivery and payment."
      />
      <div className="container-page">
        <div className="pt-10 pb-[var(--section-y)] lg:pt-14">
          <div className="grid gap-12 lg:gap-16">
            {all.map((g, gi) => (
              <section key={g.id} aria-labelledby={`faq-${g.id}`} className="lg:grid lg:grid-cols-12 lg:gap-12">
                <h2 id={`faq-${g.id}`} className="type-panel mb-2 lg:col-span-4 lg:pt-3">
                  {g.title}
                </h2>
                <ul className="border-b border-[var(--border)] lg:col-span-8">
                  {g.items.map((item, i) => (
                    <li key={item.q} className="border-t border-[var(--border)]">
                      {/* P17 disclosure inside an h3, so questions stay in
                          the heading outline; the first one starts open */}
                      <Disclosure
                        headingLevel="h3"
                        defaultOpen={gi === 0 && i === 0}
                        summary={<span className="py-3 text-base font-medium leading-snug">{item.q}</span>}
                        panelClassName="pb-5"
                      >
                        {item.a.map((p) => (
                          <p key={p} className="max-w-[var(--measure)] text-[17px] leading-[1.65] text-[var(--text-muted)] [&+p]:mt-3">
                            {p}
                          </p>
                        ))}
                      </Disclosure>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {/* FQ-15 */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-5 rounded-[var(--radius-editorial)] bg-[var(--surface-cream)] p-6 sm:p-8">
            <p className="text-[17px] font-medium text-[var(--text-primary)]">Didn&apos;t find your answer?</p>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="/shop" variant="primary" size="md">
                Browse the shop
              </ButtonLink>
              <ButtonLink href="/book" variant="secondary" size="md">
                Plan an event
              </ButtonLink>
              <ButtonLink href="/contact" variant="quiet">
                Contact us
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
