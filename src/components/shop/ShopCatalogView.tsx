"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS, type Product, type ProductCategory } from "@/data/catalog";
import { ProductGrid } from "@/components/shop/ProductRail";
import { CollectionHeader, type Crumb } from "@/components/shop/CollectionHeader";
import { CloseIcon, SearchIcon } from "@/components/brand/Icons";
import { effectivePrice, isHidden, useStore } from "@/lib/store/store";
import { matchesQuery } from "@/lib/search";
import { SHOP_SECTIONS, type ShopSection } from "@/data/sections";

/* Collection listing for Telanganam Kitchen, Handlooms, Gifts and All
   products / search. Every filter comes from real catalog fields and lives
   in the URL, so direct links, refresh and browser Back keep it:
     category  masalas | pindi-vantalu           (Kitchen)
     taste     savoury | sweet                   (Kitchen: pindi vantalu subtype)
     size      100 g | 250 g | 500 g | 1 kg      (Kitchen: pack sizes offered)
     fabric    silk | cotton | fabric            (Handlooms: subtype)
     section   food | handlooms | gifts          (All products)
     q         search text                       (All products)
     sort      featured | price-asc | price-desc */

type Sort = "featured" | "price-asc" | "price-desc";

interface FilterGroup {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

const KITCHEN_SIZES = ["100 g", "250 g", "500 g", "1 kg"];
const SHORT_CATEGORY: Partial<Record<ProductCategory, string>> = {
  masalas: "Masalas",
  "pindi-vantalu": "Pindi Vantalu",
};

function filterGroupsFor(section: ShopSection | undefined): FilterGroup[] {
  if (!section) {
    return [
      {
        key: "section",
        label: "Section",
        options: SHOP_SECTIONS.map((s) => ({ value: s.id, label: s.label })),
      },
    ];
  }
  if (section.id === "food") {
    return [
      {
        key: "category",
        label: "Category",
        options: section.categories.map((c) => ({ value: c, label: SHORT_CATEGORY[c] ?? c })),
      },
      {
        key: "diet",
        label: "Veg / non-veg",
        options: [
          { value: "veg", label: "Veg" },
          { value: "non-veg", label: "Non-veg" },
        ],
      },
      {
        key: "taste",
        label: "Pindi vantalu",
        options: [
          { value: "savoury", label: "Savoury" },
          { value: "sweet", label: "Sweet" },
        ],
      },
      {
        key: "size",
        label: "Pack size",
        options: KITCHEN_SIZES.map((s) => ({ value: s, label: s })),
      },
    ];
  }
  if (section.id === "handlooms") {
    return [
      {
        key: "fabric",
        label: "Fabric",
        options: [
          { value: "silk", label: "Silk" },
          { value: "cotton", label: "Cotton" },
          { value: "fabric", label: "By the metre" },
        ],
      },
    ];
  }
  return [];
}

function applies(p: Product, key: string, value: string) {
  switch (key) {
    case "category":
      return p.category === value;
    case "taste":
    case "fabric":
      return p.subType === value;
    case "size":
      return p.variants.some((v) => v.weightOrMeasure === value);
    case "diet":
      return p.veg === value;
    case "section":
      return SHOP_SECTIONS.find((s) => s.id === value)?.categories.includes(p.category) ?? true;
    default:
      return true;
  }
}

// Reads the URL. Must sit inside <Suspense>; its fallback is the same
// view with no filters (CatalogView), so the server sends the full grid and
// nothing jumps when the browser takes over.
export function ShopCatalogView({ categories }: { categories?: ProductCategory[] } = {}) {
  const params = useSearchParams();
  return <CatalogView categories={categories} params={params} />;
}

const NO_PARAMS = new URLSearchParams();

export function CatalogView({
  categories,
  params = NO_PARAMS,
}: {
  categories?: ProductCategory[];
  params?: Pick<URLSearchParams, "get" | "toString">;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const state = useStore();

  const section = useMemo(
    () => (categories ? SHOP_SECTIONS.find((s) => s.categories.join() === categories.join()) : undefined),
    [categories],
  );
  const groups = useMemo(() => filterGroupsFor(section), [section]);
  const allowed = useMemo(() => categories ?? CATEGORIES.map((c) => c.id), [categories]);
  const query = params.get("q") ?? "";
  const sortParam = params.get("sort");
  const sort: Sort = sortParam === "price-asc" || sortParam === "price-desc" ? sortParam : "featured";

  // Active filter values, only for keys and values this page supports
  const active = useMemo(() => {
    const out: Record<string, string> = {};
    for (const g of groups) {
      const v = params.get(g.key);
      if (v && g.options.some((o) => o.value === v)) out[g.key] = v;
    }
    return out;
  }, [groups, params]);
  const activeCount = Object.keys(active).length;

  // Update the URL, keeping every other parameter as it was
  const go = useCallback(
    (next: URLSearchParams) => {
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );
  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    go(next);
  };
  const clearAll = () => {
    const next = new URLSearchParams(params.toString());
    for (const g of groups) next.delete(g.key);
    next.delete("q");
    go(next);
  };

  const results = useMemo(() => {
    const list = PRODUCTS.filter(
      (p) =>
        allowed.includes(p.category) &&
        !isHidden(state, p.id) &&
        matchesQuery(p, query) &&
        Object.entries(active).every(([k, v]) => applies(p, k, v)),
    );
    const lowest = (p: Product) =>
      Math.min(...p.variants.map((v) => effectivePrice(state, v.id, v.price) ?? Number.POSITIVE_INFINITY));
    if (sort === "price-asc") return [...list].sort((a, b) => lowest(a) - lowest(b));
    if (sort === "price-desc") return [...list].sort((a, b) => lowest(b) - lowest(a));
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [allowed, state, query, active, sort]);

  // All products: one grid per section, so photo shapes stay consistent
  const grouped = !section
    ? SHOP_SECTIONS.map((s) => ({ section: s, items: results.filter((p) => s.categories.includes(p.category)) })).filter(
        (g) => g.items.length > 0,
      )
    : null;

  // Header follows the URL: a kitchen category or a search gets its own title
  const header = useMemo(() => {
    const home: Crumb = { href: "/", label: "Home" };
    if (!section) {
      return query
        ? {
            crumbs: [home, { href: "/shop", label: "All products" }, { label: "Search" }],
            title: "Search results",
            te: undefined,
            description: `Products matching “${query}” across the kitchen, handlooms and gifts.`,
          }
        : {
            crumbs: [home, { label: "All products" }],
            title: "All products",
            te: undefined,
            description: "Everything from our kitchen and our weavers, in one place.",
          };
    }
    const cat = active.category ? CATEGORIES.find((c) => c.id === active.category) : undefined;
    if (cat) {
      return {
        crumbs: [home, { href: section.href, label: section.label }, { label: SHORT_CATEGORY[cat.id] ?? cat.label }],
        title: SHORT_CATEGORY[cat.id] ?? cat.label,
        te: cat.te,
        description: cat.description,
      };
    }
    return { crumbs: [home, { label: section.label }], title: section.label, te: section.te, description: section.line };
  }, [section, query, active.category]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    filterButtonRef.current?.focus();
  }, []);
  const hasFilters = groups.length > 0 || !section;

  const controls = (
    <>
      {!section ? (
        <div>
          <label
            htmlFor="catalog-search"
            className="block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]"
          >
            Search
          </label>
          <form
            role="search"
            className="relative mt-2"
            onSubmit={(e) => {
              e.preventDefault();
              const v = (new FormData(e.currentTarget).get("q") as string).trim();
              setParam("q", v || null);
            }}
          >
            <SearchIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="catalog-search"
              name="q"
              type="search"
              defaultValue={query}
              key={query}
              placeholder="Search products"
              className="w-full sm:w-72 h-11 rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </form>
        </div>
      ) : null}
      {groups.map((g) => (
        <fieldset key={g.key}>
          <legend className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">{g.label}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {g.options.map((o) => {
              const on = active[g.key] === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setParam(g.key, on ? null : o.value)}
                  className={`h-11 rounded-[var(--radius-button)] border px-3.5 text-sm font-medium cursor-pointer transition-colors duration-150 ${
                    on
                      ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]"
                      : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--accent)]"
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </>
  );

  return (
    <>
      <CollectionHeader {...header} />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12 pt-6 pb-10 lg:pb-[72px]">
        {/* Desktop filters */}
        {hasFilters ? <div className="hidden lg:flex flex-wrap items-end gap-x-10 gap-y-5 mb-6">{controls}</div> : null}

        {/* Count, mobile filter button and sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <p aria-live="polite" className="text-sm text-[var(--text-muted)]">
            {results.length} {results.length === 1 ? "product" : "products"}
          </p>
          <div className="flex items-center gap-2">
            {hasFilters ? (
              <button
                ref={filterButtonRef}
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-haspopup="dialog"
                className="lg:hidden h-11 rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text-primary)] cursor-pointer"
              >
                {!section ? "Search & filter" : "Filter"}
                {activeCount ? ` (${activeCount})` : ""}
              </button>
            ) : null}
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => setParam("sort", e.target.value === "featured" ? null : e.target.value)}
              className="h-11 rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
        </div>

        {activeCount || query ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {query ? (
              <button
                type="button"
                onClick={() => setParam("q", null)}
                aria-label={`Remove search ${query}`}
                className="inline-flex items-center gap-1.5 h-11 rounded-[var(--radius-button)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)] cursor-pointer"
              >
                &ldquo;{query}&rdquo; <CloseIcon className="w-3.5 h-3.5" />
              </button>
            ) : null}
            {Object.entries(active).map(([k, v]) => {
              const label = groups.find((g) => g.key === k)?.options.find((o) => o.value === v)?.label ?? v;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setParam(k, null)}
                  aria-label={`Remove filter ${label}`}
                  className="inline-flex items-center gap-1.5 h-11 rounded-[var(--radius-button)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)] cursor-pointer"
                >
                  {label} <CloseIcon className="w-3.5 h-3.5" />
                </button>
              );
            })}
            <button
              type="button"
              onClick={clearAll}
              className="h-11 px-2 text-sm font-medium text-[var(--accent-text)] underline underline-offset-4 cursor-pointer"
            >
              Clear all
            </button>
          </div>
        ) : null}

        <div className="mt-6">
          {results.length === 0 ? (
            <div className="py-16 text-center">
              {active.diet === "non-veg" && !query ? (
                <>
                  <p className="font-medium text-[var(--text-primary)]">Everything in our kitchen is vegetarian.</p>
                  <p className="mx-auto mt-1 max-w-[52ch] text-sm text-[var(--text-muted)]">
                    Mutton, Chicken, Boti and Talakaya masalas are spice blends for cooking those dishes; they contain no meat.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-medium text-[var(--text-primary)]">
                    No products match {query ? <>&ldquo;{query}&rdquo;</> : "these filters"}.
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">Try fewer filters or another word.</p>
                </>
              )}
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 h-11 rounded-[var(--radius-button)] border border-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-tint)] cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : grouped ? (
            <div className="space-y-12">
              {grouped.map((g, i) => (
                <section key={g.section.id} aria-labelledby={`grp-${g.section.id}`}>
                  <h2 id={`grp-${g.section.id}`} className="mb-4 font-display text-2xl sm:text-3xl text-[var(--text-primary)]">
                    {g.section.label}{" "}
                    <span className="font-sans text-sm font-normal text-[var(--text-muted)]">({g.items.length})</span>
                  </h2>
                  <ProductGrid products={g.items} priorityCount={i === 0 ? 2 : 0} />
                </section>
              ))}
            </div>
          ) : (
            <section aria-labelledby="products-heading">
              {/* Product names are h3: this keeps the heading levels in order
                  (h1 page, h2 products, h3 each product) for screen readers */}
              <h2 id="products-heading" className="sr-only">Products</h2>
              <ProductGrid products={results} priorityCount={2} />
            </section>
          )}
        </div>

        {/* Bulk orders (kept from the earlier shop page) */}
        <div className="mt-16 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-sans text-lg font-semibold text-[var(--text-primary)]">Wedding favours &amp; bulk hampers</h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Pindi vantalu tins, masala boxes and ikat trunks for weddings and corporate gifting.
            </p>
          </div>
          <Link
            href="/book?service=Pindi+vantalu+(festival+%2F+bulk+order)"
            className="shrink-0 inline-flex h-11 items-center justify-center rounded-[var(--radius-button)] border border-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-tint)]"
          >
            Request bulk quote
          </Link>
        </div>

        {drawerOpen ? (
          <FilterDrawer onClose={closeDrawer} count={results.length}>
            {controls}
          </FilterDrawer>
        ) : null}
      </div>
    </>
  );
}

// Mobile filter drawer: focus moves in, Tab stays inside, Escape closes and
// focus returns to the Filter button
function FilterDrawer({ onClose, count, children }: { onClose: () => void; count: number; children: React.ReactNode }) {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = panelRef.current;
    const items = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>("button, input, select, a[href]") ?? []).filter(
        (el) => !el.hasAttribute("disabled"),
      );
    items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab") {
        const list = items();
        if (!list.length) return;
        if (e.shiftKey && document.activeElement === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-labelledby="filter-drawer-title">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-[rgba(42,29,22,0.4)]" />
      <div
        ref={panelRef}
        className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[var(--radius-editorial)] bg-[var(--surface)] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-between">
          <h2 id="filter-drawer-title" className="font-sans text-base font-semibold text-[var(--text-primary)]">
            Filter
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="grid place-items-center w-11 h-11 rounded-[var(--radius-button)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-2 space-y-6">{children}</div>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full h-12 rounded-[var(--radius-button)] bg-[var(--accent)] text-sm font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          Show {count} {count === 1 ? "product" : "products"}
        </button>
      </div>
    </div>
  );
}
