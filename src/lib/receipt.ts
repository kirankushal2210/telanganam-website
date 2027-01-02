import { findVariant } from "@/data/skus";
import type { OrderRequestType } from "@/lib/order-request";
import { SITE_URL } from "@/lib/site";
import { computeTax } from "@/lib/store/tax";
import type { DeliveryZone, Order, OrderEvent, OrderItem, OrderStatus, PayBy, PaymentStatus } from "@/lib/store/types";

/* Order tracking links. When an order is placed, the server seals a copy of
   it (POST /api/receipt): the copy is encrypted with a key only the server
   holds, so the link can't be read or changed by anyone else. Opening the
   link (POST /api/receipt/open) shows the order on any phone or computer,
   and lets staff add a customer's order to Admin > Orders. The link itself
   holds the order as placed; opening it also brings what has happened since
   (OrderNews), from the shop's inbox. */

export interface ReceiptPayload {
  v: 1;
  number: string;
  createdAt: string;
  issuedAt: string;
  customer: {
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    zone: DeliveryZone;
    // ISO country code on orders outside India
    country?: string;
  };
  giftNote: string;
  items: { variantId: string; qty: number; unitPrice: number }[];
  couponCode: string | null;
  discount: number;
  shipping: number;
  total: number;
  payBy?: PayBy;
  // verified: the server re-priced it from the catalogue and it matched;
  // not-checked: staff prices or an Admin-made coupon, which the server
  // can't see until the database is connected
  check: "verified" | "not-checked";
  serverTotal: number | null;
}

// What the browser sends to have an order sealed
export type ReceiptRequest = Omit<ReceiptPayload, "v" | "issuedAt" | "check" | "serverTotal">;

export function receiptRequestFor(order: Order): ReceiptRequest {
  return {
    number: order.number,
    createdAt: order.createdAt,
    customer: {
      name: order.customer.name,
      phone: order.customer.phone,
      email: order.customer.email,
      address: order.customer.address,
      city: order.customer.city,
      state: order.customer.state ?? "",
      pincode: order.customer.pincode,
      zone: order.customer.zone,
      ...(order.customer.country ? { country: order.customer.country } : {}),
    },
    giftNote: order.giftNote,
    items: order.items.map((i) => ({ variantId: i.variantId, qty: i.qty, unitPrice: i.unitPrice })),
    couponCode: order.couponCode,
    discount: order.discount,
    shipping: order.shipping,
    total: order.total,
    ...(order.payBy ? { payBy: order.payBy } : {}),
  };
}

export const placedText = (payBy?: PayBy) => (payBy === "cod" ? "Order placed, cash on delivery" : payBy === "online" ? "Order placed" : "Order placed, awaiting payment");

// The order as the tracking page and Admin > Orders show it
export function orderFromReceipt(r: ReceiptPayload, token: string): Order {
  const items: OrderItem[] = r.items.map((line) => {
    const ref = findVariant(line.variantId);
    return {
      productId: ref?.product.id ?? line.variantId,
      slug: ref?.product.slug ?? "",
      variantId: line.variantId,
      name: ref?.product.name ?? line.variantId,
      te: ref?.product.te ?? "",
      image: ref?.product.image ?? "",
      variantLabel: ref?.variant.label ?? "",
      sku: ref?.meta.sku ?? "",
      hsn: ref?.meta.hsn ?? "",
      gstRate: ref?.meta.gstRate ?? 0,
      qty: line.qty,
      unitPrice: line.unitPrice,
      batches: [],
    };
  });
  const tax = computeTax(
    items.map((i) => ({ amount: i.unitPrice * i.qty, gstRate: i.gstRate })),
    r.discount,
    r.shipping,
    r.customer.state || undefined,
    r.customer.zone === "international",
  );
  items.forEach((item, i) => {
    item.tax = tax.lines[i];
  });
  return {
    number: r.number,
    createdAt: r.createdAt,
    customer: { ...r.customer, state: r.customer.state || undefined, country: r.customer.country || undefined },
    giftNote: r.giftNote,
    items,
    subtotal: items.reduce((s, i) => s + i.unitPrice * i.qty, 0),
    couponCode: r.couponCode,
    discount: r.discount,
    shipping: r.shipping,
    total: r.total,
    status: "placed",
    payment: "pending",
    payBy: r.payBy,
    courier: "",
    awb: "",
    tax: tax.order,
    priceCheck:
      r.check === "verified"
        ? { status: "verified", serverTotal: r.serverTotal ?? r.total }
        : { status: "staff-prices", ...(r.serverTotal !== null ? { serverTotal: r.serverTotal } : {}) },
    receipt: token,
    returnRequest: null,
    staffNotes: [],
    history: [{ at: r.createdAt, text: placedText(r.payBy), by: "customer" }],
  };
}

// What has happened to an order since it was placed, as its customer sees it
export interface OrderNews {
  // false: nothing yet, so the order is still as it was placed
  changed: boolean;
  status: OrderStatus;
  payment: PaymentStatus;
  courier: string;
  awb: string;
  history: OrderEvent[];
  returnRequest: { at: string; reason: string } | null;
}

// The order with the shop's news in it
export function withNews(o: Order, news: OrderNews): Order {
  if (!news.changed) return o;
  // Paid online on this device: the shop may not have marked it yet
  const local = o.history.filter((h) => /^Payment received \(Razorpay/.test(h.text));
  const online = local.filter((h) => !news.history.some((n) => n.text === h.text));
  const paidHere = local.length > 0 && news.payment === "pending";
  return {
    ...o,
    status: news.status,
    payment: paidHere ? (news.status === "cancelled" ? "refund-due" : "paid") : news.payment,
    courier: news.courier,
    awb: news.awb,
    history: [...o.history.slice(0, 1), ...[...online, ...news.history].sort((a, b) => a.at.localeCompare(b.at))],
    returnRequest: o.returnRequest ?? (news.returnRequest ? { ...news.returnRequest, status: "requested" } : null),
  };
}

export function trackingLink(token: string, base: string = SITE_URL): string {
  return `${base}/track?r=${token}`;
}

// Pulls the sealed part out of a pasted tracking link (or the bare token)
export function tokenFromLink(text: string): string {
  const t = text.trim();
  const m = t.match(/[?&]r=([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{40,}$/.test(t) ? t : "";
}

async function postJson(url: string, body: unknown, timeoutMs: number): Promise<{ status: number; data: unknown } | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    return { status: res.status, data: await res.json().catch(() => null) };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// short: what is left of the sizes there wasn't enough of
// paid: this order's payment had already arrived
export type ReceiptResult = { ok: true; token: string; paid: boolean } | { ok: false; error: string; closed?: boolean; short?: Record<string, number> };

// Sends an order to the shop's server, which records it and seals it. Until
// this says ok the shop has not received the order. The wait is longer than
// the server's own 5-second limit for saving it.
export async function requestReceipt(order: Order): Promise<ReceiptResult> {
  const res = await postJson("/api/receipt", receiptRequestFor(order), 12000);
  const data = res?.data as { ok?: boolean; token?: string; paid?: boolean; error?: string; closed?: boolean; short?: Record<string, number> } | null;
  if (data?.ok && typeof data.token === "string") return { ok: true, token: data.token, paid: data.paid === true };
  if (data?.closed) {
    return { ok: false, closed: true, error: "Your order isn't placed: we are opening soon and not taking orders yet. Your bag is safe." };
  }
  if (res?.status === 409 && data?.short) {
    return { ok: false, error: `Your order isn't placed. ${data.error ?? "Some items have just sold out."} Please change your bag and order again.`, short: data.short };
  }
  if (res?.status === 503 && data?.error && order.payBy === "online") return { ok: false, error: data.error };
  return {
    ok: false,
    error:
      res?.status === 429
        ? "Your order isn't placed yet: too many orders came from this connection. Your bag is safe. Please wait a few minutes, then press the button again."
        : "Your order isn't placed yet: we couldn't reach our server. Your bag is safe. Check your internet connection, then press the button again.",
  };
}

// tooLate: the parcel has already left, so trying again won't help
export type OrderRequestResult = { ok: true } | { ok: false; error: string; tooLate?: boolean };

// Tells the shop's server that the customer cancels this order or asks to
// return a handloom (lib/order-request.ts). Until this says ok the shop has
// not heard about it, so the page must not say it is done.
export async function sendOrderRequest(order: Order, type: OrderRequestType, reason = ""): Promise<OrderRequestResult> {
  const res = await postJson(
    "/api/order-request",
    order.receipt
      ? { type, reason, token: order.receipt }
      : { type, reason, number: order.number, phone: order.customer.phone, name: order.customer.name },
    12000,
  );
  const data = res?.data as { ok?: boolean; error?: string } | null;
  if (data?.ok) return { ok: true };
  if (res?.status === 409 && data?.error) return { ok: false, error: data.error, tooLate: true };
  const notYet = type === "cancel" ? "Your order isn't cancelled yet" : "Your return request isn't sent yet";
  return {
    ok: false,
    error: !res
      ? `${notYet}: we couldn't reach our server. Check your internet connection, then try again.`
      : res.status === 429
        ? `${notYet}: too many requests came from this connection. Please wait a few minutes, then try again.`
        : (res.status === 404 || res.status === 422) && data?.error
          ? `${notYet}. ${data.error}`
          : `${notYet}: our server couldn't take it just now. Please try again in a moment.`,
  };
}

export type OpenedReceipt =
  // news is missing when the shop's inbox doesn't have the order or can't be
  // read just now
  | { ok: true; receipt: ReceiptPayload; news?: OrderNews }
  | { ok: false; error: string };

export async function openReceipt(token: string): Promise<OpenedReceipt> {
  const res = await postJson("/api/receipt/open", { token }, 8000);
  if (!res) return { ok: false, error: "Our server could not be reached. Please try again in a moment." };
  const data = res.data as { ok?: boolean; receipt?: ReceiptPayload; news?: OrderNews | null; error?: string } | null;
  if (data?.ok && data.receipt) {
    return { ok: true, receipt: data.receipt, ...(data.news ? { news: data.news } : {}) };
  }
  return { ok: false, error: data?.error ?? "This tracking link could not be opened." };
}
