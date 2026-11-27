import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  PRODUCTS,
  getCategoryMeta,
  getProductBySlug,
} from "@/data/catalog";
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
  return {
    title: `${product.name} (${product.te})`,
    description: product.shortDesc,
  };
}

export default async function ProductDetailPage({
  params,
}: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const category = getCategoryMeta(product.category);
  const related = PRODUCTS.filter(
    (p) => p.slug !== product.slug && p.category === product.category,
  ).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-8 sm:py-12">
      {/* Wayfinding Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)]"
      >
        <Link href="/" className="hover:text-[var(--accent-text)]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[var(--accent-text)]">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${category.id}`}
          className="hover:text-[var(--accent-text)]"
        >
          {category.label}
        </Link>
        <span>/</span>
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
              href={`/shop?category=${category.id}`}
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
