"use client";

import React from "react";
import { useCart, type BagLine } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { formatInr } from "@/lib/format";

// The note under a bag line when something changed since it was added
export function BagLineNotice({ item }: { item: BagLine }) {
  const { setQty, removeItem } = useCart();
  const fix =
    "control-transition ml-2 underline underline-offset-2 font-semibold cursor-pointer";

  if (item.problem === "unavailable" || item.problem === "sold-out") {
    return (
      <p role="status" className="mt-2 text-xs font-medium text-[var(--accent-text)]">
        {item.problem === "sold-out" ? "Sold out." : "No longer available."}
        <button type="button" onClick={() => removeItem(item.variantId)} className={fix}>
          Remove
        </button>
      </p>
    );
  }
  if (item.problem === "too-many" && item.maxQty !== null) {
    const capped = item.maxQty >= SITE_CONFIG.maxQtyPerLine;
    return (
      <p role="status" className="mt-2 text-xs font-medium text-[var(--accent-text)]">
        {capped
          ? `At most ${item.maxQty} per order; message us for a bulk quote.`
          : `Only ${item.maxQty} left.`}
        <button type="button" onClick={() => setQty(item.variantId, item.maxQty!)} className={fix}>
          Change to {item.maxQty}
        </button>
      </p>
    );
  }
  if (item.addedPrice !== null && typeof item.price === "number") {
    return (
      <p role="status" className="mt-2 text-xs text-[var(--text-muted)] tabular-nums">
        Price changed from {formatInr(item.addedPrice)} to {formatInr(item.price)} since you added it.
      </p>
    );
  }
  return null;
}

// True when + should stop: at stock or the per-order limit
export const atMax = (item: BagLine) => item.maxQty !== null && item.qty >= item.maxQty;
