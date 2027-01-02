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
import { useHiddenProducts, useVariantStock } from "@/lib/store/hooks";
import { WishlistButton } from "@/components/shop/WishlistButton";
import { VegMark } from "@/components/shop/VegMark";
import { Button } from "@/components/ui/Button";
import { flyTo } from "@/lib/fly-to-bag";
import { announce } from "@/lib/announce";

/* The product card used everywhere, after flamingoestate.com: a rounded
   photo, then from the left the name, the pack sizes as plain words, and one
   outlined pill with "Add to bag" on the left and the price on the right. No
   box around the card and no description: that is on the product page. One
   link wraps the photo and the name, so the tap target is the top of the card
   and a screen reader hears one link; the heart, sizes and pill stay outside
   it. The price sits on the pill but not in the button, so it is read as text
   and stays put while the button's words change. States come from real stock:
   loading, sold out, only N left, and "all available stock is in your bag". */

export const imageRatioFor = (p: Product) => (p.category === "handlooms" ? "aspect-[4/5]" : "aspect-square");

export function ProductTile({
  product,
  className = "",
  priority = false,
  startVariantId,
}: {
  product: Product;
  className?: string;
  priority?: boolean;
  startVariantId?: string;
}) {
  const { addItem, setQty, getVariantQty, dispatchWhatsApp } = useCart();
  const mediaRef = useRef<HTMLDivElement>(null);
  // "Added" for a moment after the Add to bag tap, then the count
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(addedTimer.current), []);
  const [variantId, setVariantId] = useState(startVariantId ?? product.variants[0].id);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const qty = getVariantQty(variant.id);
  const { price, soldOut, closed, low, available } = useVariantStock(variant.id, variant.price);
  const [notice, setNotice] = useState("");
  const loading = available === null;
  // Nothing can be added: still loading, sold out, or the shop isn't open yet
  const cannotAdd = loading || closed || soldOut;
  const atLimit = available !== null && qty >= Math.min(available, SITE_CONFIG.maxQtyPerLine);
  const unpriced = typeof price !== "number";
  // Sizes as chips (15px, may wrap to 2 lines, never under 44px wide) only
  // when the labels are short enough for the card: up to 3 sizes, and no
  // label longer than 7 characters with 3 chips or 12 with 2. Anything else
  // is the 48px select.
  const longest = Math.max(...product.variants.map((v) => v.weightOrMeasure.length));
  const sizesAsChips =
    product.variants.length > 1 && product.variants.length <= 3 && longest <= (product.variants.length === 3 ? 7 : 12);
  const href = `/shop/${product.slug}`;
  const altPhoto = product.gallery?.[0];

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
    // CD-2: said once in the shared polite region
    announce(`Added ${product.name}, ${variant.weightOrMeasure}, to your bag.`);
  };

  const perUnit = pricePer100g(price, variant.weightOrMeasure);

  return (
    <article className={`${className} product-card relative flex min-w-0 flex-col`}>
      <Link href={href} className="group/link block">
        <div ref={mediaRef} className="card-media relative overflow-hidden bg-[var(--surface-subtle)]">
          <div className={`relative ${imageRatioFor(product)}`}>
            <Image
              src={product.image}
              alt=""
              fill
              preload={priority}
              fetchPriority={priority ? "high" : undefined}
              sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 340px"
              className="object-cover"
            />
            {altPhoto ? (
              <Image src={altPhoto} alt="" fill data-alt-photo="" sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 340px" className="object-cover" />
            ) : null}
          </div>
        </div>
        <div className="pt-3">
          <h3 className="flex items-start gap-1.5 type-name text-[var(--text-primary)]">
            {product.veg && showsVegMark(product) ? <VegMark kind={product.veg} compact size={14} className="mt-1 shrink-0 sm:mt-[5px]" /> : null}
            <span className="line-clamp-2 underline-offset-[3px] group-hover/link:underline group-focus-visible/link:underline">{product.name}</span>
          </h3>
        </div>
      </Link>

      <WishlistButton productId={product.id} name={product.name} className="absolute right-2 top-2 z-10" />
      {!closed && (soldOut || low) ? (
        <span
          className={`absolute left-2.5 top-2.5 z-10 rounded-full px-2.5 py-1 text-[13px] font-medium ${
            soldOut ? "bg-[var(--ink)] text-[var(--on-ink)]" : "bg-[var(--surface)] text-[var(--text-primary)]"
          }`}
        >
          {soldOut ? "Sold out" : `Only ${available} left`}
        </span>
      ) : null}

      <div className="mt-auto flex flex-col">
        <div>
          {product.variants.length === 1 ? (
            <p className="flex h-11 items-center text-sm text-[var(--text-muted)]">{variant.weightOrMeasure}</p>
          ) : sizesAsChips ? (
            <div role="radiogroup" aria-label={`${product.name} size`} className="flex gap-x-2.5">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={v.id === variant.id}
                  onClick={() => {
                    setVariantId(v.id);
                    setNotice("");
                  }}
                  className="min-h-11 min-w-11 cursor-pointer text-left text-sm leading-tight text-[var(--text-muted)] underline-offset-[6px] decoration-1 transition-colors duration-150 hover:text-[var(--text-primary)] aria-checked:text-[var(--text-primary)] aria-checked:underline"
                >
                  {v.weightOrMeasure}
                </button>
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
              className="ui-field !min-h-11 !border-transparent !bg-transparent !px-0 text-sm"
            >
              {product.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.weightOrMeasure}
                </option>
              ))}
            </select>
          )}

          {unpriced && !loading ? (
            <Button
              variant="whatsapp"
              size="sm"
              full
              icon={<MessageIcon className="w-5 h-5" />}
              aria-label={`Ask the price of ${product.name} on WhatsApp`}
              onClick={() =>
                dispatchWhatsApp(`Namaste Telangaanam. Please share the price of ${product.name} (${variant.label}).`)
              }
            >
              Ask price
            </Button>
          ) : (
            <div className={`card-pill relative flex h-11 items-center justify-between rounded-full border ${qty > 0 && !closed ? "border-[var(--ink)]" : cannotAdd ? "border-[var(--border-strong)] px-3 sm:px-4" : "card-pill--add border-[var(--ink)] px-3 sm:px-4"}`}>
              {qty > 0 && !closed ? (
                <>
                  <Button
                    variant="icon"
                    onClick={() => {
                      setNotice("");
                      setQty(variant.id, qty - 1);
                    }}
                    aria-label={`Remove one ${product.name}, ${variant.weightOrMeasure}`}
                  >
                    <MinusIcon className="w-4 h-4" />
                  </Button>
                  {/* The add itself is announced once by CD-2, so "Added" is not live */}
                  <span className="inline-flex items-center justify-center gap-1 text-[13px] font-medium uppercase tracking-[0.03em] tabular-nums" aria-live={justAdded ? "off" : "polite"}>
                    {justAdded ? (
                      <>
                        <CheckIcon className="w-4 h-4" /> Added
                      </>
                    ) : (
                      <>
                        <span key={qty} className="juice-pop">{qty}</span> <span className="max-sm:sr-only">in bag</span>
                      </>
                    )}
                  </span>
                  <Button
                    variant="icon"
                    onClick={() => add()}
                    disabled={atLimit}
                    aria-label={`Add one more ${product.name}, ${variant.weightOrMeasure}`}
                  >
                    <PlusIcon className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (!cannotAdd) add(true);
                    }}
                    aria-disabled={cannotAdd ? true : undefined}
                    // The accessible name starts with the visible text (WCAG 2.5.3); a
                    // disabled button keeps just its visible text
                    aria-label={cannotAdd ? undefined : `Add to bag: ${product.name}, ${variant.weightOrMeasure}`}
                    className="h-full cursor-pointer whitespace-nowrap text-[12px] font-medium uppercase tracking-[0.03em] after:absolute after:-inset-px after:rounded-full after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--focus-ring)] aria-disabled:cursor-not-allowed aria-disabled:text-[var(--text-muted)] sm:text-[13px]"
                  >
                    {loading ? "Checking stock…" : closed ? "Opening soon" : soldOut ? "Sold out" : "Add to bag"}
                  </button>
                  {/* While the stock loads, a phone card has no room for both */}
                  <p aria-live="polite" className={`pointer-events-none text-[13px] tabular-nums sm:text-sm ${loading ? "max-sm:hidden" : ""}`}>
                    {formatPrice(price)}
                  </p>
                </>
              )}
            </div>
          )}
          {/* The line keeps its height when empty, so sizes and prices line up
              across a row. With the card in the bag, the price moves here */}
          <p className="mt-1.5 min-h-4 text-xs tabular-nums text-[var(--text-muted)]">
            {qty > 0 && !unpriced ? <span className="text-[var(--text-primary)]">{formatPrice(price)} </span> : null}
            <ApproxPrice amount={typeof price === "number" ? price : null} /> {perUnit ? `(${perUnit})` : null}
          </p>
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
  startOn,
}: {
  products: Product[];
  priorityCount?: number;
  columns?: 3 | 4;
  // The size each card opens on, when it is not the first one
  startOn?: (product: Product) => string | undefined;
}) {
  return (
    <ul
      className={`grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 ${columns === 4 ? "xl:grid-cols-4" : ""} gap-x-3 gap-y-8 sm:gap-x-4 lg:gap-x-5 lg:gap-y-12`}
    >
      {products.map((product, i) => {
        const start = startOn?.(product);
        return (
          <li key={product.id} className="flex">
            {/* The key makes the card open again when its starting size changes */}
            <ProductTile key={start} product={product} className="w-full" priority={i < priorityCount} startVariantId={start} />
          </li>
        );
      })}
    </ul>
  );
}

// One row of product cards that scrolls sideways, with previous / next
// arrow buttons (shown only when there is more to see) and a thin line under
// it that shows how far along you are. The next card always shows at the
// right edge. Nothing moves by itself: arrows, swipe, trackpad or the
// keyboard move it.
export function ProductRow({ products: all, label }: { products: Product[]; label: string }) {
  const hidden = useHiddenProducts();
  const products = all.filter((p) => !hidden(p.id));
  const listRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const barRef = useRef<HTMLSpanElement>(null);

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    if (barRef.current) {
      barRef.current.style.width = `${(el.clientWidth / el.scrollWidth) * 100}%`;
      barRef.current.style.left = `${(el.scrollLeft / el.scrollWidth) * 100}%`;
    }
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
    "absolute top-[28%] z-10 rounded-full bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-float)] hover:bg-[var(--ink)] hover:text-[var(--on-ink)]";

  return (
    <div role="group" aria-label={label} className="relative">
      <ul
        ref={listRef}
        className="-my-1 -mx-[var(--gutter)] flex gap-3 overflow-x-auto px-[var(--gutter)] py-1 scroll-px-[var(--gutter)] lg:gap-5 snap-x snap-mandatory scroll-smooth motion-reduce:scroll-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <li
            key={product.id}
            className="flex shrink-0 snap-start w-[72%] min-[360px]:w-[calc((100%-0.75rem)/2.12)] md:w-[calc((100%-2.25rem)/3.2)] xl:w-[calc((100%-5rem)/4.25)]"
          >
            <ProductTile product={product} className="w-full" />
          </li>
        ))}
      </ul>
      {canPrev ? (
        <Button variant="icon" onClick={() => move(-1)} aria-label={`Previous ${label}`} className={`${ARROW} left-1 lg:-left-6`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </Button>
      ) : null}
      {canNext ? (
        <Button variant="icon" onClick={() => move(1)} aria-label={`Next ${label}`} className={`${ARROW} right-1 lg:-right-6`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </Button>
      ) : null}
      <div aria-hidden="true" className={`relative mx-auto mt-6 h-px max-w-[78%] bg-[var(--border-strong)] ${canPrev || canNext ? "" : "invisible"}`}>
        <span ref={barRef} className="absolute -top-px h-[3px] rounded-full bg-[var(--ink)]" />
      </div>
    </div>
  );
}
