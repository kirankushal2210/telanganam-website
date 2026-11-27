"use client";

import { findVariant } from "@/data/skus";
import { addDays } from "@/lib/store/dates";
import { updateStore } from "@/lib/store/store";
import type { Coupon } from "@/lib/store/types";

/* ---------- Prices and visibility ---------- */

export function setPrice(variantId: string, price: number | null) {
  updateStore((s) => {
    const priceOverrides = { ...s.priceOverrides };
    const catalog = findVariant(variantId)?.variant.price ?? null;
    // Back to the catalogue price clears the override
    if (price === null || price === catalog) delete priceOverrides[variantId];
    else priceOverrides[variantId] = Math.max(0, Math.round(price));
    return { ...s, priceOverrides };
  });
}

export function setHidden(productId: string, hidden: boolean) {
  updateStore((s) => ({
    ...s,
    hiddenProducts: hidden
      ? [...new Set([...s.hiddenProducts, productId])]
      : s.hiddenProducts.filter((id) => id !== productId),
  }));
}

/* ---------- Stock (non-food) ---------- */

export function setStock(variantId: string, qty: number) {
  updateStore((s) => ({
    ...s,
    stock: { ...s.stock, [variantId]: Math.max(0, Math.round(qty)) },
  }));
}

export function setLowStockLimit(variantId: string, limit: number) {
  updateStore((s) => ({
    ...s,
    lowStockLimit: { ...s.lowStockLimit, [variantId]: Math.max(0, Math.round(limit)) },
  }));
}

/* ---------- Food batches ---------- */

export interface NewBatch {
  variantId: string;
  madeOn: string;
  bestBefore: string;
  qty: number;
  code?: string;
}

export function addBatch(input: NewBatch) {
  updateStore((s) => {
    const n = s.counters.batch + 1;
    const code =
      input.code?.trim() ||
      `B${input.madeOn.replace(/-/g, "").slice(2)}-${String(n).padStart(2, "0")}`;
    return {
      ...s,
      batches: [
        ...s.batches,
        {
          id: `b${n}-${Date.now().toString(36)}`,
          variantId: input.variantId,
          code,
          madeOn: input.madeOn,
          bestBefore: input.bestBefore,
          qty: Math.max(0, Math.round(input.qty)),
        },
      ],
      counters: { ...s.counters, batch: n },
    };
  });
}

// Best-before from the made-on date and the product's shelf life
export function defaultBestBefore(variantId: string, madeOn: string) {
  const days = findVariant(variantId)?.meta.shelfLifeDays ?? 30;
  return addDays(madeOn, days);
}

export function setBatchQty(batchId: string, qty: number) {
  updateStore((s) => ({
    ...s,
    batches: s.batches.map((b) =>
      b.id === batchId ? { ...b, qty: Math.max(0, Math.round(qty)) } : b,
    ),
  }));
}

export function removeBatch(batchId: string) {
  updateStore((s) => ({ ...s, batches: s.batches.filter((b) => b.id !== batchId) }));
}

/* ---------- Coupons ---------- */

export function saveCoupon(coupon: Omit<Coupon, "used"> & { used?: number }) {
  const code = coupon.code.trim().toUpperCase();
  updateStore((s) => {
    const existing = s.coupons.find((c) => c.code === code);
    const next: Coupon = { ...coupon, code, used: existing?.used ?? coupon.used ?? 0 };
    return {
      ...s,
      coupons: existing
        ? s.coupons.map((c) => (c.code === code ? next : c))
        : [next, ...s.coupons],
    };
  });
}

export function setCouponActive(code: string, active: boolean) {
  updateStore((s) => ({
    ...s,
    coupons: s.coupons.map((c) => (c.code === code ? { ...c, active } : c)),
  }));
}
