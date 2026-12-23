import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { CategoryTabs, HomeProducts, IfProducts, PaymentTrustFact } from "@/components/home/HomeShopShowcase";
import { HeroBanners } from "@/components/home/HeroBanners";
import { RAIL } from "@/components/home/CollectionCards";
import { Reveal } from "@/components/ui/Reveal";
import { HOME_BANNERS } from "@/data/banners";
import { CATEGORY_GROUPS, KITCHEN_LINKS, SHOP_SECTIONS } from "@/data/sections";
import { CATEGORIES, getProductBySlug } from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";
import { SITE_URL, absoluteUrl, jsonLd } from "@/lib/site";
import { receiptSecret } from "@/lib/receipt-server";
import { TrustItem, TrustStrip } from "@/components/home/TrustStrip";
import { formatInr } from "@/lib/format";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Telangaanam: everything Telangana, in one place",
    description:
      "Catering, festivals and cultural events, masalas, pindi vantalu, Pochampally handlooms and gift boxes from one Telangana family.",
    url: "/",
    type: "website",
    siteName: "Telangaanam",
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
    "Telangana catering, festivals and cultural events, stone-ground masalas, handmade pindi vantalu and Pochampally handlooms from Hyderabad.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  ...(SITE_CONFIG.phone ? { telephone: SITE_CONFIG.phone } : {}),
  ...(SITE_CONFIG.instagram ? { sameAs: [SITE_CONFIG.instagram] } : {}),
};

// Home Events band: the three services, each with one booking button.
// The href opens /book with that service already chosen in the form.
const EVENT_SERVICES = [
  {
    id: "catering",
    title: "Catering",
    cta: "Book catering",
    href: "/book?service=" + encodeURIComponent("Telangana catering"),
    details: "/events/catering",
    detailsLabel: "What’s in catering",
    image: "/images/service-catering-feast.jpg",
    alt: "A caterer serving mutton curry from a brass vessel to a guest in a silk saree at an outdoor feast",
  },
  {
    id: "pandugas",
    title: "Festivals",
    cta: "Book a festival",
    href: "/book?service=" + encodeURIComponent("Maisamma / Yellamma festival"),
    details: "/events/festivals",
    detailsLabel: "What’s in a festival",
    image: "/images/service-festivals-three.jpg",
    alt: "Three Telangana festivals: a woman with a flower-stacked Bathukamma, a woman carrying a Bonam on her head, and a devotee with a jaggery offering for the Sammakka Saralamma Jathara",
  },
  {
    id: "artists",
    title: "Book an artist",
    cta: "Book an artist",
    href: "/book?service=" + encodeURIComponent("Folk performance"),
    details: "/events/artists",
    detailsLabel: "About the artists",
    image: "/images/service-artists-troupe.jpg",
    alt: "A folk singer in a green saree, a dappu player and a storyteller with hand cymbals performing for a village audience",
  },
];

const [kitchen, handlooms, gifts] = (["food", "handlooms", "gifts"] as const).map(
  (id) => SHOP_SECTIONS.find((s) => s.id === id)!,
);
const categoryTagline = (id: string) => CATEGORIES.find((c) => c.id === id)?.tagline ?? "";

// Category tiles, in the mandatory order. Each has its own photo, so the
// home page does not open with a picture repeated lower down. What we sell
// stands on a backdrop of its own colour; Events is a real moment with people.
const TILE_PHOTO: Record<string, { image: string; focus?: string }> = {
  events: { image: "/images/section-events.jpg" },
  food: { image: "/images/section-kitchen.jpg" },
  handlooms: { image: "/images/section-handlooms.jpg" },
  gifts: { image: "/images/section-gifts.jpg" },
};
const TILE_CUE = { events: "Plan an event", food: "Shop food", handlooms: "Shop handlooms", gifts: "Shop gifts" };
const CATEGORY_TILES = CATEGORY_GROUPS.map((g) => ({
  href: g.href,
  title: g.label,
  cue: TILE_CUE[g.id],
  image: TILE_PHOTO[g.id]?.image ?? g.image,
  focus: TILE_PHOTO[g.id]?.focus,
}));

// Handloom collections (HM-16 to HM-18, cues HM-28 to HM-30)
const HANDLOOM_COLLECTIONS = [
  {
    href: "/handlooms?fabric=silk",
    title: "Silk",
    line: "Pochampally double ikat and Gadwal silk",
  },
  {
    href: "/handlooms?fabric=cotton",
    title: "Cotton",
    line: "Ikat sarees and dupattas",
  },
  {
    href: "/handlooms?fabric=fabric",
    title: "Fabric by the metre",
    line: "Pochampally ikat, 44 inches wide, cut to order",
  },
];

const gadwal = getProductBySlug("gadwal-saree");

// Licence credit for the Gadwal photo (CC BY-SA), a 44px link row
function PhotoCredit() {
  if (!gadwal?.imageCredit) return null;
  return (
    <p className="text-xs text-[var(--text-muted)]">
      <a
        href={gadwal.imageCredit.href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-[var(--text-primary)]"
      >
        {gadwal.imageCredit.text}
      </a>
    </p>
  );
}

// Verified facts only: each one is true of the shop or catalog today
// (HM-20 to HM-22). The tracking-link wording (HM-21) only holds while the
// receipt key is set, so without it the fact keeps today's words.
function trustFacts() {
  return [
    {
      title: "Free delivery",
      body: `Over ${formatInr(SITE_CONFIG.freeDeliveryThresholdHyderabad)} in Hyderabad, ${formatInr(SITE_CONFIG.freeDeliveryThresholdIndia)} across India.`,
    },
    { title: categoryTagline("masalas"), body: "Roasted and ground in small batches." },
    { title: categoryTagline("handlooms"), body: "Sarees, dupattas and fabric." },
    {
      title: "Track every order",
      body: receiptSecret() ? "With a link that opens on any phone." : "With your order and mobile number.",
    },
  ];
}

// Two large photos after the kitchen rail, one for each half of the kitchen
const KITCHEN_FEATURES = [
  { title: "Stone-ground masalas", href: KITCHEN_LINKS[0].href, cta: "Shop masalas", image: "/images/mutton-masala-close.jpg" },
  { title: "Handmade pindi vantalu", href: KITCHEN_LINKS[1].href, cta: "Shop pindi vantalu", image: "/images/murukulu-close.jpg" },
];

/* The large feature, after flamingoestate.com: a rounded photo, the title in
   big type centred under it, one filled pill. The photo and the title are one
   link; the pill sits above it with its own. */
function Feature({
  title,
  href,
  image,
  alt = "",
  cta,
  ctaHref,
  sizes,
}: {
  title: string;
  href: string;
  image: string;
  alt?: string;
  cta: string;
  ctaHref: string;
  sizes: string;
}) {
  return (
    <div className="media-card group relative h-full items-center text-center">
      <div className="card-media relative aspect-square w-full !rounded-[var(--radius-editorial)] lg:!rounded-[28px]">
        <Image src={image} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
      <h3 className="mt-5 !font-[family-name:var(--heading)] text-[clamp(1.75rem,2.7vw,2.75rem)] !font-normal leading-[1.1] tracking-[-0.015em] text-balance">
        <Link href={href} className="after:absolute after:inset-0 after:content-['']">
          {title}
        </Link>
      </h3>
      <ButtonLink href={ctaHref} variant="primary" size="sm" className="relative z-10 mt-4 !px-6">
        {cta}
      </ButtonLink>
    </div>
  );
}

const HEAD = "type-editorial-l text-center";

export default function HomePage() {
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ORGANIZATION) }} />

      {/* Home banners (src/data/banners.ts): one wide picture at a time,
          each opening its section, with the pause button (P10). The words
          on the pictures are repeated in the alt text. */}
      <section aria-labelledby="hero-heading" className="bg-[var(--surface)]">
        <h1 id="hero-heading" className="sr-only">
          The original taste, celebrations &amp; weaves of Telangana
        </h1>
        <HeroBanners banners={HOME_BANNERS} />
      </section>

      {/* Category tiles, in the mandatory order (CATEGORY_GROUPS) */}
      <nav aria-labelledby="sections-heading" id="sections" className="section-y">
        <div className="container-page">
          <h2 id="sections-heading" className={`${HEAD} section-head`}>
            Everything Telangana, in one place
          </h2>
          <Reveal as="ul" className="grid grid-cols-2 gap-x-3 gap-y-7 lg:grid-cols-4 lg:gap-x-5">
            {CATEGORY_TILES.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="media-card group items-center text-center">
                  <div className="card-media relative aspect-[4/5] w-full !rounded-[14px] lg:!rounded-[var(--radius-editorial)]">
                    <Image
                      src={t.image}
                      alt=""
                      fill
                      sizes="(max-width: 1023px) 50vw, 25vw"
                      style={t.focus ? { objectPosition: t.focus } : undefined}
                      className="object-cover"
                    />
                  </div>
                  <h3 className="type-name mt-3">{t.title}</h3>
                  <span className="mt-0.5 text-sm text-[var(--text-muted)] underline-offset-4 group-hover:underline">{t.cue}</span>
                </Link>
              </li>
            ))}
          </Reveal>
        </div>
      </nav>

      {/* Events: three features. The photo and name open the service's page,
          the pill opens the enquiry form with that service chosen. */}
      <section aria-labelledby="events-heading" id="events" data-home-section="events" className="pb-[var(--section-y)]">
        <div className="container-page">
          <h2 id="events-heading" className={`${HEAD} section-head`}>
            Events &amp; celebrations
          </h2>
          <Reveal as="ul" className={`${RAIL} grid grid-cols-1 sm:grid-cols-3 sm:gap-5`}>
            {EVENT_SERVICES.map((s) => (
              <li key={s.id}>
                <Feature
                  title={s.title}
                  href={s.details}
                  image={s.image}
                  alt={s.alt}
                  cta={s.cta}
                  ctaHref={s.href}
                  sizes="(max-width: 639px) 78vw, 33vw"
                />
              </li>
            ))}
          </Reveal>
          <p className="mt-6 text-center">
            <Link href="/book" className={buttonClasses({ variant: "quiet" })}>
              Send an enquiry
            </Link>
          </p>
        </div>
      </section>

      {/* Telangaanam Kitchen: intro (HM-12), category tabs and a
          rail of real cards; with nothing to show, HM-14 and one link */}
      <section aria-labelledby="kitchen-heading" id="kitchen" data-home-section="kitchen" className="pb-[var(--section-y)]">
        <div className="container-page">
          <h2 id="kitchen-heading" className={`${HEAD} mb-2`}>
            {kitchen.label}
          </h2>
          <CategoryTabs
            labelledBy="kitchen-heading"
            all={{ label: "All", href: kitchen.href, viewAll: "View all kitchen products" }}
            tabs={KITCHEN_LINKS.map((l, i) => ({ id: kitchen.categories[i], label: l.label, href: l.href }))}
            empty={
              <p className="text-[17px] text-[var(--text-primary)]">
                New batches are on their way.{" "}
                <Link href={kitchen.href} className={buttonClasses({ variant: "quiet", className: "inline-flex" })}>
                  See everything in the kitchen.
                </Link>
              </p>
            }
          />
          <Reveal as="ul" className="mt-[var(--section-y)] grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:gap-x-8">
            {KITCHEN_FEATURES.map((k) => (
              <li key={k.href}>
                <Feature title={k.title} href={k.href} image={k.image} cta={k.cta} ctaHref={k.href} sizes="(max-width: 639px) 100vw, 50vw" />
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Handlooms: the same short shape as the kitchen: heading, the
          three collections as links, then the pieces in one row */}
      <section aria-labelledby="handlooms-heading" id="handlooms" data-home-section="handlooms" className="pb-[var(--section-y)]">
        <div className="container-page">
          <h2 id="handlooms-heading" className={HEAD}>
            Handlooms from Pochampally and Gadwal
          </h2>
          <ul aria-label="Handloom collections" className="mb-5 mt-2 flex flex-wrap justify-center gap-x-7">
            {HANDLOOM_COLLECTIONS.map((c) => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  title={c.line}
                  className="inline-flex min-h-11 items-center text-base text-[var(--text-muted)] underline-offset-[6px] hover:text-[var(--text-primary)] hover:underline"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
          <h3 className="sr-only">Handloom pieces</h3>
          <HomeProducts categories={handlooms.categories} label="Handloom pieces" />
          <p className="mt-4 text-center">
            <Link href={handlooms.href} className={buttonClasses({ variant: "quiet" })}>
              Shop handlooms
            </Link>
          </p>
          <div className="text-center">
            <PhotoCredit />
          </div>
        </div>
      </section>

      {/* Gifts: shown only with gift boxes */}
      <IfProducts categories={gifts.categories}>
        <section aria-labelledby="gifts-heading" id="gifts" data-home-section="gifts" className="pb-[var(--section-y)]">
          <div className="container-page">
            <h2 id="gifts-heading" className={`${HEAD} section-head`}>
              Gift boxes for weddings and festivals
            </h2>
            <h3 className="sr-only">Gift boxes</h3>
            <HomeProducts categories={gifts.categories} limit={3} columns={3} label="Gift boxes" />
            <p className="mt-6 text-center">
              <Link href={gifts.href} className={buttonClasses({ variant: "quiet" })}>
                View all gift boxes
              </Link>
            </p>
          </div>
        </section>
      </IfProducts>

      {/* One sentence about who makes this, then the shop's facts */}
      <section aria-labelledby="family-heading" className="bg-[var(--surface-subtle)] py-16 lg:py-24">
        <div className="container-page flex flex-col items-center gap-6 text-center">
          <h2 id="family-heading" className="type-editorial-xl max-w-[24ch]">
            Food, weaves and celebrations from one Telangana family.
          </h2>
          <ButtonLink href="/about" variant="primary" size="sm" className="!px-6">
            Read our story
          </ButtonLink>
        </div>
      </section>

      <TrustStrip>
        {trustFacts().map((t) => (
          <TrustItem key={t.title} {...t} />
        ))}
        <PaymentTrustFact />
      </TrustStrip>
    </div>
  );
}
