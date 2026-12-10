"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { showsVegMark, type Product } from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";
import { useCart } from "@/context/CartContext";
import { formatPrice, pricePer100g } from "@/lib/format";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { CheckIcon, MessageIcon, MinusIcon, PlusIcon } from "@/components/brand/Icons";
import { useVariantStock } from "@/lib/store/hooks";
import { WishlistButton } from "@/components/shop/WishlistButton";
import { VegMark } from "@/components/shop/VegMark";
import { Button } from "@/components/ui/Button";
import { flyTo } from "@/lib/fly-to-bag";

/* The product card used everywhere: photo first (1:1 for food and gifts,
   4:5 for handlooms, 8px corners, slow zoom on hover), then name, one line
   of description, the chosen size's real price with its price per 100 g,
   the size choice and an outlined (secondary) Add to bag that turns into a
   charcoal quantity stepper. Card buttons stay secondary on purpose: a grid
   of 8–20 terracotta buttons would leave nothing standing out (Von
   Restorff); terracotta is kept for the one main action of a page. No box around the card: a grid of cards reads as a
   shelf of products, not a page of panels. States come from real stock:
   loading, sold out, only N left, and "all available stock is in your bag". */

export const imageRatioFor = (p: Product) => (p.category === "handlooms" ? "aspect-[4/5]" : "aspect-square");

export function ProductTile({
  product,
  className = "",
  priority = false,
}: {
  product: Product;
  className?: string;
  priority?: boolean;
}) {
  const { addItem, setQty, getVariantQty, dispatchWhatsApp } = useCart();
  const mediaRef = useRef<HTMLDivElement>(null);
  // "Added" for a moment after the Add to bag tap, then the count
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(addedTimer.current), []);
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const qty = getVariantQty(variant.id);
  const { price, soldOut, low, available } = useVariantStock(variant.id, variant.price);
  const [notice, setNotice] = useState("");
  const loading = available === null;
  const atLimit = available !== null && qty >= Math.min(available, SITE_CONFIG.maxQtyPerLine);
  const unpriced = typeof price !== "number";
  // Up to three sizes as chips with the short measure ("250 g", "6.2 m");
  // a select (16px) only for more than three
  const sizesAsChips = product.variants.length > 1 && product.variants.length <= 3;
  const longSizes = product.variants.some((v) => v.weightOrMeasure.length > 6);
  const href = `/shop/${product.slug}`;

  const add = (fromButton = false) => {
    setNotice("");
    if (atLimit) {
      setNotice("All available stock is already in your bag.");
      return;
    }
    if (fromButton) {
      // Start the flight first so the bag badge waits for it to land
      flyTo(mediaRef.current, "bag");
      setJustAdded(true);
      window.clearTimeout(addedTimer.current);
      addedTimer.current = window.setTimeout(() => setJustAdded(false), 1500);
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      te: product.te,
      image: product.image,
      variantId: variant.id,
      variantLabel: variant.label,
      unitLabel: variant.unitLabel,
      price,
    });
  };

  const perUnit = pricePer100g(price, variant.weightOrMeasure);

  return (
    <article className={`${className} product-card relative flex flex-col`}>
      <div ref={mediaRef} className="card-media relative overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-subtle)]">
        <Link href={href} tabIndex={-1} aria-hidden="true" className={`relative block ${imageRatioFor(product)}`}>
          <Image
            src={product.image}
            alt=""
            fill
            preload={priority}
            sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 340px"
            className="object-cover"
          />
        </Link>
        <WishlistButton productId={product.id} name={product.name} className="absolute right-2 top-2 z-10" />
        {soldOut || low ? (
          <span
            className={`absolute left-2 top-2 rounded-[var(--radius-button)] px-2 py-1 text-[13px] font-semibold ${
              soldOut ? "bg-[var(--ink)] text-[var(--on-ink)]" : "bg-[var(--surface)] text-[var(--text-primary)]"
            }`}
          >
            {soldOut ? "Sold out" : `Only ${available} left`}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="flex items-start gap-1.5 text-[15px] font-semibold leading-snug text-[var(--text-primary)]">
          {product.veg && showsVegMark(product) ? <VegMark kind={product.veg} compact size={14} className="mt-[3px] shrink-0" /> : null}
          <Link href={href} className="line-clamp-2 hover:underline underline-offset-2">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-[var(--text-muted)]">{product.shortDesc}</p>

        <p aria-live="polite" className="mt-2 flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <span className="text-[17px] font-semibold text-[var(--text-primary)]">{formatPrice(price)}</span>
          {perUnit ? <span className="text-xs text-[var(--text-muted)]">({perUnit})</span> : null}
          <ApproxPrice amount={typeof price === "number" ? price : null} />
        </p>

        <div className="mt-auto pt-3">
          {product.variants.length === 1 ? (
            <p className="flex h-11 items-center text-[15px] text-[var(--text-muted)]">{variant.weightOrMeasure}</p>
          ) : sizesAsChips ? (
            <div role="radiogroup" aria-label={`${product.name} size`} className="flex gap-1.5">
              {product.variants.map((v) => (
                <Button
                  key={v.id}
                  variant="chip"
                  role="radio"
                  aria-checked={v.id === variant.id}
                  onClick={() => {
                    setVariantId(v.id);
                    setNotice("");
                  }}
                  className={`min-w-0 flex-1 px-1 ${longSizes ? "whitespace-normal text-sm leading-tight" : ""}`}
                >
                  {v.weightOrMeasure}
                </Button>
              ))}
            </div>
          ) : (
            <select
              value={variant.id}
              onChange={(e) => {
                setVariantId(e.target.value);
                setNotice("");
              }}
              aria-label={`${product.name} size`}
              className="ui-field min-h-11 px-2"
            >
              {product.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.weightOrMeasure}
                </option>
              ))}
            </select>
          )}

          <div className="mt-2">
            {qty > 0 ? (
              <div className="flex items-center justify-between h-11 rounded-[var(--radius-button)] bg-[var(--ink)] text-[var(--on-ink)]">
                <Button
                  variant="icon"
                  onClick={() => {
                    setNotice("");
                    setQty(variant.id, qty - 1);
                  }}
                  aria-label={`Remove one ${product.name}, ${variant.weightOrMeasure}`}
                  className="text-[var(--on-ink)] hover:bg-[var(--ink-hover)] rounded-r-none"
                >
                  <MinusIcon className="w-5 h-5" />
                </Button>
                <span className="inline-flex items-center gap-1 text-[15px] font-semibold tabular-nums" aria-live="polite">
                  {justAdded ? (
                    <>
                      <CheckIcon className="w-4 h-4" /> Added
                    </>
                  ) : (
                    <>
                      <span key={qty} className="juice-pop">{qty}</span> in bag
                    </>
                  )}
                </span>
                <Button
                  variant="icon"
                  onClick={() => add()}
                  disabled={atLimit}
                  aria-label={`Add one more ${product.name}, ${variant.weightOrMeasure}`}
                  className="text-[var(--on-ink)] hover:bg-[var(--ink-hover)] rounded-l-none aria-disabled:text-[var(--on-ink)] aria-disabled:opacity-40"
                >
                  <PlusIcon className="w-5 h-5" />
                </Button>
              </div>
            ) : unpriced && !loading ? (
              <Button
                variant="whatsapp"
                size="sm"
                full
                icon={<MessageIcon className="w-5 h-5" />}
                onClick={() =>
                  dispatchWhatsApp(`Namaste Telanganam. Please share the price of ${product.name} (${variant.label}).`)
                }
              >
                Ask price
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                full
                onClick={() => add(true)}
                disabled={loading || soldOut}
                // The accessible name starts with the visible text (WCAG 2.5.3); a
                // disabled button keeps just its visible text
                aria-label={loading || soldOut ? undefined : `Add to bag: ${product.name}, ${variant.weightOrMeasure}`}
              >
                {loading ? "Checking stock…" : soldOut ? "Sold out" : "Add to bag"}
              </Button>
            )}
          </div>
          {notice ? (
            <p role="status" className="mt-2 text-sm font-medium text-[var(--text-primary)]">
              {notice}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

// A responsive grid of product cards: 2 columns on phones, 3 on tablets,
// 4 on desktops (one column below 360px so nothing is squeezed)
export function ProductGrid({
  products,
  priorityCount = 0,
  columns = 4,
}: {
  products: Product[];
  priorityCount?: number;
  columns?: 3 | 4;
}) {
  return (
    <ul
      className={`grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 ${columns === 4 ? "xl:grid-cols-4" : ""} gap-x-3 gap-y-8 lg:gap-x-6 lg:gap-y-12`}
    >
      {products.map((product, i) => (
        <li key={product.id} className="flex">
          <ProductTile product={product} className="w-full" priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

// One row of product cards that scrolls sideways, with previous / next
// arrow buttons (shown only when there is more to see). Nothing moves by
// itself: arrows, swipe, trackpad or the keyboard move it.
export function ProductRow({ products, label }: { products: Product[]; label: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    // The observer reports once on start, then whenever the row resizes
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    el.addEventListener("scrollend", measure);
    // Measure again once fonts and images have settled the layout
    window.addEventListener("load", measure);
    const late = window.setTimeout(measure, 1200);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
      el.removeEventListener("scrollend", measure);
      window.removeEventListener("load", measure);
      window.clearTimeout(late);
    };
  }, [measure, products.length]);

  const move = (dir: 1 | -1) => {
    const el = listRef.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth, behavior: calm ? "auto" : "smooth" });
    // Update the arrows even if no scroll event arrives (e.g. a hidden tab)
    // or the scroll lands late: check a few times over the next second
    for (const ms of [60, 250, 500, 900]) window.setTimeout(measure, ms);
  };

  // Floating arrows over the photos: icon buttons with a visible circle
  const ARROW =
    "absolute top-[30%] z-10 rounded-full bg-[var(--surface)] text-[var(--ink)] shadow-[0_4px_14px_rgba(37,33,30,0.18)] hover:bg-[var(--ink)] hover:text-[var(--on-ink)]";

  return (
    <div role="group" aria-label={label} className="relative">
      <ul
        ref={listRef}
        className="flex gap-3 lg:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth motion-reduce:scroll-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <li
            key={product.id}
            className="flex shrink-0 snap-start w-[calc((100%-0.75rem)/2)] md:w-[calc((100%-1.5rem)/3)] lg:w-[calc((100%-3rem)/3)] xl:w-[calc((100%-4.5rem)/4)]"
          >
            <ProductTile product={product} className="w-full" />
          </li>
        ))}
      </ul>
      {canPrev ? (
        <Button variant="icon" onClick={() => move(-1)} aria-label={`Previous ${label}`} className={`${ARROW} left-1 lg:-left-5`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </Button>
      ) : null}
      {canNext ? (
        <Button variant="icon" onClick={() => move(1)} aria-label={`Next ${label}`} className={`${ARROW} right-1 lg:-right-5`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </Button>
      ) : null}
    </div>
  );
}
