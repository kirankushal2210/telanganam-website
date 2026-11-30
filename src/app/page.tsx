import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { HomeShopSection } from "@/components/home/HomeShopShowcase";
import { EVENTS_SECTION, SHOP_SECTIONS } from "@/data/sections";
import { SITE_CONFIG } from "@/data/config";
import { SITE_URL, absoluteUrl, jsonLd } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Telanganam: everything Telangana, in one place",
    description:
      "Masalas, pindi vantalu, Pochampally handlooms, catering, pandugas and cultural events from one Telangana family.",
    url: "/",
    type: "website",
    siteName: "Telanganam",
    locale: "en_IN",
    images: [
      {
        url: "/images/hero-telanganam.jpg",
        alt: "Stone-ground masala, sakinalu and Pochampally ikat silk",
      },
    ],
  },
};

// Tells search engines who runs the site. Phone and Instagram are added
// automatically once they are filled in src/data/config.ts.
const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_CONFIG.brandName,
  alternateName: SITE_CONFIG.brandTelugu,
  url: SITE_URL,
  logo: absoluteUrl("/images/telanganam-logo.png"),
  description:
    "Stone-ground Telangana masalas, handmade pindi vantalu, Pochampally handlooms, catering and cultural events from Hyderabad.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  ...(SITE_CONFIG.phone ? { telephone: SITE_CONFIG.phone } : {}),
  ...(SITE_CONFIG.instagram ? { sameAs: [SITE_CONFIG.instagram] } : {}),
};

const PRIMARY_BUTTON =
  "control-transition inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm sm:text-base font-medium text-white hover:bg-[var(--accent-hover)]";

const CONTAINER = "mx-auto max-w-[1180px] px-4 sm:px-8";

// Four short reasons to trust us, under the headline
const TRUST = [
  "Stone-ground in Hyderabad",
  "Handmade pindi vantalu",
  "Pochampally & Gadwal weavers",
  "Catering from 25 guests",
];

// The four sections as tiles, in the agreed order
const TILES = [
  {
    href: EVENTS_SECTION.href,
    label: EVENTS_SECTION.label,
    line: "Catering, pandugas & folk artists",
    image: EVENTS_SECTION.image,
  },
  ...SHOP_SECTIONS.map((s) => ({
    href: s.href,
    label: s.label,
    line: s.tileLine,
    image: s.image,
  })),
];

const STATS = [
  ["2", "kitchens in Hyderabad"],
  ["~300", "folk artists on our stage"],
  ["2025", "Pakka Telangana opened"],
];

export default function HomePage() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(ORGANIZATION) }}
      />

      {/* Hero: one headline, one line, one button */}
      <section className="pt-10 sm:pt-14 lg:pt-16">
        <div className={`${CONTAINER} grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center`}>
          <div className="lg:col-span-6 hero-enter">
            <h1 className="font-display text-[clamp(2.4rem,5.2vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-balance text-[var(--text-primary)]">
              Everything Telangana, in one place
            </h1>
            <p lang="te" className="mt-3 font-telugu text-lg text-[var(--text-muted)]">
              {SITE_CONFIG.taglineTelugu}
            </p>
            <p className="mt-5 max-w-[46ch] text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
              Masalas and pindi vantalu from our Hyderabad kitchens, handwoven sarees, and catering and
              pandugas for your family occasions.
            </p>
            <div className="mt-8">
              <Link href="/events" className={PRIMARY_BUTTON}>
                Plan an event
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--surface-subtle)]">
            <Image
              src="/images/hero-telanganam.jpg"
              alt="Stone-ground masala in a brass bowl, sakinalu and Pochampally ikat silk"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-cover object-right"
            />
          </div>
        </div>
      </section>

      {/* Trust strip: four short facts */}
      <section aria-label="Why Telanganam" className="mt-10 sm:mt-12">
        <div className={CONTAINER}>
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-y-3 gap-x-6 border-y border-[var(--border)] py-5 text-sm text-[var(--text-primary)]">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The four sections, in order: Events, Telangana Kitchen, Handlooms, Gifts */}
      <section aria-label="Shop and plan" id="sections" className="mt-14 sm:mt-20">
        <ul className={`${CONTAINER} grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6`}>
          {TILES.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--surface-subtle)]">
                  <Image
                    src={t.image}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 50vw, 280px"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <h2 className="mt-3 font-display text-lg sm:text-xl font-semibold text-[var(--text-primary)] group-hover:underline underline-offset-4">
                  {t.label}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--text-muted)] leading-snug">{t.line}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Two short product rows */}
      <section id="kitchen-row" className="mt-20 sm:mt-28">
        <div className={CONTAINER}>
          <HomeShopSection section={SHOP_SECTIONS[0]} />
        </div>
      </section>
      <section id="handlooms-row" className="mt-16 sm:mt-24">
        <div className={CONTAINER}>
          <HomeShopSection section={SHOP_SECTIONS[1]} />
        </div>
      </section>

      {/* One short story block */}
      <section aria-label="Our story" className="mt-20 sm:mt-28">
        <div className={CONTAINER}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl bg-[var(--surface-subtle)] px-6 py-10 sm:px-10 sm:py-14">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                From the Pakka Telangana family
              </h2>
              <p className="mt-4 max-w-[56ch] text-[var(--text-muted)] leading-relaxed">
                Telanganam is the shop of Pakka Telangana, the home-style kitchen in SR Nagar and Kompally,
                and the Telangana Dhaba folk stage. The same cooks grind our masalas, and the same artists
                play your pandugas.
              </p>
              <Link
                href="/about"
                className="mt-5 inline-flex text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
              >
                Read our story
              </Link>
            </div>
            <dl className="lg:col-span-5 grid grid-cols-3 gap-4">
              {STATS.map(([n, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tabular-nums">
                    {n}
                  </dd>
                  <dd className="mt-1 text-xs sm:text-sm text-[var(--text-muted)] leading-snug">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* One closing call to action */}
      <section aria-label="Plan your occasion" className="mt-20 sm:mt-28">
        <div className={`${CONTAINER} text-center`}>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Planning a dawath, wedding or panduga?
          </h2>
          <p className="mt-3 text-[var(--text-muted)]">
            Tell us the date and the number of guests, and our Hyderabad team will call you back.
          </p>
          <Link href="/book" className={`${PRIMARY_BUTTON} mt-6`}>
            Send an enquiry
          </Link>
        </div>
      </section>
    </div>
  );
}
