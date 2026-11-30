import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { CategoryTabs, HomeProducts } from "@/components/home/HomeShopShowcase";
import { EventTiles } from "@/components/home/EventTiles";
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

      {/* Brand hero: the Telangana celebration photograph (folk drummers,
          Bathukamma, masalas and snacks, handloom sarees, gift hampers) fills
          the section as a decorative background. Overlay layers sit between
          photo and text (never opacity on the section, so text stays solid):
            1. phones: an even earth-brown wash, darkest where the text sits
            2. desktop: dark behind the text on the left, fading right so the
               sarees, gifts and dancers stay visible
            3. a soft top and bottom vignette for the header and next section */}
      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden bg-[var(--surface-deep)] lg:min-h-[min(84vh,780px)] lg:flex lg:items-center"
      >
        <Image
          src="/images/hero-celebration-2.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[40%_center] lg:object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(32,21,15,0.62)_0%,rgba(32,21,15,0.70)_35%,rgba(32,21,15,0.74)_70%,rgba(32,21,15,0.82)_100%)] lg:bg-[linear-gradient(90deg,rgba(32,21,15,0.86)_0%,rgba(32,21,15,0.78)_42%,rgba(32,21,15,0.56)_64%,rgba(32,21,15,0.22)_86%,rgba(32,21,15,0.12)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(32,21,15,0.30)_0%,rgba(32,21,15,0)_22%,rgba(32,21,15,0)_75%,rgba(32,21,15,0.40)_100%)]"
        />
        <div className={`${CONTAINER} w-full py-10 sm:py-16 lg:py-24`}>
          {/* Option A (chosen 1 Dec 2026): the About paragraph is the main text,
              in the heritage serif with the offerings in bold contrast-gold italic;
              the brand line above it is set in Cinzel inscription capitals with
              a gold gradient and diamond ornaments. */}
          <div className="max-w-[40rem] lg:max-w-[60rem] [text-shadow:0_1px_28px_rgba(20,12,8,0.5)]">
            <p lang="te" className="font-telugu text-base sm:text-lg font-medium text-[var(--turmeric)]">
              తెలంగాణ రుచులు, వేడుకలు, వన్నెలు
            </p>
            <h1 id="hero-heading" className="mt-3 sm:mt-4 flex items-center gap-4 [text-shadow:none] lg:sr-only">
              <span aria-hidden="true" className="hidden lg:flex items-center gap-1.5 shrink-0">
                <span className="h-px w-10 bg-gradient-to-r from-transparent to-[var(--turmeric)]" />
                <span className="h-2 w-2 rotate-45 bg-[var(--turmeric)]" />
              </span>
              <span className="font-inscription font-semibold uppercase text-[clamp(1rem,0.75rem+1vw,1.5rem)] lg:text-[clamp(1.2rem,0.4rem+1.05vw,1.45rem)] leading-[1.25] tracking-[0.06em] text-balance lg:whitespace-nowrap bg-[linear-gradient(100deg,#f7d58b_0%,#e4b65c_45%,#fbe7bd_70%,#e4b65c_100%)] bg-clip-text text-transparent [filter:drop-shadow(0_1px_10px_rgba(20,12,8,0.55))]">
                The original taste, celebrations &amp; weaves of Telangana
              </span>
              <span aria-hidden="true" className="hidden lg:flex items-center gap-1.5 shrink-0">
                <span className="h-2 w-2 rotate-45 bg-[var(--turmeric)]" />
                <span className="h-px w-10 bg-gradient-to-l from-transparent to-[var(--turmeric)]" />
              </span>
            </h1>
            <p className="mt-4 sm:mt-5 font-display font-medium text-[clamp(1.85rem,1.3rem+2.2vw,3.25rem)] leading-[1.18] tracking-[-0.01em] text-[var(--hero-text)]">
              Telanganam brings together Telangana&apos;s{" "}
              <strong className="font-bold italic text-[var(--hero-highlight)]">event experiences</strong>, authentic{" "}
              <strong className="font-bold italic text-[var(--hero-highlight)]">regional food</strong>,{" "}
              <strong className="font-bold italic text-[var(--hero-highlight)]">masalas</strong>,{" "}
              <strong className="font-bold italic text-[var(--hero-highlight)]">pindi vantalu</strong>,{" "}
              <strong className="font-bold italic text-[var(--hero-highlight)]">handloom sarees</strong>, traditional
              textiles and <strong className="font-bold italic text-[var(--hero-highlight)]">curated gifts</strong>, making
              the best of Telangana available for your occasions, your home and your loved ones across India.
            </p>
            <div className="mt-8 flex flex-col min-[420px]:flex-row min-[420px]:flex-wrap gap-3">
              <Link
                href={EVENTS_SECTION.href}
                className="[text-shadow:none] inline-flex items-center justify-center h-12 sm:h-[52px] rounded-[var(--radius-button)] bg-[var(--turmeric)] px-7 text-base font-semibold text-[var(--text-primary)] hover:bg-[#d9a748] transition-colors duration-150"
              >
                Plan an Event
              </Link>
              <Link
                href={kitchen.href}
                className="[text-shadow:none] inline-flex items-center justify-center h-12 sm:h-[52px] rounded-[var(--radius-button)] border border-[rgba(252,250,248,0.75)] bg-[rgba(20,12,8,0.25)] px-7 text-base font-semibold text-[var(--on-forest)] hover:bg-[rgba(252,250,248,0.1)] transition-colors duration-150"
              >
                Shop {kitchen.label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category discovery, in the mandatory order (CATEGORY_GROUPS) */}
      <nav aria-label="Shop and plan by category" id="sections" className="pt-10 lg:pt-[72px]">
        <ul className={`${CONTAINER} grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6`}>
          {CATEGORY_GROUPS.map((g) => (
            <li key={g.id}>
              <Link href={g.href} className="group block rounded-[var(--radius-card)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-subtle)]">
                  <Image
                    src={g.image}
                    alt=""
                    fill
                    sizes="(max-width: 1023px) 50vw, 330px"
                    className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <h2 className="mt-3 font-display text-xl sm:text-2xl text-[var(--text-primary)] group-hover:underline underline-offset-4">
                  {g.label}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--text-muted)] leading-snug">{g.line}</p>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div aria-hidden="true" className={`${CONTAINER} pt-10 lg:pt-[72px]`}>
        <div className="ikat-rule" />
      </div>

      {/* 01 Events & Celebrations: deep earth band; services, not products */}
      <section
        aria-labelledby="events-heading"
        id="events"
        data-home-section="events"
        className="mt-10 lg:mt-[72px] bg-[var(--surface-deep)]"
      >
        <div className={`${CONTAINER} ${BAND}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <SectionHeading n="01" id="events-heading" title="Events & Celebrations" te={EVENTS_SECTION.te} dark />
              <p className="mt-4 max-w-[50ch] text-[var(--on-forest-muted)] leading-relaxed">
                {EVENTS_SECTION.line} The cooks from our Pakka Telangana kitchens and the artists from the
                Telangana Dhaba stage, for your dawath, wedding or panduga.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center justify-center h-12 rounded-[var(--radius-button)] bg-[var(--turmeric)] px-6 text-sm sm:text-base font-semibold text-[var(--text-primary)] hover:bg-[#d9a748] transition-colors duration-150"
                >
                  Send an event enquiry
                </Link>
                <Link
                  href={EVENTS_SECTION.href}
                  className="inline-flex items-center justify-center h-12 rounded-[var(--radius-button)] border border-[var(--on-forest-muted)] px-6 text-sm sm:text-base font-semibold text-[var(--on-forest)] hover:bg-[rgba(252,250,248,0.08)] transition-colors duration-150"
                >
                  See all events
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 relative aspect-[16/10] overflow-hidden rounded-[var(--radius-editorial)]">
              <Image
                src={EVENTS_SECTION.image}
                alt="A Telangana celebration with traditional food and decoration"
                fill
                sizes="(max-width: 1023px) 100vw, 56vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="mt-10 lg:mt-14">
            <EventTiles tone="dark" />
          </div>
        </div>
      </section>

      {/* 02 Telanganam Kitchen: cream band, category tabs and product cards */}
      <section aria-labelledby="kitchen-heading" id="kitchen" data-home-section="kitchen" className="bg-[var(--surface-cream)]">
        <div className={`${CONTAINER} ${BAND}`}>
          <div className="flex flex-wrap items-end justify-between gap-6 mb-6">
            <div className="max-w-2xl">
              <SectionHeading n="02" id="kitchen-heading" title={kitchen.label} te={kitchen.te} />
              <p className="mt-4 text-[var(--text-muted)] leading-relaxed">
                Masalas roasted and stone-ground in small batches, and sakinalu, chekkalu, ariselu and
                sunnundalu made by hand.
              </p>
            </div>
            <Link href={kitchen.href} className={PRIMARY}>
              Shop {kitchen.label}
            </Link>
          </div>
          <CategoryTabs
            labelledBy="kitchen-heading"
            tabs={KITCHEN_LINKS.map((l, i) => ({ id: kitchen.categories[i], label: l.label, href: l.href }))}
          />
        </div>
      </section>

      {/* 03 Handlooms & Traditional Textiles: white editorial band */}
      <section
        aria-labelledby="handlooms-heading"
        id="handlooms"
        data-home-section="handlooms"
        className="bg-[var(--surface)] border-y border-[var(--border)]"
      >
        <div className={`${CONTAINER} ${BAND}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-center">
            <div className="relative aspect-[4/5] max-h-[640px] overflow-hidden rounded-[var(--radius-editorial)] bg-[var(--surface-subtle)]">
              <Image
                src="/images/gadwal-saree-photo.jpg"
                alt="Gadwal saree with a woven silk border"
                fill
                sizes="(max-width: 767px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div>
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
              <div className="mt-7">
                <Link href={handlooms.href} className={PRIMARY}>
                  Explore {handlooms.label}
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-10 lg:mt-14">
            <h3 className="sr-only">Handloom pieces</h3>
            <HomeProducts categories={handlooms.categories} />
          </div>
        </div>
      </section>

      {/* 04 Gifts & Festive Hampers: turmeric-tint band, curated boxes */}
      <section aria-labelledby="gifts-heading" id="gifts" data-home-section="gifts" className="bg-[var(--turmeric-tint)]">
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
