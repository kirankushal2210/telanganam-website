import React from "react";
import Link from "next/link";
import Image from "next/image";
import { IkatBand } from "@/components/brand/IkatBand";
import { FAMILY_BRANDS } from "@/data/services";
import { HomeShopShowcase } from "@/components/home/HomeShopShowcase";
import { BookingForm } from "@/components/booking/BookingForm";
import { ServiceTiles } from "@/components/home/ServiceTiles";
import type { Metadata } from "next";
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
  "control-transition inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-6 py-3 text-sm sm:text-base font-medium text-white hover:bg-[var(--accent-hover)]";
const SECONDARY_BUTTON =
  "control-transition inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-6 py-3 text-sm sm:text-base font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]";

// One continuous white page: sections are separated by space alone
// (2 × 96px = 192px between sections on desktop), never by bands or rules.
const SECTION = "py-16 lg:py-24";
const CONTAINER = "mx-auto max-w-[1180px] px-4 sm:px-8";

export default function HomePage() {
  return (
    // Dark brown theme for this page is set by URL: see src/lib/theme.ts
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(ORGANIZATION) }}
      />
      <IkatBand />

      {/* Shop first: the products are the first thing a visitor sees */}
      {/* The shop sits on white so the product photos read true */}
      <section
        className="pt-6 pb-16 sm:pt-8 lg:pt-10 lg:pb-24 bg-[var(--bg)] text-[var(--text-primary)]"
        id="shop"
        data-page-theme="light"
      >
        <div className={CONTAINER}>
          <header className="max-w-xl mb-6">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[var(--text-primary)]">
                Shop Telanganam
              </h1>
              <span
                lang="te"
                className="font-telugu text-base text-[var(--text-muted)]"
              >
                మా షాప్
              </span>
            </div>
            <p className="mt-2 text-[var(--text-muted)]">
              Stone-ground masalas, pindi vantalu and Pochampally handlooms. We ship across India, or you can order on WhatsApp.
            </p>
          </header>

          <HomeShopShowcase />
        </div>
      </section>

      {/* Caterings and events: service-booking tiles, right under the shop */}
      <section
        className={`${SECTION} bg-[var(--bg)] text-[var(--text-primary)]`}
        id="services"
        data-page-theme="light"
      >
        <div className={CONTAINER}>
          <header className="flex items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
                  Caterings and events
                </h2>
                <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                  వేడుకలు
                </span>
              </div>
              <p className="mt-3 text-[var(--text-muted)]">
                Pick a service and we&apos;ll call you back the same day.
              </p>
            </div>
          </header>
          <ServiceTiles />
        </div>
      </section>

      {/* Brand story: one scene photograph, now below the shop */}
      <section className="relative overflow-hidden">
        {/* The photo sits behind the text on the right at every width;
            the fade keeps the headline readable over it */}
        <div className="absolute inset-0">
          <Image
            src="/images/hero-telanganam.jpg"
            alt="Stone-ground masala in a brass bowl, sakinalu on a terracotta plate, and Pochampally ikat silk"
            fill
            sizes="100vw"
            className="object-cover object-[78%_50%] lg:object-right"
          />
          <div
            className="absolute inset-0 lg:inset-y-0 lg:left-0 lg:right-auto lg:w-[72%] bg-gradient-to-r from-[var(--bg)] from-30% via-[var(--bg)]/85 to-[var(--bg)]/25 lg:from-40% lg:via-[var(--bg)]/80 lg:to-transparent"
            aria-hidden="true"
          />
        </div>

        <div
          className={`relative ${CONTAINER} py-16 sm:py-20 lg:py-28 min-h-[520px] lg:min-h-[640px] flex flex-col justify-center`}
        >
          <div className="hero-enter max-w-[600px]">
            <h2 className="font-display text-[clamp(2.75rem,6.4vw,5.25rem)] font-semibold text-balance text-[var(--text-primary)]">
              The Original Taste &amp; Weave of Telangana
            </h2>
            <p
              lang="te"
              className="mt-3 font-telugu text-lg text-[var(--text-muted)]"
            >
              అసలైన తెలంగాణ రుచి, మగ్గం సిరి
            </p>
            <p className="mt-6 text-base sm:text-lg text-[var(--text-muted)] max-w-[46ch] leading-relaxed">
              Stone-ground masalas, handmade pindi vantalu and Pochampally ikat,
              plus catering, pandugas and folk nights, from our family kitchens
              in Hyderabad.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className={PRIMARY_BUTTON}>
                Shop pantry &amp; handlooms
              </Link>
              <Link href="/book" className={SECONDARY_BUTTON}>
                Plan catering or an event
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Thesis: one sentence, most of the band left empty */}
      <section className={SECTION} aria-label="About Telanganam">
        <div className={`${CONTAINER} grid grid-cols-12`}>
          <p className="col-span-12 lg:col-span-8 font-display text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--text-primary)]">
            Telanganam is the shop of Pakka Telangana, the home-style kitchen
            that opened in SR Nagar and Kompally on 31 October 2025.
          </p>
        </div>
      </section>

      {/* Family of brands: text grouped by space and one hairline */}
      <section className={SECTION} id="about">
        <div className={CONTAINER}>
          <header className="max-w-xl mb-10">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
                One family of brands
              </h2>
              <span
                lang="te"
                className="font-telugu text-base text-[var(--text-muted)]"
              >
                మా కుటుంబం
              </span>
            </div>
            <p className="mt-4 text-[var(--text-muted)]">
              Telanganam brings our kitchens, folk stage and weaving partners
              together under one direct name.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 border-t border-[var(--border)] pt-10">
            {FAMILY_BRANDS.map((brand) => (
              <article key={brand.id} className="md:col-span-4 flex flex-col">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                    {brand.name}
                  </h3>
                  <span
                    lang="te"
                    className="font-telugu text-sm text-[var(--text-muted)]"
                  >
                    {brand.te}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-muted)] mt-1 mb-4">
                  {brand.role}
                </p>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed flex-1">
                  {brand.description}
                </p>
                {brand.href && brand.linkLabel ? (
                  <a
                    href={brand.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="control-transition mt-4 inline-flex text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
                  >
                    {brand.linkLabel}
                  </a>
                ) : (
                  <Link
                    href="/about"
                    className="control-transition mt-4 inline-flex text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
                  >
                    Read our story
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry: the page's conversion point */}
      <section className={SECTION} id="book">
        <div
          className={`${CONTAINER} grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start`}
        >
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
                Tell us about your occasion
              </h2>
              <span
                lang="te"
                className="font-telugu text-base text-[var(--text-muted)]"
              >
                బుక్ చేసుకోండి
              </span>
            </div>
            <p className="mt-4 text-[var(--text-muted)] leading-relaxed">
              Share your date, roughly how many guests, and what you need. Our
              Hyderabad team reviews it and calls back with a clear menu and
              quote. You don&apos;t pay anything to enquire, and we reply the
              same day on WhatsApp or by phone.
            </p>
            <p className="mt-6 text-sm text-[var(--text-muted)]">
              Want to pick dishes first?{" "}
              <Link
                href="/catering"
                className="font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
              >
                Open the catering menu
              </Link>
            </p>
          </div>

          {/* The form stays white on the brown page */}
          <div
            className="lg:col-span-7 rounded-xl"
            data-page-theme="light"
          >
            <BookingForm />
          </div>
        </div>
      </section>
    </div>
  );
}
