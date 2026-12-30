"use client";

import { SITE_CONFIG } from "@/data/config";
import { isExportable } from "@/data/catalog";
import { findVariant } from "@/data/skus";
import { countryName } from "@/lib/international";
import { istDate } from "@/lib/store/dates";
import { computeTax } from "@/lib/store/tax";
import { withNews, type OrderNews } from "@/lib/receipt";
import { couponDiscount, deliveryFee } from "@/lib/pricing";
import {
  availableQty,
  effectivePrice,
  isHidden,
  readStore,
  updateStore,
} from "@/lib/store/store";
import type {
  Coupon,
  Order,
  OrderItem,
  PriceCheck,
  OrderStatus,
  ReturnStatus,
  StoreState,
} from "@/lib/store/types";

/* ---------- Delivery fee and coupons ---------- */

// The delivery and coupon maths live in src/lib/pricing.ts, shared with the
// server price check so the two can never disagree
export { deliveryFee };

export type CouponCheck =
  | { ok: true; coupon: Coupon; discount: number }
  | { ok: false; reason: string };

// The mobile number is checked for first-order codes once the customer has
// typed it; without it those codes are allowed until the order is placed
export function checkCoupon(
  state: StoreState,
  rawCode: string,
  subtotal: number,
  phone?: string | null,
): CouponCheck {
  const code = rawCode.trim().toUpperCase();
  const coupon = state.coupons.find((c) => c.code === code);
  if (!coupon || !coupon.active) {
    return { ok: false, reason: "That code isn't valid." };
  }
  if (coupon.expiresOn && istDate() > coupon.expiresOn) {
    return { ok: false, reason: "That code has expired." };
  }
  if (coupon.usageLimit !== null && coupon.used >= coupon.usageLimit) {
    return { ok: false, reason: "That code has been fully used." };
  }
  if (coupon.oncePerCustomer && phone) {
    const usedBefore = state.orders.some(
      (o) =>
        o.couponCode === coupon.code &&
        o.status !== "cancelled" &&
        digits(o.customer.phone) === digits(phone),
    );
    if (usedBefore) {
      return { ok: false, reason: "This code is for a first order and has already been used with this mobile number." };
    }
  }
  if (subtotal < coupon.minOrder) {
    return {
      ok: false,
      reason: `Add ₹${(coupon.minOrder - subtotal).toLocaleString("en-IN")} more to use this code (minimum ₹${coupon.minOrder.toLocaleString("en-IN")}).`,
    };
  }
  return { ok: true, coupon, discount: couponDiscount(coupon, subtotal) };
}

/* ---------- Pricing a bag against the catalogue ---------- */

export interface BagLine {
  variantId: string;
  qty: number;
}

export interface PricedLine {
  variantId: string;
  qty: number;
  unitPrice: number;
  problem: string | null;
}

// Re-prices every line from the catalogue and staff price list (never from
// the price saved in the bag) and checks stock and visibility
export function priceBag(state: StoreState, lines: BagLine[]) {
  const priced: PricedLine[] = lines.map((line) => {
    const ref = findVariant(line.variantId);
    if (!ref) {
      return { ...line, unitPrice: 0, problem: "This item is no longer sold." };
    }
    const price = effectivePrice(state, line.variantId, ref.variant.price);
    let problem: string | null = null;
    if (isHidden(state, ref.product.id)) {
      problem = "This item is not available right now.";
    } else if (typeof price !== "number") {
      problem = "Price to be confirmed; please order this on WhatsApp.";
    } else {
      // Not known yet: the server checks when the order is placed
      const available = availableQty(state, line.variantId) ?? Number.POSITIVE_INFINITY;
      if (available <= 0) problem = "Sold out.";
      else if (line.qty > available) problem = `Only ${available} left.`;
      else if (line.qty > SITE_CONFIG.maxQtyPerLine) {
        problem = `At most ${SITE_CONFIG.maxQtyPerLine} per order; message us for a bulk quote.`;
      }
    }
    return { ...line, unitPrice: price ?? 0, problem };
  });
  const subtotal = priced.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  return { lines: priced, subtotal, hasProblems: priced.some((l) => l.problem) };
}

/* ---------- Placing an order ---------- */

export interface CheckoutInput {
  lines: BagLine[];
  customer: Order["customer"];
  giftNote: string;
  couponCode: string;
  // One-time key made when the checkout page opens
  checkoutKey: string;
  // What the server price check said (see src/lib/pricing.ts)
  priceCheck?: PriceCheck;
  // The number an unsent try of the same order had (see discardUnsentOrder)
  number?: string;
}

export type PlaceOrderResult =
  | { ok: true; order: Order }
  | { ok: false; error: string };

export function nextOrderNumber(state: Pick<StoreState, "counters">) {
  const n = state.counters.order + 1;
  const day = istDate().slice(2).replace(/-/g, "");
  // Every new customer's count starts at 001, so the random part alone keeps
  // two customers' numbers apart, and the shop keeps one order per number.
  // Three characters repeated about ten times in 1,000 orders a day; six
  // (over a billion) don't.
  const letters = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => letters[b & 31]).join("");
  return { n, number: `TLG-${day}-${String(n).padStart(3, "0")}${rand}` };
}

export function placeOrder(input: CheckoutInput): PlaceOrderResult {
  const state = readStore();
  // Same checkout sent twice (double tap, refresh): hand back the first order
  const already = input.checkoutKey
    ? state.orders.find((o) => o.checkoutKey === input.checkoutKey)
    : undefined;
  if (already) return { ok: true, order: already };
  const bag = priceBag(state, input.lines);
  if (bag.lines.length === 0) return { ok: false, error: "Your bag is empty." };
  if (bag.hasProblems) {
    return {
      ok: false,
      error: "Some items changed since you added them. Please check your bag.",
    };
  }
  // Outside India, fresh sweets and the boxes that hold them stay behind
  const abroad = input.customer.zone === "international";
  if (abroad) {
    const stays = bag.lines.map((l) => findVariant(l.variantId)!.product).find((p) => !isExportable(p));
    if (stays) {
      return {
        ok: false,
        error: `${stays.name} can't be sent to ${countryName(input.customer.country)}: it is delivered within India only. Please remove it from your bag.`,
      };
    }
  }

  let discount = 0;
  let couponCode: string | null = null;
  if (input.couponCode.trim()) {
    const check = checkCoupon(state, input.couponCode, bag.subtotal, input.customer.phone);
    if (!check.ok) return { ok: false, error: check.reason };
    discount = check.discount;
    couponCode = check.coupon.code;
  }
  const shipping = deliveryFee(bag.subtotal - discount, input.customer.zone);

  // The server takes the packs out of stock (POST /api/receipt)
  const items: OrderItem[] = bag.lines.map((line) => {
    const { product, variant, meta } = findVariant(line.variantId)!;
    return {
      productId: product.id,
      slug: product.slug,
      variantId: variant.id,
      name: product.name,
      te: product.te,
      image: product.image,
      variantLabel: variant.label,
      sku: meta.sku,
      hsn: meta.hsn,
      gstRate: meta.gstRate,
      qty: line.qty,
      unitPrice: line.unitPrice,
      batches: [],
    };
  });

  const tax = computeTax(
    items.map((i) => ({ amount: i.unitPrice * i.qty, gstRate: i.gstRate })),
    discount,
    shipping,
    input.customer.state,
    abroad,
  );
  items.forEach((item, i) => {
    item.tax = tax.lines[i];
  });

  const next = nextOrderNumber(state);
  const n = next.n;
  const number = input.number ?? next.number;
  const now = new Date().toISOString();
  const order: Order = {
    number,
    createdAt: now,
    customer: input.customer,
    giftNote: input.giftNote.trim(),
    items,
    subtotal: bag.subtotal,
    couponCode,
    discount,
    shipping,
    total: bag.subtotal - discount + shipping,
    status: "placed",
    payment: "pending",
    courier: "",
    awb: "",
    tax: tax.order,
    checkoutKey: input.checkoutKey || undefined,
    priceCheck: input.priceCheck,
    returnRequest: null,
    staffNotes: [],
    history: [{ at: now, text: "Order placed, awaiting payment", by: "customer" }],
  };

  updateStore((s) => ({
    ...s,
    orders: [order, ...s.orders],
    coupons: couponCode
      ? s.coupons.map((c) => (c.code === couponCode ? { ...c, used: c.used + 1 } : c))
      : s.coupons,
    counters: { ...s.counters, order: n },
  }));
  return { ok: true, order };
}

// The server never confirmed this order, so it is not an order: take it off
// this device and put its coupon back
export function discardUnsentOrder(number: string) {
  if (!cancelOrder(number, "system")) return;
  updateStore((s) => ({ ...s, orders: s.orders.filter((o) => o.number !== number) }));
}

// Keeps the server's sealed tracking link with the order
export function setOrderReceipt(number: string, token: string) {
  updateStore((s) => ({
    ...s,
    orders: s.orders.map((o) => (o.number === number ? { ...o, receipt: token } : o)),
  }));
}

// Adds a customer's order from their tracking link to this device (staff)
export function importOrder(order: Order, from = "the customer's tracking link"): { ok: true; added: boolean } {
  const state = readStore();
  if (state.orders.some((o) => o.number === order.number)) return { ok: true, added: false };
  const now = new Date().toISOString();
  updateStore((s) => ({
    ...s,
    orders: [
      {
        ...order,
        history: [...order.history, { at: now, text: `Added to Admin from ${from}`, by: "staff" }],
      },
      ...s.orders,
    ],
  }));
  return { ok: true, added: true };
}

// Adds the customer's own order to this device from its tracking link, as it
// was placed, so a cancellation made from the link is remembered here
export function keepLinkedOrder(order: Order) {
  if (readStore().orders.some((o) => o.number === order.number)) return;
  updateStore((s) => ({ ...s, orders: [order, ...s.orders] }));
}

// Brings this device's copy of an order in line with the shop's server
export function applyOrderNews(number: string, news: OrderNews) {
  const mine = findOrder(readStore(), number);
  if (!mine || !news.changed) return;
  // Puts back the coupon this device had used
  if (news.status === "cancelled") cancelOrder(mine.number, "system", "", Boolean(mine.checkoutKey));
  changeOrder(mine.number, (o) => withNews(o, news));
}

/* ---------- Finding and changing orders ---------- */

export function findOrder(state: StoreState, number: string): Order | undefined {
  const wanted = number.trim().toUpperCase();
  return state.orders.find((o) => o.number.toUpperCase() === wanted);
}

const digits = (s: string) => s.replace(/\D/g, "").slice(-10);

// Order tracking asks for the phone too, so a number alone reveals nothing
export function findOrderForCustomer(
  state: StoreState,
  number: string,
  phone: string,
): Order | undefined {
  const order = findOrder(state, number);
  if (!order || digits(order.customer.phone) !== digits(phone)) return undefined;
  return order;
}

function changeOrder(number: string, change: (o: Order) => Order) {
  updateStore((s) => ({
    ...s,
    orders: s.orders.map((o) => (o.number === number ? change(o) : o)),
  }));
}

function logged(o: Order, text: string, by: "customer" | "staff" | "system"): Order {
  return { ...o, history: [...o.history, { at: new Date().toISOString(), text, by }] };
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const canCancel = (o: Order) => o.status === "placed" || o.status === "packed";

// Marks this device's copy; the server puts the stock back.
// placedHere: false for an order from a tracking link, whose coupon was not
// used on this device
export function cancelOrder(
  number: string,
  by: "customer" | "staff" | "system",
  reason = "",
  placedHere = true,
) {
  const state = readStore();
  const order = findOrder(state, number);
  if (!order || !canCancel(order)) return false;
  updateStore((s) => ({
    ...s,
    // The coupon can be used again
    coupons: placedHere && order.couponCode
      ? s.coupons.map((c) =>
          c.code === order.couponCode ? { ...c, used: Math.max(0, c.used - 1) } : c,
        )
      : s.coupons,
    orders: s.orders.map((o) =>
      o.number === number
        ? logged(
            {
              ...o,
              status: "cancelled",
              payment: o.payment === "paid" ? "refund-due" : o.payment,
            },
            `Cancelled by ${by === "customer" ? "the customer" : by === "staff" ? "staff" : "the system"}${reason ? `: ${reason}` : ""}`,
            by,
          )
        : o,
    ),
  }));
  return true;
}

export function markPacked(number: string) {
  changeOrder(number, (o) =>
    o.status === "placed" && o.payment === "paid"
      ? logged({ ...o, status: "packed" }, "Packed", "staff")
      : o,
  );
}

export function markShipped(number: string, courier: string, awb: string) {
  changeOrder(number, (o) =>
    (o.status === "packed" || o.status === "placed") && o.payment === "paid"
      ? logged(
          { ...o, status: "shipped", courier: courier.trim(), awb: awb.trim() },
          `Shipped with ${courier.trim() || "courier"}${awb.trim() ? `, AWB ${awb.trim()}` : ""}`,
          "staff",
        )
      : o,
  );
}

export function markDelivered(number: string) {
  changeOrder(number, (o) =>
    o.status === "shipped" ? logged({ ...o, status: "delivered" }, "Delivered", "staff") : o,
  );
}

export function markPaid(number: string, how: string) {
  changeOrder(number, (o) =>
    o.payment === "pending"
      ? logged({ ...o, payment: "paid" }, `Payment received${how ? ` (${how})` : ""}`, "staff")
      : o,
  );
}

export function markRefunded(number: string) {
  changeOrder(number, (o) =>
    o.payment === "refund-due"
      ? logged({ ...o, payment: "refunded" }, "Refund sent", "staff")
      : o,
  );
}

export function addOrderNote(number: string, text: string) {
  if (!text.trim()) return;
  changeOrder(number, (o) => ({
    ...o,
    staffNotes: [...o.staffNotes, { at: new Date().toISOString(), text: text.trim() }],
  }));
}

// Handlooms only, within the return window after delivery; food is not
// returnable
export function canRequestReturn(o: Order): boolean {
  if (o.status !== "delivered" || o.returnRequest) return false;
  const hasHandloom = o.items.some(
    (i) => findVariant(i.variantId)?.product.category === "handlooms",
  );
  const delivered = [...o.history].reverse().find((h) => h.text === "Delivered");
  if (!hasHandloom || !delivered) return false;
  const lastDay = istDate(
    new Date(Date.parse(delivered.at) + SITE_CONFIG.returnWindowDays * 86_400_000),
  );
  return istDate() <= lastDay;
}

export function requestReturn(number: string, reason: string) {
  changeOrder(number, (o) =>
    canRequestReturn(o)
      ? logged(
          {
            ...o,
            returnRequest: { at: new Date().toISOString(), reason: reason.trim(), status: "requested" },
          },
          `Return requested${reason.trim() ? `: ${reason.trim()}` : ""}`,
          "customer",
        )
      : o,
  );
}

export const returnStatus = (o: Order): ReturnStatus | null =>
  o.returnRequest ? (o.returnRequest.status ?? "requested") : null;

export const RETURN_LABEL: Record<ReturnStatus, string> = {
  requested: "Return requested",
  approved: "Return approved, pickup to be arranged",
  rejected: "Return not accepted",
  received: "Return received",
};

// Staff: approve (arrange pickup) or reject with a reason the customer sees
export function decideReturn(number: string, approve: boolean, note = "") {
  changeOrder(number, (o) =>
    o.returnRequest && returnStatus(o) === "requested"
      ? logged(
          { ...o, returnRequest: { ...o.returnRequest, status: approve ? "approved" : "rejected", note: note.trim() } },
          approve ? "Return approved" : `Return not accepted${note.trim() ? `: ${note.trim()}` : ""}`,
          "staff",
        )
      : o,
  );
}

// Staff checked the piece: a paid order becomes "Refund due"; handlooms go
// back on sale only when staff add them to the count in Admin > Products
export function receiveReturn(number: string, restock: boolean) {
  const state = readStore();
  const order = findOrder(state, number);
  if (!order || !order.returnRequest || returnStatus(order) !== "approved") return;
  updateStore((s) => ({
    ...s,
    orders: s.orders.map((o) =>
      o.number === number && o.returnRequest
        ? logged(
            {
              ...o,
              returnRequest: { ...o.returnRequest, status: "received", restocked: restock },
              payment: o.payment === "paid" ? "refund-due" : o.payment,
            },
            `Return received${restock ? ", back in stock" : ", not restocked"}`,
            "staff",
          )
        : o,
    ),
  }));
}

/* ---------- Unpaid orders ---------- */

// When an unpaid order is cancelled automatically
export function paymentDeadline(o: Order) {
  return new Date(Date.parse(o.createdAt) + SITE_CONFIG.paymentWindowHours * 3_600_000);
}

// Cancels this device's orders still unpaid after the payment window. Runs
// when the site opens. The shop's copy, and its stock, wait for staff.
export function expireUnpaidOrders(now = Date.now()) {
  const state = readStore();
  if (!state.ready) return 0;
  const due = state.orders.filter(
    (o) => o.status === "placed" && o.payment === "pending" && paymentDeadline(o).getTime() <= now,
  );
  for (const o of due) {
    cancelOrder(o.number, "system", `not paid within ${SITE_CONFIG.paymentWindowHours} hours`);
  }
  return due.length;
}
