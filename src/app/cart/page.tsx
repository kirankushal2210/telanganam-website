"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { PRODUCTS } from "@/data/catalog";
import { formatInr, formatPrice } from "@/lib/format";
import { buildCartWhatsAppMessage } from "@/lib/whatsapp";
import { ProductCard } from "@/components/shop/ProductCard";
import { BagLineNotice, atMax } from "@/components/shop/BagLineNotice";
import {
  BagIcon,
  MessageIcon,
  MinusIcon,
  PlusIcon,
} from "@/components/brand/Icons";

export default function CartPage() {
  const {
    items,
    totalCount,
    subtotal,
    hasUnpricedItems,
    setQty,
    removeItem,
    clearCart,
    dispatchWhatsApp,
  } = useCart();

  const suggestions = PRODUCTS.filter(
    (p) => !items.some((item) => item.productId === p.id),
  ).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)] tabular-nums">
            Your bag ({totalCount})
          </h1>
            <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
              మీ ఆర్డర్ సంచి
            </span>
          </div>
        </div>
        {items.length > 0 ? (
          <button
            type="button"
            onClick={clearCart}
            className="control-transition text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-text)] underline cursor-pointer"
          >
            Clear bag
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl surface-card p-12 text-center">
          <div className="w-12 h-12 mx-auto rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] grid place-items-center text-[var(--text-secondary)] mb-4">
            <BagIcon className="w-4 h-4" />
          </div>
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] mb-2">
            Your bag is empty
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6">
            Add stone-ground masalas, fresh pindi vantalu, or Pochampally ikat
            handlooms to start an order.
          </p>
          <Link
            href="/shop"
            className="control-transition inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            Browse shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <ul className="lg:col-span-8 space-y-6">
            {items.map((item) => (
              <li
                key={item.variantId}
                className="flex flex-col sm:flex-row gap-4 border-b border-[var(--border)] pb-6"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  className="relative w-full sm:w-28 aspect-[16/10] sm:aspect-square rounded-lg overflow-hidden bg-[var(--surface-subtle)] shrink-0"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/shop/${item.slug}`}
                        className="block font-display text-lg font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]"
                      >
                        {item.name}
                      </Link>
                      <span lang="te" className="font-telugu text-xs text-[var(--text-muted)]">
                        {item.te}
                      </span>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        {item.variantLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="control-transition text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-text)] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] h-9">
                      <button
                        type="button"
                        onClick={() => setQty(item.variantId, item.qty - 1)}
                        className="control-transition w-9 h-full grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] rounded-l-lg cursor-pointer"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <MinusIcon className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(item.variantId, item.qty + 1)}
                        disabled={atMax(item)}
                        className="control-transition w-9 h-full grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] rounded-r-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <PlusIcon className="w-4 h-4" />
                      </button>
                    </div>

                    <span className="font-display text-lg font-medium text-[var(--text-primary)] tabular-nums">
                      {typeof item.price === "number" &&
                      SITE_CONFIG.showStarterPrices
                        ? formatInr(item.price * item.qty)
                        : formatPrice(item.price)}
                    </span>
                  </div>
                  <BagLineNotice item={item} />
                </div>
              </li>
            ))}
          </ul>

          <aside className="lg:col-span-4 rounded-xl surface-card p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
              Order summary
            </h2>
            <div className="space-y-2 text-sm border-b border-[var(--border)] pb-4">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span className="tabular-nums">Items ({totalCount})</span>
                <span className="font-medium text-[var(--text-primary)] tabular-nums">
                  {!hasUnpricedItems ? formatInr(subtotal) : "Confirm on WhatsApp"}
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="font-medium text-[var(--text-primary)]">
                Estimated total
              </span>
              <span className="font-display text-2xl font-medium text-[var(--text-primary)] tabular-nums">
                {!hasUnpricedItems ? formatInr(subtotal) : "On WhatsApp"}
              </span>
            </div>

            <Link
              href="/checkout"
              className="control-transition block w-full text-center rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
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
              className="control-transition w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--semantic-positive)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--semantic-positive-hover)] cursor-pointer"
            >
              <MessageIcon className="w-4 h-4" />
              <span>Order on WhatsApp</span>
            </button>
          </aside>
        </div>
      )}

      {suggestions.length > 0 ? (
        <section className="mt-24 lg:mt-40">
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] mb-6">
            Often paired together
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {suggestions.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
