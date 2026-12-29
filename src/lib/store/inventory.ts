"use client";

import { findVariant } from "@/data/skus";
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
