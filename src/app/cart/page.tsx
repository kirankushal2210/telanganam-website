"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { PRODUCTS } from "@/data/catalog";
import { formatInr, formatPrice } from "@/lib/format";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { buildCartWhatsAppMessage } from "@/lib/whatsapp";
import { ProductGrid } from "@/components/shop/ProductRail";
import { BagLineNotice, atMax } from "@/components/shop/BagLineNotice";
import { useHiddenProducts } from "@/lib/store/hooks";
import { BagIcon, MessageIcon, MinusIcon, PlusIcon } from "@/components/brand/Icons";
import { useOnlinePayment } from "@/lib/payments/client";

const noop = () => () => {};

export default function CartPage() {
  const { items, totalCount, subtotal, hasUnpricedItems, hasExcludedLines, setQty, removeItem, clearCart, dispatchWhatsApp } =
    useCart();
  const online = useOnlinePayment();
  const hidden = useHiddenProducts();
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

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12 pt-6 sm:pt-8 pb-10 lg:pb-[72px]">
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
      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl sm:text-5xl text-[var(--text-primary)] tabular-nums">
          Your bag{inBrowser ? ` (${totalCount})` : ""}
        </h1>
        {inBrowser && items.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Remove everything from your bag?")) clearCart();
            }}
            className="min-h-11 text-sm font-medium text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--semantic-error)] cursor-pointer"
          >
            Clear bag
          </button>
        ) : null}
      </div>

      {!inBrowser ? (
        <p role="status" className="min-h-[70vh] py-16 text-center text-sm text-[var(--text-muted)]">
          Loading your bag…
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-[var(--radius-editorial)] border border-[var(--border)] bg-[var(--surface)] p-10 sm:p-12 text-center">
          <div className="w-12 h-12 mx-auto rounded-[var(--radius-card)] bg-[var(--surface-subtle)] grid place-items-center text-[var(--text-muted)] mb-4">
            <BagIcon className="w-5 h-5" />
          </div>
          <h2 className="font-sans text-xl font-semibold text-[var(--text-primary)] mb-2">Your bag is empty</h2>
          <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto mb-6">
            Add masalas, pindi vantalu or handlooms to start an order.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/food"
              className="inline-flex items-center justify-center h-11 rounded-[var(--radius-button)] bg-[var(--accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Shop Telanganam Kitchen
            </Link>
            <Link
              href="/handlooms"
              className="inline-flex items-center justify-center h-11 rounded-[var(--radius-button)] border border-[var(--forest)] px-6 text-sm font-semibold text-[var(--forest)] hover:bg-[var(--forest)] hover:text-[var(--on-forest)]"
            >
              Explore Handlooms
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <ul className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <li
                key={item.variantId}
                className="flex gap-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4"
              >
                {/* A withdrawn item has no product page any more, so no link */}
                {item.problem === "unavailable" ? (
                  <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-[var(--radius-button)] overflow-hidden bg-[var(--surface-subtle)] shrink-0 opacity-70">
                    <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />
                  </div>
                ) : (
                  <Link
                    href={`/shop/${item.slug}`}
                    className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-[var(--radius-button)] overflow-hidden bg-[var(--surface-subtle)] shrink-0"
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
                          className="block text-base font-semibold text-[var(--text-primary)] hover:underline underline-offset-2"
                        >
                          {item.name}
                        </Link>
                      )}
                      <p lang="te" className="font-telugu text-sm text-[var(--text-muted)]">
                        {item.te}
                      </p>
                      <p className="text-sm text-[var(--text-muted)] mt-0.5">{item.variantLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      aria-label={`Remove ${item.name} (${item.variantLabel})`}
                      className="-my-2 min-h-11 px-1 text-sm text-[var(--text-muted)] underline underline-offset-2 hover:text-[var(--semantic-error)] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-4">
                    <div className="inline-flex items-center h-11 rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)]">
                      <button
                        type="button"
                        onClick={() => setQty(item.variantId, item.qty - 1)}
                        className="w-11 h-full grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <MinusIcon className="w-4 h-4" />
                      </button>
                      <span aria-live="polite" className="w-8 text-center text-sm font-semibold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(item.variantId, item.qty + 1)}
                        disabled={atMax(item)}
                        className="w-11 h-full grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <PlusIcon className="w-4 h-4" />
                      </button>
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

          <aside
            aria-labelledby="summary-heading"
            className="lg:col-span-4 lg:sticky lg:top-28 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4"
          >
            <h2 id="summary-heading" className="font-sans text-lg font-semibold text-[var(--text-primary)]">
              Order summary
            </h2>
            <dl className="space-y-2 text-sm border-b border-[var(--border)] pb-4">
              <div className="flex justify-between text-[var(--text-muted)]">
                <dt className="tabular-nums">Items ({totalCount})</dt>
                <dd className="font-medium text-[var(--text-primary)] tabular-nums">
                  {!hasUnpricedItems ? formatInr(subtotal) : "Confirm on WhatsApp"}
                </dd>
              </div>
              <div className="flex justify-between text-[var(--text-muted)]">
                <dt>Delivery</dt>
                <dd>Shown at checkout for your PIN code or country</dd>
              </div>
            </dl>

            <div className="flex justify-between items-baseline">
              <span className="font-semibold text-[var(--text-primary)]">Subtotal</span>
              <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                {!hasUnpricedItems ? formatInr(subtotal) : "On WhatsApp"}
              </span>
            </div>
            {!hasUnpricedItems ? <ApproxPrice amount={subtotal} className="block text-right text-sm text-[var(--text-muted)] tabular-nums -mt-2" /> : null}

            {hasExcludedLines ? (
              <p className="text-xs font-medium text-[var(--accent-text)]">Sold-out or no-longer-sold items, and any amount above what is in stock, are not in this total.</p>
            ) : null}
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {online?.enabled
                ? "Prices include GST. Pay by UPI, card or net banking at checkout."
                : "Prices include GST. There is no online payment yet: after you place the order, our team confirms it and sends a UPI payment link."}
            </p>

            <Link
              href="/checkout"
              className="flex items-center justify-center w-full h-12 rounded-[var(--radius-button)] bg-[var(--accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Proceed to checkout
            </Link>

            <button
              type="button"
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
              className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[var(--forest)] px-6 text-sm font-semibold text-[var(--forest)] hover:bg-[var(--forest)] hover:text-[var(--on-forest)] cursor-pointer"
            >
              <MessageIcon className="w-4 h-4" />
              <span>Order on WhatsApp instead</span>
            </button>
          </aside>
        </div>
      )}

      {inBrowser && suggestions.length > 0 ? (
        <section aria-labelledby="more-heading" className="mt-16 lg:mt-[72px]">
          <h2 id="more-heading" className="font-display text-3xl text-[var(--text-primary)] mb-5">
            More from Telanganam Kitchen
          </h2>
          <ProductGrid products={suggestions} />
        </section>
      ) : null}
    </div>
  );
}
