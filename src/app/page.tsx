import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { CategoryTabs, HomeProducts } from "@/components/home/HomeShopShowcase";
import { HeroBanners } from "@/components/home/HeroBanners";
import { HOME_BANNERS } from "@/data/banners";
import { CATEGORY_GROUPS, EVENTS_SECTION, KITCHEN_LINKS, SHOP_SECTIONS } from "@/data/sections";
import { CATEGORIES } from "@/data/catalog";
import { FAMILY_BRANDS } from "@/data/services";
import { SITE_CONFIG } from "@/data/config";
import { SITE_URL, absoluteUrl, jsonLd } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Telanganam: everything Telangana, in one place",
    description:
      "Catering, pandugas and cultural events, masalas, pindi vantalu, Pochampally handlooms and gift boxes from one Telangana family.",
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
    "Telangana catering, pandugas and cultural events, stone-ground masalas, handmade pindi vantalu and Pochampally handlooms from Hyderabad.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  ...(SITE_CONFIG.phone ? { telephone: SITE_CONFIG.phone } : {}),
  ...(SITE_CONFIG.instagram ? { sameAs: [SITE_CONFIG.instagram] } : {}),
};

const CONTAINER = "mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12";

// Home Events section: the three services, each with one booking button.
// The href opens /book with that service already chosen in the form.
const EVENT_SERVICES = [
  {
    id: "catering",
    title: "Catering",
    te: "క్యాటరింగ్",
    line: "Telangana meals for dawaths at home, weddings, functions and office lunches.",
    cta: "Book catering",
    href: "/book?service=" + encodeURIComponent("Telangana catering"),
    details: "/events/catering",
    image: "/images/catering.jpg",
    alt: "A Telangana meal on a banana leaf: bagara rice, mutton curry, dal and sakinalu, with marigolds",
  },
  {
    id: "pandugas",
    title: "Pandugas",
    te: "పండుగలు",
    line: "Maisamma and Yellamma pandugas and Bonalu at your place, with live stations.",
    cta: "Book a panduga",
    href: "/book?service=" + encodeURIComponent("Maisamma / Yellamma panduga"),
    details: "/events/pandugas",
    image: "/images/events.jpg",
    alt: "Dappu drummers at a night celebration under marigold garlands and lights",
  },
  {
    id: "artists",
    title: "Book an artist",
    te: "కళాకారులు",
    line: "Dappu drummers, folk singers and storytellers from the Telangana Dhaba stage.",
    cta: "Book an artist",
    href: "/book?service=" + encodeURIComponent("Folk performance"),
    details: "/events/artists",
    image: "/images/service-artists.jpg",
    alt: "Folk singers with microphones and women drummers in sarees performing on stage",
  },
];
const BAND = "py-10 lg:py-[72px]";
const PRIMARY =
  "inline-flex items-center justify-center h-12 rounded-[var(--radius-button)] bg-[var(--accent)] px-6 text-sm sm:text-base font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors duration-150";
const TEXT_LINK =
  "inline-flex items-center min-h-11 text-sm font-semibold text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]";

const [kitchen, handlooms, gifts] = (["food", "handlooms", "gifts"] as const).map(
  (id) => SHOP_SECTIONS.find((s) => s.id === id)!,
);
const categoryTagline = (id: string) => CATEGORIES.find((c) => c.id === id)?.tagline ?? "";

// Numbered section heading: "01 / Events & Celebrations"
function SectionHeading({
  n,
  id,
  title,
  te,
  dark = false,
}: {
  n: string;
  id: string;
  title: string;
  te?: string;
  dark?: boolean;
}) {
  return (
    <div>
      <p
        className={`text-xs font-semibold uppercase tracking-[0.16em] tabular-nums ${dark ? "text-[var(--turmeric)]" : "text-[var(--accent-text)]"}`}
      >
        {n}
      </p>
      <h2
        id={id}
        className={`mt-2 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.08] ${dark ? "text-[var(--on-forest)]" : "text-[var(--text-primary)]"}`}
      >
        {title}
      </h2>
      {te ? (
        <p
          lang="te"
          className={`mt-1 font-telugu text-base ${dark ? "text-[var(--on-forest-muted)]" : "text-[var(--text-muted)]"}`}
        >
          {te}
        </p>
      ) : null}
    </div>
  );
}

// Verified facts only: each one is true of the shop or catalog today
const TRUST = [
  { title: categoryTagline("masalas"), body: "Masalas roasted and ground in small batches in Hyderabad." },
  { title: categoryTagline("handlooms"), body: "Sarees, dupattas and fabric from Telangana's handloom towns." },
  { title: "Prices include GST", body: "The delivery charge for your PIN code is shown before you order." },
  { title: "Track every order", body: "Use your order number and mobile number on the tracking page." },
];

export default function HomePage() {
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ORGANIZATION) }} />

      {/* Home banners (src/data/banners.ts): one wide picture at a time,
          each opening its section. The words on the pictures are repeated in
          the alt text. The Plan an Event and Shop buttons follow below. */}
      <section aria-labelledby="hero-heading" className="bg-[var(--surface)]">
        <h1 id="hero-heading" className="sr-only">
          The original taste, celebrations &amp; weaves of Telangana
        </h1>
        <HeroBanners banners={HOME_BANNERS} />
        <div className={`${CONTAINER} flex flex-col items-center gap-3 pt-4 sm:pt-6 pb-8 sm:pb-10 text-center`}>
          <p lang="te" className="font-telugu text-sm sm:text-base font-medium text-[var(--accent-text)]">
            తెలంగాణ రుచులు, వేడుకలు, వన్నెలు
          </p>
          {/* Compact and side by side on phones; full size from the sm breakpoint */}
          <div className="flex flex-row flex-wrap justify-center gap-2 sm:gap-3">
            <Link
              href={EVENTS_SECTION.href}
              className="inline-flex items-center justify-center h-10 sm:h-[52px] rounded-[var(--radius-button)] bg-[var(--accent)] px-3 min-[400px]:px-4 sm:px-7 text-sm sm:text-base font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors duration-150"
            >
              Plan an Event
            </Link>
            <Link
              href={kitchen.href}
              className="inline-flex items-center justify-center h-10 sm:h-[52px] rounded-[var(--radius-button)] border border-[var(--forest)] bg-[var(--surface)] px-3 min-[400px]:px-4 sm:px-7 text-sm sm:text-base font-semibold text-[var(--forest)] hover:bg-[var(--forest)] hover:text-[var(--on-forest)] transition-colors duration-150"
            >
              Shop {kitchen.label}
            </Link>
          </div>
        </div>
      </section>

      {/* Category discovery, in the mandatory order (CATEGORY_GROUPS): square
          photo tiles with the name and a Shop now button printed on the photo */}
      <nav aria-labelledby="sections-heading" id="sections" className="pt-10 lg:pt-[72px]">
        <div className={`${CONTAINER} mb-6 lg:mb-8 text-center`}>
          <h2 id="sections-heading" className="font-display text-3xl sm:text-4xl text-[var(--text-primary)]">
            Shop by category
          </h2>
          <span aria-hidden="true" className="mt-3 inline-block h-[3px] w-14 bg-[var(--turmeric)]" />
        </div>
        <ul className={`${CONTAINER} grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6`}>
          {CATEGORY_GROUPS.map((g, i) => (
            <li key={g.id}>
              <Link
                href={g.href}
                className="group relative block aspect-square overflow-hidden bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <Image
                  src={g.image}
                  alt=""
                  fill
                  sizes="(max-width: 1023px) 50vw, 330px"
                  // On screen on a phone, but behind the banner: loaded at once
                  // with low priority (React then adds no head preload), so the
                  // banner picture goes first
                  loading={i < 2 ? "eager" : "lazy"}
                  fetchPriority={i < 2 ? "low" : undefined}
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                {/* A light shade so the white words read on any photo */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[rgba(30,18,12,0.28)] transition-colors duration-300 group-hover:bg-[rgba(30,18,12,0.4)]"
                />
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
                  <h3 className="font-sans text-lg sm:text-2xl font-bold uppercase tracking-[0.08em] leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.45)]">
                    {g.label}
                  </h3>
                  <span className="sr-only">{g.line}</span>
                  <span className="inline-flex items-center justify-center h-9 px-5 bg-white text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-primary)] shadow-sm transition-colors duration-150 group-hover:bg-[var(--turmeric)]">
                    {g.id === "events" ? "Plan now" : "Shop now"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div aria-hidden="true" className={`${CONTAINER} pt-10 lg:pt-[72px]`}>
        <div className="ikat-rule" />
      </div>

      {/* 01 Events & Celebrations: three services, one action each (Hick’s
          law: the visitor picks one of three, and nothing competes with the
          three buttons). Each button opens the enquiry form with that service
          already chosen. */}
      <section aria-labelledby="events-heading" id="events" data-home-section="events" className="mt-10 lg:mt-[72px]">
        <div className={`${CONTAINER} ${BAND} pt-0 lg:pt-0`}>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] tabular-nums text-[var(--accent-text)]">
              01 &middot; Events &amp; Celebrations
            </p>
            <h2 id="events-heading" className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.08] text-[var(--text-primary)]">
              What are you planning?
            </h2>
            <p lang="te" className="mt-1 font-telugu text-base text-[var(--text-muted)]">
              {EVENTS_SECTION.te}
            </p>
            <p className="mt-3 text-[var(--text-muted)] leading-relaxed">
              Pick one. Tell us the date and the number of guests, and we confirm the rest on WhatsApp.
            </p>
          </div>
          <ul className="mt-8 lg:mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-8">
            {EVENT_SERVICES.map((s) => (
              <li
                key={s.id}
                className="flex flex-col overflow-hidden rounded-[var(--radius-editorial)] border border-[var(--border)] bg-[var(--surface)]"
              >
                <div className="relative aspect-[4/3] bg-[var(--surface-subtle)]">
                  <Image src={s.image} alt={s.alt} fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-display text-2xl sm:text-[1.75rem] leading-tight text-[var(--text-primary)]">{s.title}</h3>
                  <p lang="te" className="font-telugu text-sm text-[var(--text-muted)]">
                    {s.te}
                  </p>
                  <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">{s.line}</p>
                  <div className="mt-auto pt-5">
                    <Link href={s.href} className={`${PRIMARY} w-full`}>
                      {s.cta}
                    </Link>
                    <Link
                      href={s.details}
                      className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--accent-text)]"
                    >
                      What&rsquo;s included
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 02 Telanganam Kitchen: light grey band, category tabs and product cards */}
      <section aria-labelledby="kitchen-heading" id="kitchen" data-home-section="kitchen" className="bg-[var(--surface-cream)]">
        <div className={`${CONTAINER} ${BAND}`}>
          <div className="flex flex-wrap items-end justify-between gap-6 mb-6">
            <SectionHeading n="02" id="kitchen-heading" title={kitchen.label} te={kitchen.te} />
            <Link href={kitchen.href} className={PRIMARY}>
              Shop {kitchen.label}
            </Link>
          </div>
          <CategoryTabs
            labelledBy="kitchen-heading"
            all={{ label: "All", href: kitchen.href }}
            tabs={KITCHEN_LINKS.map((l, i) => ({ id: kitchen.categories[i], label: l.label, href: l.href }))}
          />
        </div>
      </section>

      {/* 03 Handlooms & Traditional Textiles: white band, heading and the product rail */}
      <section
        aria-labelledby="handlooms-heading"
        id="handlooms"
        data-home-section="handlooms"
        className="bg-[var(--surface)] border-y border-[var(--border)]"
      >
        <div className={`${CONTAINER} ${BAND}`}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <SectionHeading n="03" id="handlooms-heading" title="Handlooms & Traditional Textiles" te={handlooms.te} />
              <p className="mt-4 max-w-[50ch] text-[var(--text-muted)] leading-relaxed">
                {handlooms.line} Pochampally double ikat has its pattern dyed into the thread before
                weaving; Gadwal sarees carry interlocked silk borders.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Handloom collections">
                {[
                  { href: "/handlooms?fabric=silk", label: "Silk" },
                  { href: "/handlooms?fabric=cotton", label: "Cotton" },
                  { href: "/handlooms?fabric=fabric", label: "Fabric by the metre" },
                ].map((c) => (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      className="inline-flex items-center h-11 rounded-[var(--radius-button)] border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Link href={handlooms.href} className={PRIMARY}>
              Explore {handlooms.label}
            </Link>
          </div>
          <div className="mt-10 lg:mt-14">
            <h3 className="sr-only">Handloom pieces</h3>
            <HomeProducts categories={handlooms.categories} />
          </div>
        </div>
      </section>

      {/* 04 Gifts & Festive Hampers: light grey band, curated boxes */}
      <section aria-labelledby="gifts-heading" id="gifts" data-home-section="gifts" className="bg-[var(--surface-subtle)]">
        <div className={`${CONTAINER} ${BAND}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <SectionHeading n="04" id="gifts-heading" title="Gifts & Festive Hampers" te={gifts.te} />
              <p className="mt-4 text-[var(--text-muted)] leading-relaxed">{gifts.line}</p>
              <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-[var(--radius-editorial)] bg-[var(--surface-subtle)]">
                <Image
                  src="/images/ikat-dupatta.jpg"
                  alt="Pochampally ikat dupatta, folded"
                  fill
                  sizes="(max-width: 1023px) 100vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-6">
                <Link href={gifts.href} className={PRIMARY}>
                  Shop gift boxes
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8">
              <h3 className="sr-only">Gift boxes</h3>
              <HomeProducts categories={gifts.categories} limit={3} columns={3} />
            </div>
          </div>
        </div>
      </section>

      {/* Brand story and Telangana heritage */}
      <section aria-labelledby="heritage-heading" className="pt-10 lg:pt-[72px]">
        <div className={CONTAINER}>
          <div className="rounded-[var(--radius-editorial)] bg-[var(--surface-subtle)] p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl">
              <h2 id="heritage-heading" className="font-display text-3xl sm:text-4xl text-[var(--text-primary)]">
                From the Pakka Telangana family
              </h2>
              <p className="mt-4 text-[var(--text-muted)] leading-relaxed">
                Telanganam is the shop of Pakka Telangana, the home-style kitchens in SR Nagar and Kompally,
                and the Telangana Dhaba folk stage. The same cooks grind our masalas, and the same artists
                play your pandugas.
              </p>
            </div>
            <ul className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
              {FAMILY_BRANDS.map((b) => (
                <li key={b.id} className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{b.name}</h3>
                  <p lang="te" className="font-telugu text-sm text-[var(--text-muted)]">
                    {b.te}
                  </p>
                  <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">{b.role}</p>
                  {b.href ? (
                    <a href={b.href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
                      {b.linkLabel ?? `Visit ${b.name}`}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
            <Link href="/about" className={`${TEXT_LINK} mt-4`}>
              Read our story
            </Link>
          </div>
        </div>
      </section>

      {/* Trust and quality: facts that are true of the shop today */}
      <section aria-labelledby="trust-heading" className="pt-10 lg:pt-[72px]">
        <div className={CONTAINER}>
          <h2 id="trust-heading" className="sr-only">
            Why shop with Telanganam
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 border-y border-[var(--border)] py-8">
            {TRUST.map((t) => (
              <li key={t.title} className="flex gap-3">
                <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-[var(--turmeric)]" />
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">{t.title}</p>
                  <p className="mt-1 text-sm text-[var(--text-muted)] leading-relaxed">{t.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
