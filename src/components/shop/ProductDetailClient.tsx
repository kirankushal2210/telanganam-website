"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/data/catalog";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import {
  MessageIcon,
  MinusIcon,
  PlusIcon,
} from "@/components/brand/Icons";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, openDrawer, dispatchWhatsApp } = useCart();

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const variant = product.variants[selectedIdx] ?? product.variants[0];

  const handleAddToBag = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        te: product.te,
        image: product.image,
        variantId: variant.id,
        variantLabel: variant.label,
        unitLabel: variant.unitLabel,
        price: variant.price,
      },
      qty,
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
    openDrawer();
  };

  const handleBuyNow = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        te: product.te,
        image: product.image,
        variantId: variant.id,
        variantLabel: variant.label,
        unitLabel: variant.unitLabel,
        price: variant.price,
      },
      qty,
    );
    router.push("/checkout");
  };

  const handleBulkEnquiry = () => {
    dispatchWhatsApp(
      `Namaste Telanganam. I would like a bulk or festival box quote for:\n- ${product.name} (${variant.label})\n\nPlease share bulk pricing and dispatch timeline.`,
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-3xl font-medium text-[var(--text-primary)] tabular-nums">
          {formatPrice(variant.price)}
        </span>
        <span className="text-sm text-[var(--text-muted)]">
          per {variant.unitLabel}
        </span>
      </div>

      {/* Pack / Cut options */}
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
          Pack or cut size
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {product.variants.map((v, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`control-transition rounded-lg p-3 text-left border cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                    : "bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--accent)]"
                }`}
              >
                <span className="block text-sm font-medium">
                  {v.weightOrMeasure}
                </span>
                <span
                  className={`block text-xs mt-1 tabular-nums ${
                    active ? "text-white/85" : "text-[var(--text-secondary)]"
                  }`}
                >
                  {formatPrice(v.price)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity & Primary CTAs */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] h-12">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="control-transition w-11 h-full grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] rounded-l-lg cursor-pointer"
            aria-label="Decrease quantity"
          >
            <MinusIcon className="w-4 h-4" />
          </button>
          <span className="w-10 text-center font-medium text-sm text-[var(--text-primary)] tabular-nums">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(25, q + 1))}
            className="control-transition w-11 h-full grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] rounded-r-lg cursor-pointer"
            aria-label="Increase quantity"
          >
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAddToBag}
          className="control-transition flex-1 min-w-[170px] h-12 rounded-lg bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          {addedFeedback ? "Added to bag" : "Add to bag"}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="control-transition h-12 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-6 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
        >
          Buy now
        </button>
      </div>

      {product.bulkAvailable ? (
        <button
          type="button"
          onClick={handleBulkEnquiry}
          className="control-transition inline-flex items-center gap-2 text-sm font-medium text-[var(--semantic-positive)] hover:underline cursor-pointer"
        >
          <MessageIcon className="w-4 h-4" />
          <span>Ordering 10+ packs for an event? Request bulk pricing</span>
        </button>
      ) : null}
    </div>
  );
}
