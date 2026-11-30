import { SITE_CONFIG } from "@/data/config";
import { findVariant } from "@/data/skus";
import { istDate } from "@/lib/store/dates";
import { computeTax } from "@/lib/store/tax";
import { isHyderabadPin, isPin } from "@/lib/validate";
import type { Coupon, DeliveryZone, OrderTax } from "@/lib/store/types";

/* Pricing that both the browser and the server can run. The server version
   (POST /api/quote) is the one that counts: it re-prices an order from the
   catalogue in code, so a total changed in the browser is caught before the
   order is saved, and it is what online payment will charge.

   Until the database is connected, two things live only in a staff member's
   own browser and so cannot be seen here: staff price changes and coupons
   added in Admin. Checkout marks such orders as "staff prices" instead of
   refusing them. Once-per-customer and usage limits also need the database;
   the browser still checks them. */

// Delivery charge for what is left after the coupon
export function deliveryFee(subtotalAfterDiscount: number, zone: DeliveryZone) {
  const free =
    zone === "hyderabad"
      ? SITE_CONFIG.freeDeliveryThresholdHyderabad
      : SITE_CONFIG.freeDeliveryThresholdIndia;
  if (subtotalAfterDiscount <= 0 || subtotalAfterDiscount >= free) return 0;
  return zone === "hyderabad"
    ? SITE_CONFIG.standardDeliveryHyderabad
    : SITE_CONFIG.standardDeliveryIndia;
}

export const zoneForPin = (pin: string): DeliveryZone => (isHyderabadPin(pin) ? "hyderabad" : "india");

// Rupees off for a coupon on a subtotal (never more than the subtotal)
export function couponDiscount(coupon: Pick<Coupon, "kind" | "value">, subtotal: number) {
  const raw = coupon.kind === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  return Math.min(raw, subtotal);
}

// Codes every shop starts with, as the server knows them. Matches the seed in
// src/lib/store/store.ts; per-device expiry and usage counts need the database.
export const SERVER_COUPONS: Pick<Coupon, "code" | "kind" | "value" | "minOrder" | "expiresOn" | "active">[] = [
  { code: "WELCOME10", kind: "percent", value: 10, minOrder: 499, expiresOn: null, active: true },
  { code: "PANDUGA100", kind: "flat", value: 100, minOrder: 999, expiresOn: null, active: true },
];

export const isServerCoupon = (code: string) =>
  SERVER_COUPONS.some((c) => c.code === code.trim().toUpperCase());

export interface QuoteInput {
  lines: { variantId: string; qty: number }[];
  pincode: string;
  // Delivery state, for the GST split (CGST + SGST inside Telangana, else IGST)
  state?: string;
  couponCode?: string;
}

export interface QuoteLine {
  variantId: string;
  qty: number;
  unitPrice: number;
  gstRate: number;
  amount: number;
}

export type QuoteResult =
  | {
      ok: true;
      lines: QuoteLine[];
      subtotal: number;
      couponCode: string | null;
      discount: number;
      zone: DeliveryZone;
      shipping: number;
      total: number;
      tax: OrderTax;
    }
  | { ok: false; error: string };

const MAX_LINES = 60;

// Prices a bag from the catalogue only (never from prices sent by a browser)
export function quoteOrder(input: QuoteInput, today: string = istDate()): QuoteResult {
  if (!Array.isArray(input.lines) || input.lines.length === 0) {
    return { ok: false, error: "The bag is empty." };
  }
  if (input.lines.length > MAX_LINES) return { ok: false, error: "Too many lines in one order." };
  if (!isPin(String(input.pincode ?? ""))) return { ok: false, error: "Enter a 6-digit PIN code." };

  const lines: QuoteLine[] = [];
  const seen = new Set<string>();
  for (const line of input.lines) {
    const ref = findVariant(String(line?.variantId ?? ""));
    if (!ref) return { ok: false, error: "An item in the bag is no longer sold." };
    if (seen.has(ref.variant.id)) return { ok: false, error: "The same size appears twice in the bag." };
    seen.add(ref.variant.id);
    const qty = Number(line.qty);
    if (!Number.isInteger(qty) || qty < 1) return { ok: false, error: "A quantity in the bag is not valid." };
    if (qty > SITE_CONFIG.maxQtyPerLine) {
      return { ok: false, error: `At most ${SITE_CONFIG.maxQtyPerLine} of one size per order.` };
    }
    const price = ref.variant.price;
    if (typeof price !== "number") {
      return { ok: false, error: `${ref.product.name} is priced on WhatsApp only.` };
    }
    lines.push({ variantId: ref.variant.id, qty, unitPrice: price, gstRate: ref.meta.gstRate, amount: price * qty });
  }
  const subtotal = lines.reduce((n, l) => n + l.amount, 0);

  let discount = 0;
  let couponCode: string | null = null;
  const code = String(input.couponCode ?? "").trim().toUpperCase();
  if (code) {
    const coupon = SERVER_COUPONS.find((c) => c.code === code);
    if (!coupon || !coupon.active) return { ok: false, error: "That code isn't valid." };
    if (coupon.expiresOn && today > coupon.expiresOn) return { ok: false, error: "That code has expired." };
    if (subtotal < coupon.minOrder) {
      return { ok: false, error: `This code needs an order of at least ₹${coupon.minOrder.toLocaleString("en-IN")}.` };
    }
    discount = couponDiscount(coupon, subtotal);
    couponCode = coupon.code;
  }

  const zone = zoneForPin(input.pincode);
  const shipping = deliveryFee(subtotal - discount, zone);
  const tax = computeTax(
    lines.map((l) => ({ amount: l.amount, gstRate: l.gstRate })),
    discount,
    shipping,
    input.state || undefined,
  ).order;
  return { ok: true, lines, subtotal, couponCode, discount, zone, shipping, total: subtotal - discount + shipping, tax };
}

// Browser side: ask the server for its price. null = the server could not be
// reached (checkout then carries on and marks the order "offline").
export async function fetchServerQuote(input: QuoteInput, signal?: AbortSignal): Promise<QuoteResult | null> {
  try {
    const res = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: signal ?? AbortSignal.timeout(8000),
    });
    if (res.status >= 500) return null;
    const body = (await res.json()) as QuoteResult;
    return body && typeof body.ok === "boolean" ? body : null;
  } catch {
    return null;
  }
}
