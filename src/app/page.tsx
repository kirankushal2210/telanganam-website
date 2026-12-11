import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { CategoryTabs, HomeProducts, IfProducts, PaymentTrustFact } from "@/components/home/HomeShopShowcase";
import { HeroBanners } from "@/components/home/HeroBanners";
import { CollectionCards, type CollectionItem } from "@/components/home/CollectionCards";
import { Reveal } from "@/components/ui/Reveal";
import { HOME_BANNERS } from "@/data/banners";
import { CATEGORY_GROUPS, KITCHEN_LINKS, SHOP_SECTIONS } from "@/data/sections";
import { CATEGORIES, getProductBySlug } from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";
import { SITE_URL, absoluteUrl, jsonLd } from "@/lib/site";
import { receiptSecret } from "@/lib/receipt-server";
import { CheckIcon } from "@/components/brand/Icons";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Telanganam: everything Telangana, in one place",
    description:
      "Catering, festivals and cultural events, masalas, pindi vantalu, Pochampally handlooms and gift boxes from one Telangana family.",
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
    line: "Telangana meals for dawaths at home, weddings, functions and office lunches.",
    cta: "Book catering",
    href: "/book?service=" + encodeURIComponent("Telangana catering"),
    details: "/events/catering",
    detailsLabel: "What’s in catering",
    image: "/images/catering.jpg",
    alt: "A Telangana meal on a banana leaf: bagara rice, mutton curry, dal and sakinalu, with marigolds",
  },
  {
    id: "pandugas",
    title: "Festivals",
    line: "Maisamma and Yellamma festivals and Bonalu at your place, with live stations.",
    cta: "Book a festival",
    href: "/book?service=" + encodeURIComponent("Maisamma / Yellamma festival"),
    details: "/events/festivals",
    detailsLabel: "What’s in a festival",
    image: "/images/events.jpg",
    alt: "Dappu drummers at a night celebration under marigold garlands and lights",
  },
  {
    id: "artists",
    title: "Book an artist",
    line: "Dappu drummers, folk singers and storytellers from the Telangana Dhaba stage.",
    cta: "Book an artist",
    href: "/book?service=" + encodeURIComponent("Folk performance"),
    details: "/events/artists",
    detailsLabel: "About the artists",
    image: "/images/service-artists.jpg",
    alt: "Folk singers with microphones and women drummers in sarees performing on stage",
  },
];

const [kitchen, handlooms, gifts] = (["food", "handlooms", "gifts"] as const).map(
  (id) => SHOP_SECTIONS.find((s) => s.id === id)!,
);
const categoryTagline = (id: string) => CATEGORIES.find((c) => c.id === id)?.tagline ?? "";

// Category cards (HM-2 to HM-8): the craft line and the cue for each group
const CATEGORY_WORDS: Record<string, { line: string; cue: string }> = {
  events: { line: "Catering, festivals and folk artists, across Hyderabad and Telangana", cue: "Plan an event" },
  food: { line: "Stone-ground masalas and handmade pindi vantalu", cue: "Shop the kitchen" },
  handlooms: { line: "Pochampally ikat and Gadwal, handwoven", cue: "Shop handlooms" },
  gifts: { line: "Masalas, pindi vantalu and ikat, boxed for gifting", cue: "Shop gifts" },
};
const CATEGORY_CARDS: CollectionItem[] = CATEGORY_GROUPS.map((g) => ({
  href: g.href,
  image: g.image,
  title: g.label,
  line: CATEGORY_WORDS[g.id]?.line ?? g.line,
  cue: CATEGORY_WORDS[g.id]?.cue ?? `Shop ${g.label.toLowerCase()}`,
}));

// Handloom collections (HM-16 to HM-18, cues HM-28 to HM-30)
const HANDLOOM_COLLECTIONS: CollectionItem[] = [
  {
    href: "/handlooms?fabric=silk",
    image: "/images/ikat-silk-saree.jpg",
    title: "Silk",
    line: "Pochampally double ikat and Gadwal silk",
    cue: "Shop silk sarees",
  },
  {
    href: "/handlooms?fabric=cotton",
    image: "/images/ikat-cotton-saree.jpg",
    title: "Cotton",
    line: "Ikat sarees and dupattas",
    cue: "Shop cotton sarees and dupattas",
  },
  {
    href: "/handlooms?fabric=fabric",
    image: "/images/ikat-fabric.jpg",
    title: "Fabric by the metre",
    line: "Pochampally ikat, 44 inches wide, cut to order",
    cue: "Shop fabric by the metre",
  },
];

// Craft stories (HM-24 to HM-27): only the four facts of owner decision 7
const gadwal = getProductBySlug("gadwal-saree");
const STORIES: CollectionItem[] = [
  {
    href: "/handlooms?fabric=silk",
    image: "/images/ikat-fabric.jpg",
    title: "Pochampally double ikat",
    line: "The pattern is dyed into the threads before a single row is woven.",
    cue: "Explore Pochampally ikat",
  },
  {
    href: "/shop/gadwal-saree",
    image: gadwal?.image ?? "/images/gadwal-saree-photo.jpg",
    title: "Gadwal’s GI-tagged interlocked border",
    line: "The body and the contrast silk border are interlocked on the loom by the kuttu technique.",
    cue: "See the Gadwal saree",
  },
  {
    href: "/food?category=masalas",
    image: "/images/boti-masala.jpg",
    title: "Stone-ground in our own kitchen",
    line: "Whole spices roasted and ground in small batches, the Pakka Telangana way.",
    cue: "Explore masalas",
  },
  {
    href: "/events/artists",
    image: "/images/service-folk.jpg",
    title: "The Telangana Dhaba stage",
    line: "About 300 artists on the Telangana Dhaba stage in 3 months.",
    cue: "See the artists",
  },
];

// Licence credit for the Gadwal photo (CC BY-SA), a 44px link row
function PhotoCredit({ prefix = "" }: { prefix?: string }) {
  if (!gadwal?.imageCredit) return null;
  return (
    <p className="text-xs text-[var(--text-muted)]">
      <a
        href={gadwal.imageCredit.href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-[var(--text-primary)]"
      >
        {prefix}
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
    { title: categoryTagline("masalas"), body: "Masalas roasted and ground in small batches in Hyderabad." },
    { title: categoryTagline("handlooms"), body: "Sarees, dupattas and fabric from Telangana's handloom towns." },
    { title: "Prices include GST", body: "The delivery charge for your PIN code is shown before you order." },
    {
      title: "Track every order",
      body: receiptSecret()
        ? "Your confirmation page gives you a tracking link that opens on any phone or computer."
        : "Use your order number and mobile number on the tracking page.",
    },
  ];
}

const HEAD = "flex flex-wrap items-end justify-between gap-x-6 gap-y-3 section-head";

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

      {/* Category cards (P5), in the mandatory order (CATEGORY_GROUPS):
          photo, then name, craft line and cue below it, never on it */}
      <nav aria-labelledby="sections-heading" id="sections" className="pt-[var(--section-y)]">
        <div className="container-page">
          <div className="section-head text-center">
            <h2 id="sections-heading" className="type-editorial-l font-sans font-semibold tracking-[-0.02em]">
              Everything Telangana, in one place
            </h2>
          </div>
          <CollectionCards items={CATEGORY_CARDS} ratio="4/5" columns={4} headingLevel="h3" />
          <div aria-hidden="true" className="ikat-rule mt-[var(--section-y)]" />
        </div>
      </nav>

      {/* Events: light band (owner choice, P3 option). The one primary is the enquiry
          beside the heading; each service card keeps a secondary booking
          button that opens the form with that service chosen. */}
      <section
        aria-labelledby="events-heading"
        id="events"
        data-home-section="events"
        className="band-white section-y mt-[var(--section-y)]"
      >
        <div className="container-page">
          <div className="section-head grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12">
            <div className="max-w-[46rem]">
              <h2 id="events-heading" className="type-editorial-l">
                Events &amp; celebrations
              </h2>
              <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.6] text-[var(--text-muted)]">
                Pick what you’re planning and tell us the date and number of guests. Our Hyderabad team plans the rest
                with you on WhatsApp or a call.
              </p>
            </div>
            <div>
              <ButtonLink href="/book" variant="primary" size="md">
                Send an enquiry
              </ButtonLink>
            </div>
          </div>
          <Reveal as="ul" className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-8 md:gap-x-6 lg:gap-x-8">
            {EVENT_SERVICES.map((s) => (
              <li
                key={s.id}
                data-page-theme="light"
                className="media-card flex flex-col overflow-hidden rounded-[var(--radius-editorial)] border border-[var(--border)] bg-[var(--surface)]"
              >
                <div className="card-media relative aspect-[4/3] overflow-hidden bg-[var(--surface-subtle)]">
                  <Image src={s.image} alt={s.alt} fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-sans text-[22px] font-semibold leading-tight text-[var(--text-primary)]">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.55] text-[var(--text-muted)]">{s.line}</p>
                  <div className="mt-auto grid justify-items-start gap-1 pt-5">
                    <ButtonLink href={s.href} variant="secondary" size="md" full>
                      {s.cta}
                    </ButtonLink>
                    <ButtonLink href={s.details} variant="quiet" className="-ml-1">
                      {s.detailsLabel}
                    </ButtonLink>
                  </div>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Telanganam Kitchen: cream band, intro (HM-12), category tabs and a
          rail of real cards; with nothing to show, HM-14 and one link */}
      <section aria-labelledby="kitchen-heading" id="kitchen" data-home-section="kitchen" className="band-cream section-y">
        <div className="container-page">
          <div className={HEAD}>
            <div className="max-w-[46rem]">
              <h2 id="kitchen-heading" className="type-editorial-l">
                {kitchen.label}
              </h2>
              <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.6] text-[var(--text-muted)]">
                Stone-ground masalas and handmade pindi vantalu from our Hyderabad kitchens.
              </p>
            </div>
          </div>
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
        </div>
      </section>

      {/* Handlooms: white band. The craft note as a StoryBlock (P6), then the
          three collections (cards from 768px, chips on phones), then pieces */}
      <section aria-labelledby="handlooms-heading" id="handlooms" data-home-section="handlooms" className="band-white section-y">
        <div className="container-page">
          <div className={HEAD}>
            <div className="max-w-[46rem]">
              <h2 id="handlooms-heading" className="type-editorial-l">
                Handlooms from Pochampally and Gadwal
              </h2>
            </div>
            <ButtonLink href={handlooms.href} variant="quiet" className="-mr-1">
              View all handlooms
            </ButtonLink>
          </div>
          {/* The craft note beside the one large textile photograph (P6
              layout: photo 7 / text 5 from 1024px). No title: copy.md has
              none for it, and the band heading already names the craft. */}
          <Reveal className="section-head grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
            <figure className="lg:col-span-7">
              <div className="card-media relative aspect-[4/3] overflow-hidden rounded-[var(--radius-editorial)] bg-[var(--surface-subtle)]">
                <Image
                  src={gadwal?.image ?? "/images/gadwal-saree-photo.jpg"}
                  alt="A Gadwal saree in turmeric yellow with a magenta silk border and pallu"
                  fill
                  sizes="(max-width: 1023px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>
              <figcaption>
                <PhotoCredit />
              </figcaption>
            </figure>
            <p className="min-w-0 max-w-[46ch] text-[17px] leading-[1.6] text-[var(--text-muted)] lg:col-span-5">
              {handlooms.line} Pochampally double ikat has its pattern dyed into the thread before weaving; Gadwal sarees
              carry interlocked silk borders.
            </p>
          </Reveal>
          <ul className="mb-8 flex flex-wrap gap-2 md:hidden" aria-label="Handloom collections">
            {HANDLOOM_COLLECTIONS.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className={buttonClasses({ variant: "chip", size: "sm" })}>
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
          <Reveal className="section-head hidden md:block">
            <CollectionCards items={HANDLOOM_COLLECTIONS} ratio="4/3" columns={3} />
          </Reveal>
          <h3 className="sr-only">Handloom pieces</h3>
          <HomeProducts categories={handlooms.categories} label="Handloom pieces" />
        </div>
      </section>

      {/* Gifts: turmeric band, 4 / 8 columns; shown only with gift boxes.
          The three boxes are a rail on phones and a grid from 768px (P20). */}
      <IfProducts categories={gifts.categories}>
        <section aria-labelledby="gifts-heading" id="gifts" data-home-section="gifts" className="band-turmeric section-y">
          <div className="container-page grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 id="gifts-heading" className="type-editorial-l">
                Gift boxes for weddings and festivals
              </h2>
              <p className="mt-4 max-w-[60ch] text-[17px] leading-[1.6] text-[var(--text-muted)]">{gifts.line}</p>
              <div className="card-media relative mt-6 aspect-[4/3] overflow-hidden rounded-[var(--radius-editorial)] bg-[var(--surface-subtle)]">
                <Image
                  src="/images/ikat-dupatta.jpg"
                  alt="Pochampally ikat dupatta, folded"
                  fill
                  sizes="(max-width: 1023px) 100vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-4">
                <ButtonLink href={gifts.href} variant="quiet" className="-ml-1">
                  View all gift boxes
                </ButtonLink>
              </div>
            </div>
            <div className="lg:col-span-8">
              <h3 className="sr-only">Gift boxes</h3>
              <HomeProducts categories={gifts.categories} limit={3} columns={3} label="Gift boxes" />
            </div>
          </div>
        </section>
      </IfProducts>

      {/* Craft stories (HM-23 to HM-27): owner decision 7 facts only */}
      <section aria-labelledby="stories-heading" className="section-y">
        <div className="container-page">
          <div className={HEAD}>
            <h2 id="stories-heading" className="type-editorial-l">
              Craft stories
            </h2>
          </div>
          <Reveal>
            <CollectionCards items={STORIES} ratio="3/2" columns={2} className="xl:grid-cols-4 xl:gap-x-6" />
          </Reveal>
          <div className="mt-2">
            <PhotoCredit prefix="Gadwal saree story: " />
          </div>
        </div>
      </section>

      {/* Trust row: facts that are true of the shop today (HM-20 to HM-22) */}
      <section aria-labelledby="trust-heading" className="pb-[var(--section-y)]">
        <div className="container-page">
          <div className="border-y border-[var(--border)] py-8">
            <h2 id="trust-heading" className="type-panel">
              Good to know before you order
            </h2>
            <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {trustFacts().map((t) => (
                <li key={t.title} className="flex gap-3">
                  <CheckIcon className="mt-1 w-[18px] h-[18px] shrink-0 text-[var(--ink)]" />
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{t.title}</p>
                    <p className="mt-1 text-sm leading-[1.55] text-[var(--text-muted)]">{t.body}</p>
                  </div>
                </li>
              ))}
              <PaymentTrustFact />
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
