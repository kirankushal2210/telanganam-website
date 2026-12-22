"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { PRODUCTS, type Product, type ProductCategory } from "@/data/catalog";
import { ProductGrid, ProductRow } from "@/components/shop/ProductRail";
import { Reveal } from "@/components/ui/Reveal";
import { useHiddenProducts } from "@/lib/store/hooks";
import { useOnlinePayment } from "@/lib/payments/client";
import { ArrowIcon } from "@/components/brand/Icons";
import { TrustItem } from "@/components/home/TrustStrip";

/* Home-page product blocks, from real catalog data only.
   - CategoryTabs: one tab per category (each keeps one photo shape),
     products marked `featured` first. A real tablist: arrow keys, Home, End.
     With nothing to show it renders `empty` (Kitchen: HM-14).
   - HomeProducts: a rail of a few products from some categories; with
     `columns={3}` a rail on phones and a 3-column grid from 768px (P20).
   - IfProducts: renders its children only while those categories have a
     product to show (the Gifts band is hidden when empty).
   - PaymentTrustFact: the trust row's payment fact (HM-22). */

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
  empty = null,
}: {
  tabs: ProductTab[];
  labelledBy: string;
  // Adds an "All" tab first, with the products of every tab in one row;
  // `viewAll` is its link text (HM-13), so it makes sense on its own
  all?: { label: string; href: string; viewAll?: string };
  limit?: number;
  // Shown instead of the tabs when no product can be shown
  empty?: React.ReactNode;
}) {
  const hidden = useHiddenProducts();
  const given = allTabs.filter((t) => productsIn(t, hidden, 1).length > 0);
  const tabs: ProductTab[] =
    all && given.length > 1
      ? [{ id: "all", label: all.label, href: all.href, categories: given.map((t) => t.id as ProductCategory) }, ...given]
      : given;
  const [active, setActiveTab] = useState(0);
  // The products slide in only after a tab is chosen, not on first load
  const [touched, setTouched] = useState(false);
  const setActive = (i: number) => {
    setActiveTab(i);
    setTouched(true);
  };
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  if (tabs.length === 0) return <>{empty}</>;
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
                className={`relative shrink-0 h-12 px-4 text-base font-semibold cursor-pointer transition-colors duration-150 after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:bg-[var(--accent)] after:transition-transform after:duration-[var(--dur-base)] after:ease-out ${
                  selected
                    ? "text-[var(--text-primary)] after:scale-x-100"
                    : "text-[var(--text-muted)] after:scale-x-0 hover:text-[var(--text-primary)]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <Link
          href={current.href}
          className={buttonClasses({ variant: "quiet", className: "-mr-1" })}
        >
          {current.id === "all" ? (all?.viewAll ?? "View all") : `View all ${current.label.toLowerCase()}`}
          <ArrowIcon />
        </Link>
      </div>
      <div
        id={`panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${current.id}`}
        tabIndex={0}
        className="mt-6 focus-visible:outline-offset-4"
      >
        <Reveal>
          <div key={current.id} className={touched ? "panel-in" : undefined}>
            <ProductRow products={productsIn(current, hidden, limit)} label={`${current.label} products`} />
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export function HomeProducts({
  categories,
  limit = 10,
  columns = 4,
  label = "Products",
}: {
  categories: ProductCategory[];
  limit?: number;
  columns?: 3 | 4;
  // Names the rail for screen readers (and its arrows: "Next {label}")
  label?: string;
}) {
  const hidden = useHiddenProducts();
  const products = PRODUCTS.filter((p) => categories.includes(p.category) && !hidden(p.id))
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, limit);
  if (products.length === 0) return null;
  // Three cards: a sideways row on phones (a 2-column grid would leave the
  // third card alone), three across from tablet width up
  return columns === 3 ? (
    <Reveal>
      <div className="md:hidden">
        <ProductRow products={products} label={label} />
      </div>
      <div className="hidden md:block">
        <ProductGrid products={products} columns={3} />
      </div>
    </Reveal>
  ) : (
    <Reveal>
      <ProductRow products={products} label={label} />
    </Reveal>
  );
}

export function IfProducts({ categories, children }: { categories: ProductCategory[]; children: React.ReactNode }) {
  const hidden = useHiddenProducts();
  const any = PRODUCTS.some((p) => categories.includes(p.category) && !hidden(p.id));
  return any ? <>{children}</> : null;
}

// HM-22: how paying works. Until the server answers, and while online
// payment is off, the UPI-link wording (the default today)
export function PaymentTrustFact() {
  const online = useOnlinePayment();
  const [title, body] = online?.enabled
    ? ["Pay by UPI, card or net banking", "At checkout."]
    : ["Pay by UPI link", "Our team confirms your order and sends the link."];
  return (
    <TrustItem icon="pay" title={title} body={body} />
  );
}
