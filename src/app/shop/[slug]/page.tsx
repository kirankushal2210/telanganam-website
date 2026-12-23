import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  PRODUCTS,
  getCategoryMeta,
  getProductBySlug,
  isExportable,
  productPhotos,
  showsVegMark,
  type Product,
} from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";
import { SHOP_SECTIONS, sectionForCategory } from "@/data/sections";
import { internationalEnabled } from "@/lib/international";
import { absoluteUrl, jsonLd } from "@/lib/site";
import { ProductReviews } from "@/components/reviews/ProductReviews";
import { ProductRow } from "@/components/shop/ProductRail";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { ProductFold } from "@/components/shop/ProductFold";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { VegMark } from "@/components/shop/VegMark";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  const path = `/shop/${product.slug}`;
  const description = `${product.shortDesc.replace(/\.$/, "")}. Buy ${product.name} online from Telangaanam.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${product.name} | Telangaanam`,
      description,
      url: path,
      images: [{ url: product.image, alt: product.name }],
    },
  };
}

// Product and breadcrumb data for search results: name, photo and price in
// rupees. Stock is left out until stock tracking (build step 7) is live, so
// search never shows an item as available when it isn't.
function productJsonLd(product: Product, categoryLabel: string) {
  const section = sectionForCategory(product.category);
  const url = absoluteUrl(`/shop/${product.slug}`);
  const prices = SITE_CONFIG.showStarterPrices
    ? product.variants
        .map((v) => v.price)
        .filter((p): p is number => typeof p === "number" && p > 0)
    : [];
  const offers =
    prices.length === 0
      ? undefined
      : prices.length === 1
        ? {
            "@type": "Offer",
            price: prices[0],
            priceCurrency: "INR",
            url,
          }
        : {
            "@type": "AggregateOffer",
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: prices.length,
            priceCurrency: "INR",
            url,
          };

  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      alternateName: product.te,
      description: product.shortDesc,
      image: productPhotos(product).map((src) => absoluteUrl(src)),
      sku: product.id,
      category: categoryLabel,
      brand: { "@type": "Brand", name: "Telangaanam" },
      ...(offers ? { offers } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: section.label, item: absoluteUrl(section.href) },
        ...(section.categories.length > 1
          ? [
              {
                "@type": "ListItem",
                position: 3,
                name: categoryLabel,
                item: absoluteUrl(`${section.href}?category=${product.category}`),
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: section.categories.length > 1 ? 4 : 3,
          name: product.name,
          item: url,
        },
      ],
    },
  ];
}

export default async function ProductDetailPage({
  params,
}: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const category = getCategoryMeta(product.category);
  const section = sectionForCategory(product.category);
  const textile = product.category === "handlooms";
  const categoryHref =
    section.categories.length > 1 ? `${section.href}?category=${category.id}` : section.href;
  // The same shelf first, then the same section, then the rest of the shop
  const closeness = (p: Product) =>
    p.category === product.category ? 0 : section.categories.includes(p.category) ? 1 : 2;
  const related = PRODUCTS.filter((p) => p.slug !== product.slug)
    .sort((a, b) => closeness(a) - closeness(b))
    .slice(0, 8);
  // The other shelves, for the pills at the foot of the page
  const shelves = SHOP_SECTIONS.flatMap((sec) =>
    sec.categories.map((id) => ({
      id,
      href: sec.categories.length > 1 ? `${sec.href}?category=${id}` : sec.href,
      label: sec.categories.length > 1 ? getCategoryMeta(id).label : sec.label,
    })),
  ).filter((c) => c.id !== product.category);

  // Only fields the catalog actually has; empty ones are left out
  const material = product.ingredientsOrMaterial.length ? (
    <ul className="space-y-1">
      {product.ingredientsOrMaterial.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  ) : null;
  const allergens =
    product.veg === undefined
      ? null
      : product.allergens?.length
        ? `Contains ${product.allergens.join(", ").toLowerCase()}`
        : "None of the listed ingredients is a common allergen";
  const folds = [
    { label: textile ? "Care" : "How to use", value: product.preparationOrCare || null },
    { label: textile ? "Origin" : "Origin & shelf life", value: product.shelfLifeOrOrigin || null },
  ].filter((row) => row.value);

  // Pack details the Legal Metrology and FSSAI rules ask an online shop to
  // show. One the business hasn't given yet is left out here and listed in
  // Admin > Dashboard: fill in data/config.ts before taking real orders
  const food = product.veg !== undefined;
  const legal = SITE_CONFIG.legal;
  const packInfo: { label: string; value: React.ReactNode }[] = [
    ...(food && product.veg && showsVegMark(product)
      ? [{ label: "Type", value: <VegMark kind={product.veg} /> }]
      : []),
    { label: textile ? "Sizes" : "Net quantity", value: product.variants.map((v) => v.weightOrMeasure).join(", ") },
    ...(food && SITE_CONFIG.fssai ? [{ label: "FSSAI licence", value: SITE_CONFIG.fssai }] : []),
    { label: "Price", value: "The price shown is the MRP, inclusive of all taxes" },
    ...(legal.name || legal.registeredAddress
      ? [
          {
            label: food ? "Manufactured and packed by" : "Marketed by",
            value: [legal.name, legal.registeredAddress].filter(Boolean).join(", "),
          },
        ]
      : []),
    { label: "Country of origin", value: SITE_CONFIG.countryOfOrigin },
    ...(internationalEnabled()
      ? [
          {
            label: "Delivery outside India",
            value: isExportable(product)
              ? "Yes. Prices are in rupees; the delivery charge is confirmed on WhatsApp before dispatch."
              : "No. Fresh sweets are delivered within India only.",
          },
        ]
      : []),
    {
      label: "Consumer care",
      value: (
        <>
          {SITE_CONFIG.email ? `${SITE_CONFIG.email} · ` : null}
          {SITE_CONFIG.phone ? `${SITE_CONFIG.phone} · ` : null}
          <Link href="/contact" className="text-link">
            Contact page
          </Link>
        </>
      ),
    },
  ];

  return (
    // Phones reserve room under the page for the pinned purchase bar
    <div className="pb-[88px] lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(productJsonLd(product, category.label)),
        }}
      />
      {/* After flamingoestate.com (owner, 23 December 2026): the photos stay
          in view on the left while the buying panel, with the story and the
          folds under it, scrolls past on the right. On phones it is one
          column: photos, panel. */}
      <div className="container-page pb-[var(--section-y)] pt-2 lg:pt-4">
        <div className="pdp-grid grid grid-cols-1 lg:justify-center lg:gap-x-8 xl:gap-x-10">
          {/* One line on phones (audit #14): the product crumb repeats the h1,
              so it is visually hidden there but still read */}
          <nav aria-label="Breadcrumb" className="min-w-0 lg:col-start-2 lg:row-start-1">
            <ol className="flex flex-wrap max-sm:flex-nowrap max-sm:overflow-hidden items-center gap-x-1.5 text-[13px] text-[var(--text-muted)]">
              <li>
                <Link href="/" className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
                  Home
                </Link>
              </li>
              <li className="flex shrink-0 items-center gap-1.5">
                <span aria-hidden="true">/</span>
                <Link href={section.href} className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
                  {section.label}
                </Link>
              </li>
              {section.categories.length > 1 ? (
                <li className="flex min-w-0 items-center gap-1.5 truncate">
                  <span aria-hidden="true">/</span>
                  <Link href={categoryHref} className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
                    {category.label}
                  </Link>
                </li>
              ) : null}
              <li className="flex items-center gap-1.5 max-sm:sr-only">
                <span aria-hidden="true">/</span>
                <span aria-current="page" className="text-[var(--text-primary)]">
                  {product.name}
                </span>
              </li>
            </ol>
          </nav>

          <figure className="min-w-0 lg:sticky lg:top-[calc(var(--header-h,0px)+16px)] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start">
            <ProductGallery photos={productPhotos(product)} alt={product.name} textile={textile} />
            <figcaption className="mt-2 text-xs text-[var(--text-muted)] max-lg:text-center lg:pl-[72px]">
              {SITE_CONFIG.illustrativePhotos ? "Illustrative photograph. " : null}
              {product.imageCredit ? (
                <a
                  href={product.imageCredit.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-[var(--text-primary)]"
                >
                  {product.imageCredit.text}
                </a>
              ) : null}
            </figcaption>
          </figure>

          <div className="min-w-0 max-lg:mt-6 lg:col-start-2 lg:row-start-2">
            <h1 className="type-commerce-h1 mb-5 text-[var(--text-primary)]">{product.name}</h1>
            <ProductDetailClient product={product} section={{ href: section.href, label: section.label }}>
              <div className="!mb-0 pt-4">
                <p className="text-[15px] leading-[1.65] text-[var(--text-muted)]">{product.story}</p>
                <div className="mt-6 border-t border-[var(--border)]">
                  {material || allergens ? (
                    // Allergens sit with the ingredients, open from the start
                    <ProductFold title={textile ? "Weave & material" : product.category === "combos" ? "In the box" : "Ingredients"} open>
                      {material}
                      {allergens ? (
                        <p className="mt-3">
                          <span className="font-medium text-[var(--text-primary)]">Allergens: </span>
                          {allergens}
                        </p>
                      ) : null}
                    </ProductFold>
                  ) : null}
                  {folds.map((row) => (
                    <ProductFold key={row.label} title={row.label}>
                      <p>{row.value}</p>
                    </ProductFold>
                  ))}
                </div>
              </div>
            </ProductDetailClient>
            <ProductFold title="Pack information">
              <dl className="grid gap-3">
                {packInfo.map((row) => (
                  <div key={row.label}>
                    <dt className="text-sm">{row.label}</dt>
                    <dd className="text-[var(--text-primary)]">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </ProductFold>
            <ProductFold title="Questions">
              <p>
                <Link href="/faq" className="text-link">
                  Read the FAQ
                </Link>
                {" · "}
                <Link href="/contact" className="text-link">
                  Contact us
                </Link>
                {" · "}
                <Link href="/track" className="text-link">
                  Track an order
                </Link>
              </p>
            </ProductFold>
          </div>
        </div>
      </div>

      {/* The product in one line */}
      <div className="bg-[var(--surface-subtle)] py-16 lg:py-24">
        <p className="container-page text-center font-[family-name:var(--heading)] text-[clamp(1.625rem,2.6vw,2.5rem)] leading-[1.2] tracking-[-0.015em] text-balance text-[var(--text-primary)]">
          <span className="mx-auto block max-w-[22ch]">{product.shortDesc.replace(/\.$/, "")}</span>
        </p>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="py-[var(--section-y)]">
          <div className="container-page">
            <h2 id="related-heading" className="type-editorial-m mb-6 text-center lg:mb-8">
              You may also like
            </h2>
            <Reveal>
              <ProductRow products={related} label="products you may also like" />
            </Reveal>
          </div>
        </section>
      ) : null}

      <div className="bg-[var(--surface-subtle)] py-[var(--section-y)]">
        <div className="container-page">
          <ProductReviews productId={product.id} productName={product.name} category={product.category} />
        </div>
      </div>

      <nav aria-labelledby="shelves-heading" className="container-page py-[var(--section-y)]">
        <h2 id="shelves-heading" className="type-editorial-m text-center">
          Shop related categories
        </h2>
        <ul className="mx-auto mt-6 grid max-w-[900px] gap-3 sm:grid-cols-3 lg:mt-8 lg:gap-6">
          {shelves.map((c) => (
            <li key={c.id}>
              <ButtonLink href={c.href} variant="secondary" size="sm" full>
                {c.label}
              </ButtonLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
