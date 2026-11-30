import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  PRODUCTS,
  getCategoryMeta,
  getProductBySlug,
  type Product,
} from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";
import { sectionForCategory } from "@/data/sections";
import { absoluteUrl, jsonLd } from "@/lib/site";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";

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
    title: `${product.name} (${product.te})`,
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
      image: [absoluteUrl(product.image)],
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
  const related = PRODUCTS.filter(
    (p) => p.slug !== product.slug && p.category === product.category,
  ).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(productJsonLd(product, category.label)),
        }}
      />
      {/* Wayfinding Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)]"
      >
        <Link href="/" className="hover:text-[var(--accent-text)]">
          Home
        </Link>
        <span>/</span>
        <Link href={section.href} className="hover:text-[var(--accent-text)]">
          {section.label}
        </Link>
        <span>/</span>
        {section.categories.length > 1 ? (
          <>
            <Link
              href={`${section.href}?category=${category.id}`}
              className="hover:text-[var(--accent-text)]"
            >
              {category.label}
            </Link>
            <span>/</span>
          </>
        ) : null}
        <span className="text-[var(--text-primary)]">{product.name}</span>
      </nav>

      {/* Main PDP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24 relative aspect-[16/11] rounded-xl overflow-hidden bg-[var(--surface-subtle)]">
          <Image
            src={product.image}
            alt={`${product.name} — ${product.te}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {product.imageCredit ? (
            <a
              href={product.imageCredit.href}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-2 right-2 rounded bg-black/55 px-2 py-0.5 text-[11px] text-white hover:underline"
            >
              {product.imageCredit.text}
            </a>
          ) : null}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
              {product.name}
            </h1>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                {product.te}
              </span>
            </div>
            <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
              {product.story}
            </p>
          </div>

          <ProductDetailClient product={product} />

          {/* Specifications: Swiss hairline table, horizontal rules only */}
          <table className="w-full text-sm border-t border-[var(--text-primary)]">
            <caption className="sr-only">
              {product.name} specifications
            </caption>
            <tbody>
              {[
                {
                  label:
                    product.category === "handlooms"
                      ? "Weave & material"
                      : "Ingredients",
                  value: (
                    <ul className="space-y-1">
                      {product.ingredientsOrMaterial.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  ),
                },
                {
                  label: "Sizes",
                  value: product.variants
                    .map((v) => v.weightOrMeasure)
                    .join(", "),
                },
                {
                  label:
                    product.category === "handlooms"
                      ? "Care"
                      : "Serving note",
                  value: product.preparationOrCare,
                },
                {
                  label: "Origin & freshness",
                  value: product.shelfLifeOrOrigin,
                },
              ].map((row) => (
                <tr
                  key={row.label}
                  className="border-b border-[var(--border)] align-top"
                >
                  <th
                    scope="row"
                    className="w-[38%] py-3.5 pr-4 text-left font-mono text-xs font-normal text-[var(--text-muted)]"
                  >
                    {row.label}
                  </th>
                  <td className="py-3.5 text-[var(--text-primary)] leading-relaxed tabular-nums">
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 ? (
        <section className="mt-24 lg:mt-40">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
                More in {category.label}
              </h2>
                <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                  ఇంకా చూడండి
                </span>
              </div>
            </div>
            <Link
              href={section.categories.length > 1 ? `${section.href}?category=${category.id}` : section.href}
              className="control-transition text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
