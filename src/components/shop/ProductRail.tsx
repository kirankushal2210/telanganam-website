"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { MinusIcon, PlusIcon } from "@/components/brand/Icons";
import { useVariantStock } from "@/lib/store/hooks";
import { WishlistButton } from "@/components/shop/WishlistButton";
import { VegMark } from "@/components/shop/VegMark";

/* The product card used everywhere (DESIGN.md): white card on the warm
   canvas, 8px corners, 1:1 photo for food and gifts, 4:5 for handlooms;
   English name, Telugu name, size choice, the selected size's real price
   and a full-width terracotta Add to bag that turns into the existing
   quantity stepper. States come from real stock: loading, sold out, only
   N left, and "all available stock is in your bag". */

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
  const { addItem, setQty, getVariantQty } = useCart();
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const qty = getVariantQty(variant.id);
  const { price, soldOut, low, available } = useVariantStock(variant.id, variant.price);
  const [notice, setNotice] = useState("");
  const loading = available === null;
  const atLimit = available !== null && qty >= Math.min(available, SITE_CONFIG.maxQtyPerLine);
  const unpriced = typeof price !== "number";
  // Short sizes ("100 g", "1 kg") as buttons; longer names in a select
  const sizesAsChips =
    product.variants.length > 1 && product.variants.every((v) => v.weightOrMeasure.length <= 6);
  const href = `/shop/${product.slug}`;

  const add = () => {
    setNotice("");
    if (atLimit) {
      setNotice("All available stock is already in your bag.");
      return;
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

  return (
    <article
      className={`${className} relative flex flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] overflow-hidden`}
    >
      <WishlistButton productId={product.id} name={product.name} className="absolute right-2 top-2 z-10" />
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block ${imageRatioFor(product)} bg-[var(--surface-subtle)]`}
      >
        <Image
          src={product.image}
          alt=""
          fill
          preload={priority}
          sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 340px"
          className="object-cover"
        />
        {soldOut || low ? (
          <span className="absolute left-2 top-2 rounded-[var(--radius-button)] bg-[var(--surface)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)]">
            {soldOut ? "Sold out" : `Only ${available} left`}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="flex items-start gap-1.5 text-[15px] sm:text-base font-semibold leading-snug text-[var(--text-primary)]">
          {product.veg ? <VegMark kind={product.veg} compact size={14} className="mt-[3px] shrink-0" /> : null}
          <Link href={href} className="hover:underline underline-offset-2">
            {product.name}
          </Link>
        </h3>
        <p lang="te" className="mt-0.5 font-telugu text-[13px] text-[var(--text-muted)]">
          {product.te}
        </p>

        {product.variants.length === 1 ? (
          <p className="mt-3 text-sm text-[var(--text-muted)]">{variant.weightOrMeasure}</p>
        ) : sizesAsChips ? (
          <div role="radiogroup" aria-label={`${product.name} size`} className="mt-3 flex flex-wrap gap-1.5">
            {product.variants.map((v) => {
              const selected = v.id === variant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setVariantId(v.id);
                    setNotice("");
                  }}
                  className={`h-11 min-w-11 rounded-[var(--radius-button)] border px-2.5 text-[13px] font-medium cursor-pointer transition-colors duration-150 ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]"
                      : "border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent)]"
                  }`}
                >
                  {v.weightOrMeasure}
                </button>
              );
            })}
          </div>
        ) : (
          <select
            value={variant.id}
            onChange={(e) => {
              setVariantId(e.target.value);
              setNotice("");
            }}
            aria-label={`${product.name} size`}
            className="mt-3 h-11 w-full rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)] px-2 text-[13px] text-[var(--text-primary)] cursor-pointer"
          >
            {product.variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        )}

        <div className="mt-auto pt-3">
          <p aria-live="polite" className="text-base font-semibold tabular-nums text-[var(--text-primary)]">
            {formatPrice(price)} <ApproxPrice amount={typeof price === "number" ? price : null} />
          </p>

          <div className="mt-3">
            {qty > 0 ? (
              <div className="flex items-center justify-between h-11 rounded-[var(--radius-button)] bg-[var(--accent)] text-white">
                <button
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setQty(variant.id, qty - 1);
                  }}
                  aria-label={`Remove one ${product.name}, ${variant.weightOrMeasure}`}
                  className="grid place-items-center w-11 h-full rounded-l-[var(--radius-button)] hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <MinusIcon className="w-4 h-4" />
                </button>
                <span className="text-sm font-semibold tabular-nums" aria-live="polite">
                  {qty} in bag
                </span>
                <button
                  type="button"
                  onClick={add}
                  disabled={atLimit}
                  aria-label={`Add one more ${product.name}, ${variant.weightOrMeasure}`}
                  className="grid place-items-center w-11 h-full rounded-r-[var(--radius-button)] hover:bg-[var(--accent-hover)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <PlusIcon className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={add}
                disabled={loading || soldOut || unpriced}
                // The accessible name starts with the visible text (WCAG 2.5.3); a
                // disabled button keeps just its visible text
                aria-label={loading || soldOut || unpriced ? undefined : `Add to bag: ${product.name}, ${variant.weightOrMeasure}`}
                className="w-full h-11 rounded-[var(--radius-button)] bg-[var(--accent)] text-sm font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] disabled:text-[var(--text-muted)] transition-colors duration-150"
              >
                {loading ? "Checking stock…" : soldOut ? "Sold out" : unpriced ? "Price on WhatsApp" : "Add to bag"}
              </button>
            )}
          </div>
          {notice ? (
            <p role="status" className="mt-2 text-xs font-medium text-[var(--accent-text)]">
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
      className={`grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 ${columns === 4 ? "xl:grid-cols-4" : ""} gap-3 lg:gap-6`}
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

  const ARROW =
    "absolute top-[32%] z-10 grid place-items-center w-11 h-11 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] cursor-pointer transition-colors duration-150";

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
        <button type="button" onClick={() => move(-1)} aria-label={`Previous ${label}`} className={`${ARROW} left-1 lg:-left-5`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>
      ) : null}
      {canNext ? (
        <button type="button" onClick={() => move(1)} aria-label={`Next ${label}`} className={`${ARROW} right-1 lg:-right-5`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
