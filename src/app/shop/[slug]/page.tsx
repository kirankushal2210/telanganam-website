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
import { sectionForCategory } from "@/data/sections";
import { internationalEnabled } from "@/lib/international";
import { absoluteUrl, jsonLd } from "@/lib/site";
import { ProductReviews } from "@/components/reviews/ProductReviews";
import { ProductGrid } from "@/components/shop/ProductRail";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { VegMark } from "@/components/shop/VegMark";
import { Fill } from "@/components/legal/PolicyPage";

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
  return {
    title: product.name,
    description: product.shortDesc,
    alternates: { canonical: path },
    openGraph: {
      title: `${product.name} | Telanganam`,
      description: product.shortDesc,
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
      brand: { "@type": "Brand", name: "Telanganam" },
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
  const related = PRODUCTS.filter(
    (p) => p.slug !== product.slug && p.category === product.category,
  ).slice(0, 4);

  // Only fields the catalog actually has; empty ones are left out
  const details = [
    {
      label: textile ? "Weave & material" : product.category === "combos" ? "In the box" : "Ingredients",
      value: product.ingredientsOrMaterial.length ? (
        <ul className="space-y-1">
          {product.ingredientsOrMaterial.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null,
    },
    { label: textile ? "Sizes" : "Net quantity", value: product.variants.map((v) => v.weightOrMeasure).join(", ") },
    { label: textile ? "Care" : "How to use", value: product.preparationOrCare || null },
    { label: textile ? "Origin" : "Origin & shelf life", value: product.shelfLifeOrOrigin || null },
  ].filter((row) => row.value);

  // Pack details the Legal Metrology and FSSAI rules ask an online shop to
  // show: a detail the business hasn't given yet shows as a visible gap
  const food = product.veg !== undefined;
  const legal = SITE_CONFIG.legal;
  const packInfo: { label: string; value: React.ReactNode }[] = [
    ...(food && product.veg && showsVegMark(product)
      ? [{ label: "Type", value: <VegMark kind={product.veg} /> }]
      : []),
    ...(food
      ? [
          {
            label: "Allergens",
            value: product.allergens?.length
              ? `Contains ${product.allergens.join(", ").toLowerCase()}`
              : "None of the listed ingredients is a common allergen",
          },
          { label: "FSSAI licence", value: <Fill value={SITE_CONFIG.fssai} label="FSSAI licence number" /> },
        ]
      : []),
    { label: "Price", value: "MRP shown above, inclusive of all taxes" },
    {
      label: food ? "Manufactured and packed by" : "Marketed by",
      value: (
        <>
          <Fill value={legal.name} label="Company name" />
          {legal.name && legal.registeredAddress ? ", " : " "}
          <Fill value={legal.registeredAddress} label="Address" />
        </>
      ),
    },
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
          <Fill value={SITE_CONFIG.email} label="Email" />
          {" · "}
          <Fill value={SITE_CONFIG.phone} label="Phone" />
          {" · "}
          <Link href="/contact" className="underline underline-offset-4 hover:text-[var(--accent-text)]">
            Contact page
          </Link>
        </>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12 pt-6 sm:pt-8 pb-24 lg:pb-[72px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(productJsonLd(product, category.label)),
        }}
      />
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--text-muted)]">
          <li>
            <Link href="/" className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
              Home
            </Link>
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            <Link href={section.href} className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
              {section.label}
            </Link>
          </li>
          {section.categories.length > 1 ? (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true">/</span>
              <Link href={categoryHref} className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
                {category.label}
              </Link>
            </li>
          ) : null}
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[var(--text-primary)]">
              {product.name}
            </span>
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {/* Media: main photo, plus thumbnails when the product has more */}
        <figure className="lg:col-span-7 lg:sticky lg:top-[150px]">
          <ProductGallery
            photos={productPhotos(product)}
            alt={product.name}
            textile={textile}
          />
          <figcaption className="mt-2 text-center text-xs text-[var(--text-muted)]">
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

        <div className="lg:col-span-5 space-y-6">
          <div>
            <h1 className="font-display text-[clamp(2rem,2.4vw,2.25rem)] leading-[1.1] text-[var(--text-primary)]">
              {product.name}
            </h1>
            <p className="mt-2 text-base text-[var(--text-primary)]">{product.shortDesc}</p>
          </div>

          {/* Price, size and Add to bag straight after the name, so the price
              is on the first phone screen; the longer story follows */}
          <ProductDetailClient product={product} />

          <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed">{product.story}</p>

          <section aria-labelledby="details-heading" className="border-t border-[var(--border)] pt-5">
            <h2 id="details-heading" className="font-sans text-base font-semibold text-[var(--text-primary)]">
              Product details
            </h2>
            <dl className="mt-3 text-sm">
              {details.map((row) => (
                <div key={row.label} className="grid grid-cols-[38%_1fr] gap-4 border-b border-[var(--border)] py-3">
                  <dt className="text-[var(--text-muted)]">{row.label}</dt>
                  <dd className="text-[var(--text-primary)] leading-relaxed">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="pack-heading" className="border-t border-[var(--border)] pt-5">
            <h2 id="pack-heading" className="font-sans text-base font-semibold text-[var(--text-primary)]">
              Pack information
            </h2>
            <dl className="mt-3 text-sm">
              {packInfo.map((row) => (
                <div key={row.label} className="grid grid-cols-[38%_1fr] gap-4 border-b border-[var(--border)] py-3">
                  <dt className="text-[var(--text-muted)]">{row.label}</dt>
                  <dd className="text-[var(--text-primary)] leading-relaxed">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            aria-labelledby="delivery-heading"
            className="rounded-[var(--radius-card)] bg-[var(--surface-subtle)] p-4 text-sm"
          >
            <h2 id="delivery-heading" className="font-sans text-sm font-semibold text-[var(--text-primary)]">
              Need help?
            </h2>
            <ul className="mt-2 space-y-1 text-[var(--text-muted)]">
              <li>
                Questions about freshness or care?{" "}
                <Link href="/faq" className="font-medium text-[var(--text-primary)] underline underline-offset-4">
                  Read the FAQ
                </Link>
              </li>
              <li>
                <Link href="/track" className="font-medium text-[var(--text-primary)] underline underline-offset-4">
                  Track an order
                </Link>
                {" · "}
                <Link href="/privacy" className="font-medium text-[var(--text-primary)] underline underline-offset-4">
                  Privacy policy
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>

      <ProductReviews productId={product.id} productName={product.name} category={product.category} />

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="mt-16 lg:mt-[72px]">
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2 id="related-heading" className="font-display text-3xl text-[var(--text-primary)]">
              More in {category.label}
            </h2>
            <Link
              href={categoryHref}
              className="shrink-0 inline-flex items-center min-h-11 text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
            >
              View all
            </Link>
          </div>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </div>
  );
}
