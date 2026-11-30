"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS, type ProductCategory } from "@/data/catalog";
import { ProductTile } from "@/components/shop/ProductRail";
import { SearchIcon } from "@/components/brand/Icons";
import { effectivePrice, isHidden, useStore } from "@/lib/store/store";

type CategoryFilter = "all" | ProductCategory;
type SortOption = "featured" | "price-asc" | "price-desc";

// Same short names as the rows on the home page
const CATEGORY_PILLS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "masalas", label: "Masalas" },
  { id: "pindi-vantalu", label: "Pindi vantalu" },
  { id: "handlooms", label: "Handlooms" },
  { id: "combos", label: "Gift boxes" },
];

// `categories` limits the grid to one section (Telangana Kitchen, Handlooms,
// Gifts); without it every product shows, as on /shop
export function ShopCatalogView({ categories }: { categories?: ProductCategory[] } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const allowed = useMemo(() => categories ?? CATEGORIES.map((c) => c.id), [categories]);
  const pills = CATEGORY_PILLS.filter((p) => p.id === "all" || allowed.includes(p.id));
  const paramCategory = searchParams.get("category") as CategoryFilter | null;
  const selectedCategory: CategoryFilter =
    paramCategory && allowed.includes(paramCategory as ProductCategory)
      ? paramCategory
      : "all";

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const setCategory = (cat: CategoryFilter) => {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "all") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const state = useStore();
  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (isHidden(state, p.id)) return false;
      if (!allowed.includes(p.category)) return false;
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.te.includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.pairingTags.some((t) => t.toLowerCase().includes(q)) ||
        p.ingredientsOrMaterial.some((i) => i.toLowerCase().includes(q))
      );
    });

    if (sortBy === "featured") {
      return [...list].sort(
        (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
      );
    }

    const basePrice = (p: (typeof PRODUCTS)[number]) =>
      effectivePrice(state, p.variants[0]?.id ?? "", p.variants[0]?.price ?? null) ?? 0;

    return [...list].sort((a, b) =>
      sortBy === "price-asc"
        ? basePrice(a) - basePrice(b)
        : basePrice(b) - basePrice(a),
    );
  }, [selectedCategory, query, sortBy, state, allowed]);

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 pt-8 pb-12 sm:pb-16">
      {/* Filters: one row of category pills (only when the page has more
          than one category), then search and sort */}
      {pills.length > 2 ? (
      <div
        role="tablist"
        aria-label="Product categories"
        className="-mx-4 sm:mx-0 px-4 sm:px-0 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {pills.map((pill) => {
          const active = selectedCategory === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(pill.id)}
              className={`control-transition shrink-0 h-9 rounded-full border px-4 text-sm font-medium whitespace-nowrap cursor-pointer ${
                active
                  ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                  : "border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent)]"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>
      ) : null}

      <div className={`${pills.length > 2 ? "mt-4" : ""} mb-8 flex gap-2`}>
        <div className="relative flex-1">
          <SearchIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="w-full h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          aria-label="Sort products"
          className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)] cursor-pointer focus:outline-none focus:border-[var(--accent)]"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      {/* Grid: the same cards as the home page */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[var(--text-muted)]">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setQuery("");
            }}
            className="control-transition mt-4 h-9 rounded-lg border border-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-tint)] cursor-pointer"
          >
            Show all products
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredProducts.map((product) => (
            <li key={product.id} className="flex">
              <ProductTile product={product} className="w-full" />
            </li>
          ))}
        </ul>
      )}

      {/* Bulk orders */}
      <div className="mt-16 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Wedding favours &amp; bulk hampers
          </h3>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Pindi vantalu tins, masala boxes and ikat trunks for weddings and
            corporate gifting.
          </p>
        </div>
        <Link
          href="/book?service=Pindi+vantalu+(festival+%2F+bulk+order)"
          className="control-transition shrink-0 inline-flex h-10 items-center justify-center rounded-lg border border-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-tint)]"
        >
          Request bulk quote
        </Link>
      </div>
    </div>
  );
}
