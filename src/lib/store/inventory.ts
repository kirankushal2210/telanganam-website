"use client";

import { updateStore } from "@/lib/store/store";
import type { Coupon } from "@/lib/store/types";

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
