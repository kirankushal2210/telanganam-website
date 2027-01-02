"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS, type Product, type ProductCategory } from "@/data/catalog";
import { ProductGrid } from "@/components/shop/ProductRail";
import { CollectionHeader, type Crumb } from "@/components/shop/CollectionHeader";
import { CloseIcon, SearchIcon } from "@/components/brand/Icons";
import { effectivePrice, isHidden, useStore } from "@/lib/store/store";
import { coloursOf, inPriceBand, PRICE_OPTIONS } from "@/lib/handloom-filters";
import { matchesQuery } from "@/lib/search";
import { SHOP_SECTIONS, type ShopSection } from "@/data/sections";
import { Button, ButtonLink } from "@/components/ui/Button";
import { NoMatchSuggestions } from "@/components/shop/NoMatchSuggestions";
import { Reveal } from "@/components/ui/Reveal";

/* Collection listing for Telangaanam Kitchen, Handlooms, Gifts and All
   products / search. Every filter comes from real catalog fields and lives
   in the URL, so direct links, refresh and browser Back keep it:
     category  masalas | pindi-vantalu           (Kitchen)
     taste     savoury | sweet                   (Kitchen: pindi vantalu subtype)
     size      100 g | 250 g | 500 g | 1 kg      (Kitchen: pack sizes offered)
     fabric    silk | cotton | fabric            (Handlooms: subtype)
     colour    red | yellow | …                  (Handlooms: catalogue colours)
     price     under-2000 | 2000-5000 | …        (Handlooms: today's prices)
     section   food | handlooms | gifts          (All products)
     q         search text                       (All products)
     sort      featured | price-asc | price-desc
   Layout (spec §2): title first, then the filters (chips from 1024px, a
   bottom sheet on phones), the count / Filter / Sort row (pinned under the
   header on phones), the grid and the bulk row. */

type Sort = "featured" | "price-asc" | "price-desc";

interface FilterGroup {
  key: string;
  label: string;
  options: { value: string; label: string; swatch?: string }[];
}

const KITCHEN_SIZES = ["100 g", "250 g", "500 g", "1 kg"];
const SHORT_CATEGORY: Partial<Record<ProductCategory, string>> = {
  masalas: "Masalas",
  "pindi-vantalu": "Pindi Vantalu",
};

// List page headers use the new studio photos; the site menu keeps its own.
const HEADER_PHOTO: Record<string, string> = {
  handlooms: "/images/section-handlooms.jpg",
  gifts: "/images/section-gifts.jpg",
};

const HANDLOOM_COLOURS = coloursOf(PRODUCTS.filter((p) => p.category === "handlooms"));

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
        label: "Veg or non-veg",
        options: [
          { value: "veg", label: "Veg" },
          { value: "non-veg", label: "Non-veg" },
        ],
      },
      {
        key: "taste",
        label: "Sweet or savoury",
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
          { value: "fabric", label: "Fabric by the metre" },
        ],
      },
      { key: "colour", label: "Colour", options: HANDLOOM_COLOURS },
      { key: "price", label: "Price", options: PRICE_OPTIONS },
    ];
  }
  return [];
}

function applies(p: Product, key: string, value: string, state: ReturnType<typeof useStore>) {
  switch (key) {
    case "category":
      return p.category === value;
    case "taste":
    case "fabric":
      return p.subType === value;
    case "colour":
      return p.colours?.some((c) => c === value) ?? false;
    case "price":
      return inPriceBand(p.variants.map((v) => effectivePrice(state, v.id, v.price)), value);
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
        Object.entries(active).every(([k, v]) => applies(p, k, v, state)),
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
  const header = useMemo((): { crumbs: Crumb[]; title: string; description?: string; image?: string } => {
    const home: Crumb = { href: "/", label: "Home" };
    if (!section) {
      return query
        ? {
            crumbs: [home, { href: "/shop", label: "All products" }, { label: "Search" }],
            title: "Search results",
            description: `Products matching “${query}” across the kitchen, handlooms and gifts.`,
          }
        : {
            crumbs: [home, { label: "All products" }],
            title: "All products",
            description: "Everything from our kitchen and our weavers, in one place.",
            image: "/images/hero-telanganam.jpg",
          };
    }
    const cat = active.category ? CATEGORIES.find((c) => c.id === active.category) : undefined;
    if (cat) {
      return {
        crumbs: [home, { href: section.href, label: section.label }, { label: SHORT_CATEGORY[cat.id] ?? cat.label }],
        title: SHORT_CATEGORY[cat.id] ?? cat.label,
        description: cat.description,
        image: cat.id === "pindi-vantalu" ? "/images/sakinalu-studio.jpg" : (HEADER_PHOTO[section.id] ?? section.image),
      };
    }
    return { crumbs: [home, { label: section.label }], title: section.label, image: HEADER_PHOTO[section.id] ?? section.image };
  }, [section, query, active.category]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    filterButtonRef.current?.focus();
  }, []);
  const hasFilters = groups.length > 0 || !section;

  // The controls show twice (row and phone sheet), so ids get a prefix
  const controls = (idPrefix: string) => (
    <>
      {!section ? (
        <div>
          <label htmlFor={`${idPrefix}search`} className="block text-[15px] font-semibold text-[var(--text-primary)]">
            Search products
          </label>
          <form
            role="search"
            aria-label="Products"
            className="relative mt-2"
            onSubmit={(e) => {
              e.preventDefault();
              const v = (new FormData(e.currentTarget).get("q") as string).trim();
              setParam("q", v || null);
            }}
          >
            <SearchIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={`${idPrefix}search`}
              name="q"
              type="search"
              defaultValue={query}
              key={query}
              placeholder="Search products"
              className="ui-field w-full sm:w-72 pl-9"
            />
          </form>
        </div>
      ) : null}
      {groups.map((g) => (
        <fieldset key={g.key}>
          <legend className="text-[15px] font-semibold text-[var(--text-primary)]">{g.label}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {g.options.map((o) => {
              const on = active[g.key] === o.value;
              return (
                <Button
                  key={o.value}
                  variant="chip"
                  size="sm"
                  aria-pressed={on}
                  onClick={() => setParam(g.key, on ? null : o.value)}
                  icon={
                    o.swatch ? (
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: o.swatch }}
                        className="h-4 w-4 shrink-0 rounded-full border border-[var(--surface)]"
                      />
                    ) : undefined
                  }
                >
                  {o.label}
                </Button>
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
      <div className="container-page pt-6 lg:pt-8 pb-[var(--section-y)]">
        {/* Desktop filters */}
        {hasFilters ? <div className="hidden lg:flex flex-wrap items-end gap-x-10 gap-y-5 mb-6">{controls("d-")}</div> : null}

        {/* Count, mobile filter button and sort */}
        {/* On phones this row stays pinned under the header while the grid
            scrolls, so Filter and sort are always one tap away */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4 max-lg:sticky max-lg:top-[var(--header-h,0px)] max-lg:z-20 max-lg:-mx-[var(--gutter)] max-lg:px-[var(--gutter)] max-lg:pt-3 max-lg:bg-[var(--bg)]">
          <p aria-live="polite" className="text-[15px] text-[var(--text-muted)]">
            {results.length} {results.length === 1 ? "product" : "products"}
          </p>
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {hasFilters ? (
              <Button
                ref={filterButtonRef}
                variant="secondary"
                size="sm"
                onClick={() => setDrawerOpen(true)}
                aria-haspopup="dialog"
                className="lg:hidden px-4"
              >
                {!section ? "Search and filter" : "Filter"}
                {activeCount ? ` (${activeCount})` : ""}
              </Button>
            ) : null}
            {/* SC-7: a visible "Sort"; screen readers keep the full name */}
            <label htmlFor="catalog-sort" className="text-[15px] font-semibold text-[var(--text-primary)]">
              <span aria-hidden="true">Sort</span>
              <span className="sr-only">Sort products</span>
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => setParam("sort", e.target.value === "featured" ? null : e.target.value)}
              className="ui-field w-auto max-w-full min-w-0 cursor-pointer"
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
              <Button
                variant="chip"
                size="sm"
                onClick={() => setParam("q", null)}
                aria-label={`Remove search: ${query}`}
                className="is-selected"
                iconAfter={<CloseIcon className="w-4 h-4" />}
              >
                &ldquo;{query}&rdquo;
              </Button>
            ) : null}
            {Object.entries(active).map(([k, v]) => {
              const label = groups.find((g) => g.key === k)?.options.find((o) => o.value === v)?.label ?? v;
              return (
                // No aria-pressed: a remove chip is not a toggle (review D8)
                <Button
                  key={k}
                  variant="chip"
                  size="sm"
                  onClick={() => setParam(k, null)}
                  aria-label={`Remove filter: ${label}`}
                  className="is-selected"
                  iconAfter={<CloseIcon className="w-4 h-4" />}
                >
                  {label}
                </Button>
              );
            })}
            <Button variant="quiet" onClick={clearAll}>
              Clear all
            </Button>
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
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    Remove a filter, or try another word, like sakinalu or saree.
                  </p>
                  {/* A search with no match offers a way on (SC-11, P18) */}
                  {query ? <NoMatchSuggestions className="mx-auto mt-4 flex max-w-[44rem] flex-col items-center [&_ul]:justify-center" /> : null}
                </>
              )}
              {/* SC-12: say what the button clears */}
              {query && activeCount === 0 ? (
                <Button variant="secondary" size="md" onClick={() => setParam("q", null)} className="mt-5">
                  Clear search
                </Button>
              ) : (
                <Button variant="secondary" size="md" onClick={clearAll} className="mt-5">
                  Clear filters
                </Button>
              )}
            </div>
          ) : grouped ? (
            <div className="space-y-12 lg:space-y-[72px]">
              {grouped.map((g, i) => (
                <section key={g.section.id} aria-labelledby={`grp-${g.section.id}`}>
                  <h2 id={`grp-${g.section.id}`} className="type-editorial-m mb-6">
                    {g.section.label}{" "}
                    <span className="font-sans text-sm font-normal text-[var(--text-muted)]">({g.items.length})</span>
                  </h2>
                  {i === 0 ? (
                    <ProductGrid products={g.items} priorityCount={2} />
                  ) : (
                    <Reveal>
                      <ProductGrid products={g.items} />
                    </Reveal>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <section aria-labelledby="products-heading">
              {/* Product names are h3: this keeps the heading levels in order
                  (h1 page, h2 products, h3 each product) for screen readers */}
              <h2 id="products-heading" className="sr-only">Products</h2>
              {/* With a price chosen, a card opens on a size in that price */}
              <ProductGrid
                products={results}
                priorityCount={2}
                startOn={(p) =>
                  active.price
                    ? p.variants.find((v) => inPriceBand([effectivePrice(state, v.id, v.price)], active.price))?.id
                    : undefined
                }
              />
            </section>
          )}
        </div>

        {/* Bulk orders (kept from the earlier shop page) */}
        <div className="mt-14 lg:mt-20 rounded-[var(--radius-card)] bg-[var(--surface-subtle)] p-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h2 className="type-editorial-m">Wedding favours &amp; bulk hampers</h2>
            <p className="text-[15px] text-[var(--text-muted)] mt-1">
              Pindi vantalu tins, masala boxes and ikat trunks for weddings and corporate gifting.
            </p>
          </div>
          <ButtonLink href="/book?service=Pindi+vantalu+(festival+%2F+bulk+order)" variant="secondary" size="md" className="shrink-0">
            Request bulk quote
          </ButtonLink>
        </div>

        {drawerOpen ? (
          <FilterDrawer onClose={closeDrawer} onClear={clearAll} count={results.length}>
            {controls("m-")}
          </FilterDrawer>
        ) : null}
      </div>
    </>
  );
}

// Mobile filter drawer: focus moves in, Tab stays inside, Escape closes and
// focus returns to the Filter button
function FilterDrawer({
  onClose,
  onClear,
  count,
  children,
}: {
  onClose: () => void;
  onClear: () => void;
  count: number;
  children: React.ReactNode;
}) {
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
      <div aria-hidden="true" onClick={onClose} className="scrim-in absolute inset-0 bg-[var(--scrim)]" />
      <div
        ref={panelRef}
        className="sheet-in absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[var(--radius-editorial)] bg-[var(--surface)] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-between">
          <h2 id="filter-drawer-title" className="type-sub">
            Filter products
          </h2>
          <Button variant="icon" onClick={onClose} aria-label="Close filters" className="-mr-2">
            <CloseIcon className="w-6 h-6" />
          </Button>
        </div>
        <div className="mt-2 space-y-6">{children}</div>
        {/* Clear all (SC-8) resets without closing; the main button says what
            you get: the live count */}
        <div className="mt-6 flex items-center gap-3">
          <Button variant="quiet" onClick={onClear} className="shrink-0">
            Clear all
          </Button>
          <Button variant="primary" size="lg" onClick={onClose} className="min-w-0 flex-1">
            Show {count} {count === 1 ? "product" : "products"}
          </Button>
        </div>
      </div>
    </div>
  );
}
