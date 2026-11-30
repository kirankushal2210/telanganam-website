"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/data/catalog";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { MinusIcon, PlusIcon } from "@/components/brand/Icons";
import { useVariantStock } from "@/lib/store/hooks";
import { effectivePrice, useStore } from "@/lib/store/store";

/* Quick-commerce product row: horizontally scrolling cards with a grey
   image well, size, price and an ADD button that turns into a stepper. */

export function ProductRail({
  title,
  seeAllHref,
  products,
  bare = false,
}: {
  title: string;
  // Kept for older callers; Telugu is no longer shown on rows
  te?: string;
  seeAllHref: string;
  products: Product[];
  // No title row: the section around it already names it
  bare?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateArrows, products]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: dir * el.clientWidth * 0.85,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return (
    <section aria-label={title} className={bare ? "" : "mt-12 first:mt-0"}>
      <div className={bare ? "hidden" : "flex items-baseline justify-between gap-4 mb-4"}>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
            {title}
          </h3>
        </div>
        <Link
          href={seeAllHref}
          className="control-transition shrink-0 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]"
        >
          see all
        </Link>
      </div>

      <div className="relative">
        <div
          ref={trackRef}
          onScroll={updateArrows}
          className="-mx-4 sm:mx-0 px-4 sm:px-0 flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 sm:scroll-px-0 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <ProductTile
              key={product.id}
              product={product}
              className="snap-start shrink-0 w-[168px] sm:w-[216px]"
            />
          ))}
        </div>

        {canPrev ? (
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            aria-label={`Scroll ${title} back`}
            className="control-transition hidden sm:grid absolute left-0 top-[34%] -translate-x-1/2 -translate-y-1/2 size-10 place-items-center rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-[0_4px_14px_rgba(20,18,16,0.14)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <Chevron dir="left" />
          </button>
        ) : null}
        {canNext ? (
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            aria-label={`Scroll ${title} forward`}
            className="control-transition hidden sm:grid absolute right-0 top-[34%] translate-x-1/2 -translate-y-1/2 size-10 place-items-center rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-[0_4px_14px_rgba(20,18,16,0.14)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <Chevron dir="right" />
          </button>
        ) : null}
      </div>
    </section>
  );
}

// The one product card used everywhere: photo, name, price, and for food
// and gifts an Add button (adds the smallest pack; other sizes on the
// product page). At most one badge: Sold out or Only N left.
export function ProductTile({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  const { addItem, setQty, getVariantQty } = useCart();
  const state = useStore();
  const variant = product.variants[0];
  const qty = getVariantQty(variant.id);
  const { price, soldOut, low, available } = useVariantStock(variant.id, variant.price);
  const atLimit = available !== null && qty >= available;
  const quickAdd = product.category !== "handlooms";
  const prices = product.variants
    .map((v) => effectivePrice(state, v.id, v.price))
    .filter((p): p is number => typeof p === "number");
  const fromPrice = prices.length ? Math.min(...prices) : null;
  const href = `/shop/${product.slug}`;

  const add = () =>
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

  return (
    <article className={`${className} group flex flex-col`}>
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-[var(--surface-subtle)]"
      >
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, 280px"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {soldOut || low ? (
          <span className="absolute left-2 top-2 rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]">
            {soldOut ? "Sold out" : `Only ${available} left`}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="text-sm sm:text-base font-medium leading-snug text-[var(--text-primary)] line-clamp-2">
          <Link href={href} className="hover:underline underline-offset-2">
            {product.name}
          </Link>
        </h3>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2 min-h-9">
          <span aria-live="polite" className="text-sm sm:text-base tabular-nums text-[var(--text-muted)]">
            {fromPrice === null
              ? formatPrice(null)
              : `${product.variants.length > 1 ? "from " : ""}${formatPrice(fromPrice)}`}
          </span>

          {!quickAdd ? null : soldOut && qty === 0 ? null : qty > 0 ? (
            <div className="flex items-center h-9 rounded-full bg-[var(--accent)] text-white">
              <button
                type="button"
                onClick={() => setQty(variant.id, qty - 1)}
                aria-label={`Remove one ${product.name}`}
                className="control-transition grid place-items-center w-8 h-full rounded-l-full hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <MinusIcon className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty(variant.id, qty + 1)}
                disabled={atLimit}
                aria-label={`Add one more ${product.name}`}
                className="control-transition grid place-items-center w-8 h-full rounded-r-full hover:bg-[var(--accent-hover)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <PlusIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={add}
              aria-label={`Add ${product.name}, ${variant.weightOrMeasure}, to bag`}
              className="control-transition h-9 px-4 rounded-full border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] cursor-pointer"
            >
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={dir === "right" ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} />
    </svg>
  );
}
