"use client";

import React from "react";
import Link from "next/link";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { ProductRail } from "@/components/shop/ProductRail";
import { useHiddenProducts } from "@/lib/store/hooks";
import type { ShopSection } from "@/data/sections";

// Short row titles inside a section with more than one category
const RAIL_TITLES: Record<string, string> = {
  masalas: "Masalas",
  "pindi-vantalu": "Pindi vantalu",
  handlooms: "Handlooms",
  combos: "Gift boxes",
};

// One home-page section (Telangana Kitchen, Handlooms or Gifts): its heading,
// then a row of products per category
export function HomeShopSection({ section }: { section: ShopSection }) {
  const hidden = useHiddenProducts();
  const many = section.categories.length > 1;
  return (
    <div>
      <header className="flex items-end justify-between gap-4 mb-6">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              {section.label}
            </h2>
            <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
              {section.te}
            </span>
          </div>
          <p className="mt-2 text-[var(--text-muted)]">{section.line}</p>
        </div>
        <Link
          href={section.href}
          className="control-transition shrink-0 text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
        >
          See all
        </Link>
      </header>
      {section.categories.map((id) => {
        const category = CATEGORIES.find((c) => c.id === id);
        const products = PRODUCTS.filter((p) => p.category === id && !hidden(p.id));
        if (!category || products.length === 0) return null;
        return (
          <ProductRail
            key={id}
            title={RAIL_TITLES[id] ?? category.label}
            te={many ? category.te : undefined}
            seeAllHref={many ? `${section.href}?category=${id}` : section.href}
            products={products}
            bare={!many}
          />
        );
      })}
    </div>
  );
}
