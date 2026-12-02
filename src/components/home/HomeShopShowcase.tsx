"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { PRODUCTS, type Product, type ProductCategory } from "@/data/catalog";
import { ProductGrid, ProductRow } from "@/components/shop/ProductRail";
import { useHiddenProducts } from "@/lib/store/hooks";

/* Home-page product blocks, from real catalog data only.
   - CategoryTabs: one tab per category (each keeps one photo shape),
     products marked `featured` first. A real tablist: arrow keys, Home, End.
   - HomeProducts: a plain grid of a few products from some categories. */

export interface ProductTab {
  id: ProductCategory | "all";
  label: string;
  href: string;
  // For the "all" tab: every category it covers
  categories?: ProductCategory[];
}

function productsIn(tab: ProductTab, hidden: (id: string) => boolean, limit: number): Product[] {
  const cats = tab.id === "all" ? (tab.categories ?? []) : [tab.id];
  return PRODUCTS.filter((p) => cats.includes(p.category) && !hidden(p.id))
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, limit);
}

export function CategoryTabs({
  tabs: allTabs,
  labelledBy,
  all,
  limit = 12,
}: {
  tabs: ProductTab[];
  labelledBy: string;
  // Adds an "All" tab first, with the products of every tab in one row
  all?: { label: string; href: string };
  limit?: number;
}) {
  const hidden = useHiddenProducts();
  const given = allTabs.filter((t) => productsIn(t, hidden, 1).length > 0);
  const tabs: ProductTab[] =
    all && given.length > 1
      ? [{ id: "all", label: all.label, href: all.href, categories: given.map((t) => t.id as ProductCategory) }, ...given]
      : given;
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  if (tabs.length === 0) return null;
  const current = tabs[Math.min(active, tabs.length - 1)];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)]">
        <div role="tablist" aria-labelledby={labelledBy} className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((t, i) => {
            const selected = t.id === current.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                id={`tab-${t.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`panel-${t.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={`shrink-0 h-11 px-4 -mb-px border-b-2 text-sm font-semibold cursor-pointer transition-colors duration-150 ${
                  selected
                    ? "border-[var(--accent)] text-[var(--text-primary)]"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <Link
          href={current.href}
          className="inline-flex items-center min-h-11 text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
        >
          View all{current.id === "all" ? "" : ` ${current.label.toLowerCase()}`}
        </Link>
      </div>
      <div
        id={`panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${current.id}`}
        tabIndex={0}
        className="mt-6 focus-visible:outline-offset-4"
      >
        <ProductRow products={productsIn(current, hidden, limit)} label={`${current.label} products`} />
      </div>
    </div>
  );
}

export function HomeProducts({
  categories,
  limit = 10,
  columns = 4,
}: {
  categories: ProductCategory[];
  limit?: number;
  columns?: 3 | 4;
}) {
  const hidden = useHiddenProducts();
  const products = PRODUCTS.filter((p) => categories.includes(p.category) && !hidden(p.id))
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, limit);
  if (products.length === 0) return null;
  // Three cards: a sideways row on phones (a 2-column grid would leave the
  // third card alone), three across from tablet width up
  return columns === 3 ? (
    <>
      <div className="md:hidden">
        <ProductRow products={products} label="products" />
      </div>
      <div className="hidden md:block">
        <ProductGrid products={products} columns={3} />
      </div>
    </>
  ) : (
    <ProductRow products={products} label="products" />
  );
}
