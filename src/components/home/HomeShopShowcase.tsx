"use client";

import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/catalog";
import { ProductTile } from "@/components/shop/ProductRail";
import { useHiddenProducts } from "@/lib/store/hooks";
import type { ShopSection } from "@/data/sections";

// One short home-page row: a heading, "View all", and 4 products
// (featured first), shown as a 2 × 2 grid on phones and one row on desktop
export function HomeShopSection({ section, limit = 4 }: { section: ShopSection; limit?: number }) {
  const hidden = useHiddenProducts();
  const products = PRODUCTS.filter((p) => section.categories.includes(p.category) && !hidden(p.id))
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, limit);
  if (products.length === 0) return null;
  return (
    <div>
      <header className="flex items-end justify-between gap-4 mb-6">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
          {section.label}
        </h2>
        <Link
          href={section.href}
          className="control-transition shrink-0 text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
        >
          View all
        </Link>
      </header>
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
        {products.map((product) => (
          <li key={product.id} className="flex">
            <ProductTile product={product} className="w-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
