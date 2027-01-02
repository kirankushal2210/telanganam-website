"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { PRODUCTS } from "@/data/catalog";
import { formatInr, formatPrice } from "@/lib/format";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { buildCartWhatsAppMessage } from "@/lib/whatsapp";
import { ProductGrid } from "@/components/shop/ProductRail";
import { BagLineNotice, atMax, useUndoableRemove } from "@/components/shop/BagLineNotice";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";
import { Button, ButtonLink } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { FreeDeliveryMeter } from "@/components/shop/FreeDeliveryMeter";
import { BagSuggestions } from "@/components/shop/BagSuggestions";
import { OpeningSoon } from "@/components/shop/OpeningSoon";
import { useHiddenProducts, useShopClosed } from "@/lib/store/hooks";
import { BagIcon, MessageIcon, MinusIcon, PlusIcon } from "@/components/brand/Icons";
import { useOnlinePayment } from "@/lib/payments/client";
import { payText } from "@/lib/payments/methods";
import { LoadingLine } from "@/components/ui/Notice";
import { announce } from "@/lib/announce";
import { usePinnedBarPadding } from "@/lib/use-pinned-bar";

const noop = () => () => {};
const PHONE_QUERY = "(max-width: 1023.98px)";
const subscribePhone = (cb: () => void) => {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export default function CartPage() {
  const { items, totalCount, subtotal, hasUnpricedItems, hasExcludedLines, setQty, clearCart, dispatchWhatsApp } =
    useCart();
  const { remove, notice: removedNotice } = useUndoableRemove();
  const online = useOnlinePayment();
  const hidden = useHiddenProducts();
  const closed = useShopClosed();
  // The bag lives in this browser, so the server can't render it: show a
  // loading line until the page is running in the browser
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);

  // More from the kitchen that isn't in the bag yet (one photo shape)
  const suggestions = PRODUCTS.filter(
    (p) =>
      (p.category === "masalas" || p.category === "pindi-vantalu") &&
      !hidden(p.id) &&
      !items.some((item) => item.productId === p.id),
  ).slice(0, 4);

  // Phones: a checkout bar pinned to the bottom whenever the summary's own
  // button is out of view, above or below (spec §8), so the main action is
  // always on screen. Desktop never shows it (the summary is sticky there).
  const checkoutRef = useRef<HTMLAnchorElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [buttonOutOfView, setButtonOutOfView] = useState(false);
  const isPhone = useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);
  const hasItems = inBrowser && items.length > 0;
  useEffect(() => {
    const el = checkoutRef.current;
    if (!hasItems || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setButtonOutOfView(!entry.isIntersecting));
    io.observe(el);
    return () => {
      io.disconnect();
      setButtonOutOfView(false);
    };
  }, [hasItems, closed]);
  const showBar = hasItems && !closed && isPhone && buttonOutOfView;
  // Focused controls scroll clear of the bar while it shows (spec §0 Focus)
  usePinnedBarPadding(barRef, showBar);

  // Clear bag: an inline confirm in place of the button (spec §8, CT-3 to CT-6)
  const [confirming, setConfirming] = useState(false);
  const clearButtonRef = useRef<HTMLButtonElement>(null);
  const confirmHeadingRef = useRef<HTMLHeadingElement>(null);
  const emptyHeadingRef = useRef<HTMLHeadingElement>(null);
  // Where focus goes after the next render (the element only exists then)
  const focusAfter = useRef<"confirm" | "clear" | "empty" | null>(null);
  const setFocusAfter = (target: "confirm" | "clear" | "empty") => {
    focusAfter.current = target;
  };
  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    const el = target === "confirm" ? confirmHeadingRef.current : target === "clear" ? clearButtonRef.current : emptyHeadingRef.current;
    el?.focus();
  });
  const openConfirm = () => {
    setConfirming(true);
    setFocusAfter("confirm");
  };
  const keepBag = () => {
    setConfirming(false);
    setFocusAfter("clear");
  };
  const clearAll = () => {
    clearCart();
    setConfirming(false);
    setFocusAfter("empty");
    announce("Your bag is empty now.");
  };
  // Quantity changes are announced (BD-8); going below 1 is a remove with Undo
  const changeQty = (item: (typeof items)[number], qty: number) => {
    if (qty < 1) {
      remove(item);
      return;
    }
    setQty(item.variantId, qty);
    announce(`${item.name}, ${item.variantLabel}: ${qty} in your bag`);
  };
  const checkoutLabel = hasUnpricedItems ? (
    "Go to checkout"
  ) : (
    <>
      {"Go to checkout · "}
      <RollingNumber value={formatInr(subtotal)} />
    </>
  );

  return (
    <div className={`container-page pt-6 sm:pt-8 pb-10 lg:pb-[72px] ${hasItems ? "max-lg:pb-28" : ""}`}>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--text-muted)]">
          <li>
            <Link href="/" className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
              Home
            </Link>
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[var(--text-primary)]">
              Bag
            </span>
          </li>
        </ol>
      </nav>
      <div className="mt-4 mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="type-commerce-h1 text-[var(--text-primary)] tabular-nums">
          Your bag{inBrowser ? ` (${totalCount})` : ""}
        </h1>
        {hasItems && !confirming ? (
          <Button ref={clearButtonRef} variant="danger" onClick={openConfirm}>
            Clear bag
          </Button>
        ) : null}
      </div>
      {hasItems && confirming ? (
        <div
          className="surface-card mb-6 max-w-xl rounded-[var(--radius-card)] p-5 sm:p-6"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              keepBag();
            }
          }}
        >
          <h2 ref={confirmHeadingRef} tabIndex={-1} className="type-panel text-[var(--text-primary)]">
            Clear your bag?
          </h2>
          <p className="mt-1 text-[15px] text-[var(--text-muted)]">
            This removes all {totalCount} {totalCount === 1 ? "item" : "items"}.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="danger" size="md" onClick={clearAll}>
              Yes, clear bag
            </Button>
            <Button variant="secondary" size="md" onClick={keepBag}>
              Keep my bag
            </Button>
          </div>
        </div>
      ) : null}
      {hasItems ? (
        <div className="mb-6">
          <CheckoutSteps current="bag" />
        </div>
      ) : null}
      <div className="mb-2">{removedNotice}</div>

      {!inBrowser ? (
        <div className="flex min-h-[70vh] justify-center py-16">
          <LoadingLine>Loading your bag…</LoadingLine>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-panel">
          <div className="icon-tile">
            <BagIcon className="w-5 h-5" />
          </div>
          <h2 ref={emptyHeadingRef} tabIndex={-1} className="type-panel text-[var(--text-primary)] mb-6">
            Your bag is empty
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/food" variant="primary" size="md">
              Shop Telangaanam Kitchen
            </ButtonLink>
            <ButtonLink href="/handlooms" variant="quiet" size="md">
              Browse handlooms
            </ButtonLink>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
          <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {items.map((item) => (
              <li key={item.variantId} className="flex gap-4 py-5">
                {/* A withdrawn item has no product page any more, so no link */}
                {item.problem === "unavailable" ? (
                  <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-[var(--radius-card)] overflow-hidden bg-[var(--surface-subtle)] shrink-0 opacity-70">
                    <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />
                  </div>
                ) : (
                  <Link
                    href={`/shop/${item.slug}`}
                    className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-[var(--radius-card)] overflow-hidden bg-[var(--surface-subtle)] shrink-0"
                  >
                    <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />
                  </Link>
                )}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {item.problem === "unavailable" ? (
                        <p className="block text-base font-semibold text-[var(--text-primary)]">{item.name}</p>
                      ) : (
                        <Link
                          href={`/shop/${item.slug}`}
                          className="block text-base font-semibold text-[var(--text-primary)] underline-offset-4 hover:underline focus-visible:underline"
                        >
                          {item.name}
                        </Link>
                      )}
                      <p className="text-[15px] text-[var(--text-muted)] mt-0.5">{item.variantLabel}</p>
                    </div>
                    <Button
                      variant="danger"
                      onClick={() => remove(item)}
                      aria-label={`Remove ${item.name} (${item.variantLabel})`}
                      className="-my-2 -mr-1"
                    >
                      Remove
                    </Button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-4">
                    <div className="inline-flex items-center h-[46px] rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)]">
                      <Button
                        variant="icon"
                        onClick={() => changeQty(item, item.qty - 1)}
                        className="h-full rounded-r-none"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <MinusIcon className="w-5 h-5" />
                      </Button>
                      <span className="w-8 text-center text-base font-semibold tabular-nums">
                        {item.qty}
                      </span>
                      <Button
                        variant="icon"
                        onClick={() => changeQty(item, item.qty + 1)}
                        disabled={atMax(item)}
                        className="h-full rounded-l-none"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <PlusIcon className="w-5 h-5" />
                      </Button>
                    </div>

                    <span className="text-base font-semibold text-[var(--text-primary)] tabular-nums">
                      {typeof item.price === "number" && SITE_CONFIG.showStarterPrices
                        ? formatInr(item.price * item.qty)
                        : formatPrice(item.price)}
                    </span>
                  </div>
                  <BagLineNotice item={item} />
                </div>
              </li>
            ))}
          </ul>
          <BagSuggestions max={3} className="pt-6" />
          </div>

          <aside
            aria-labelledby="summary-heading"
            className="surface-card lg:col-span-4 lg:sticky lg:top-[calc(var(--header-h,0px)+1rem)] rounded-[var(--radius-card)] p-5 sm:p-6 space-y-4"
          >
            <h2 id="summary-heading" className="type-panel text-[var(--text-primary)]">
              Order summary
            </h2>
            {!hasUnpricedItems ? <FreeDeliveryMeter subtotal={subtotal} /> : null}
            <dl className="text-[15px] border-b border-[var(--border)] pb-4">
              <div className="flex justify-between gap-4 text-[var(--text-muted)]">
                <dt className="shrink-0">Delivery</dt>
                <dd className="text-right">Added at checkout for your PIN code or country</dd>
              </div>
            </dl>

            {/* One total, the biggest number in the summary */}
            <div className="flex justify-between items-baseline gap-4">
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                Subtotal ({totalCount} {totalCount === 1 ? "item" : "items"})
              </span>
              <span className="text-[1.75rem] leading-tight font-semibold text-[var(--text-primary)] tabular-nums">
                {!hasUnpricedItems ? <RollingNumber value={formatInr(subtotal)} /> : "Price on WhatsApp"}
              </span>
            </div>
            {!hasUnpricedItems ? <ApproxPrice amount={subtotal} className="block text-right text-sm text-[var(--text-muted)] tabular-nums -mt-2" /> : null}

            {hasExcludedLines ? (
              <p className="text-sm font-medium text-[var(--semantic-error)]">Sold-out and withdrawn items, and anything above the stock left, are not in this total.</p>
            ) : null}
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {closed
                ? "Prices include GST."
                : `Prices include GST. Pay at checkout: ${payText(Boolean(online?.enabled))}.`}
            </p>

            {closed ? <OpeningSoon /> : (<>
            <ButtonLink ref={checkoutRef} href="/checkout" variant="primary" size="lg" full>
              {checkoutLabel}
            </ButtonLink>

            <Button
              variant="whatsapp"
              size="md"
              full
              icon={<MessageIcon className="w-5 h-5" />}
              onClick={() => {
                const msg = buildCartWhatsAppMessage(
                  items.map((i) => ({
                    name: i.name,
                    variantLabel: i.variantLabel,
                    qty: i.qty,
                    unitPrice: i.price,
                  })),
                );
                dispatchWhatsApp(msg);
              }}
            >
              <span>Order on WhatsApp instead</span>
            </Button>
            </>)}
          </aside>
        </div>
      )}

      {/* Phone checkout bar; the page keeps room for it (max-lg:pb-28) */}
      {hasItems && !closed ? (
        <div
          ref={barRef}
          aria-hidden={!showBar}
          data-sticky-bar={showBar ? "on" : "off"}
          className={`lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-200 ease-out motion-reduce:transition-none ${
            showBar ? "translate-y-0" : "translate-y-full pointer-events-none"
          }`}
        >
          <ButtonLink href="/checkout" tabIndex={showBar ? 0 : -1} variant="primary" size="lg" full>
            {checkoutLabel}
          </ButtonLink>
        </div>
      ) : null}

      {inBrowser && suggestions.length > 0 ? (
        <section aria-labelledby="more-heading" className="mt-16 lg:mt-[72px]">
          <h2 id="more-heading" className="type-editorial-m mb-5">
            More from Telangaanam Kitchen
          </h2>
          <ProductGrid products={suggestions} />
        </section>
      ) : null}
    </div>
  );
}
