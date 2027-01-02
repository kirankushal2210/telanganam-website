import type { OrderStatus, PayBy, PaymentStatus } from "@/lib/store/types";

/* What staff do to an order in Admin, and the rules for it. The website's
   server keeps it inside the order's own entry in the shop's inbox
   (payload.staff, see lib/staff-orders-server.ts), so every staff device sees
   the same thing. Nothing here talks to the customer. */

export interface OrderState {
  status: OrderStatus;
  payment: PaymentStatus;
  courier: string;
  awb: string;
}

export interface OrderProgress extends OrderState {
  // Goes up by one with every change, so two people changing the same order
  // at once can't overwrite each other
  rev: number;
  history: { at: string; text: string }[];
  // The order before the last change, for Undo
  before: OrderState | null;
}

export const NEW_ORDER: OrderProgress = {
  rev: 0,
  status: "placed",
  payment: "pending",
  courier: "",
  awb: "",
  history: [],
  before: null,
};

export const ORDER_ACTIONS = ["paid", "packed", "shipped", "delivered", "cancel", "refunded", "undo"] as const;
export type OrderAction = (typeof ORDER_ACTIONS)[number];

export interface OrderChange {
  action: OrderAction;
  courier?: string;
  awb?: string;
}

const stateOf = (p: OrderState): OrderState => ({ status: p.status, payment: p.payment, courier: p.courier, awb: p.awb });
const refundIfPaid = (p: PaymentStatus): PaymentStatus => (p === "paid" ? "refund-due" : p);
const notSent = (s: OrderStatus) => s === "placed" || s === "packed";

// The customer's own cancel counts as long as the parcel has not left
export function withCustomerCancel(p: OrderProgress, cancelled: boolean): OrderProgress {
  return cancelled && notSent(p.status) ? { ...p, status: "cancelled", payment: refundIfPaid(p.payment) } : p;
}

// Which buttons an order gets, in the order staff use them
// Cash on delivery is packed before it is paid. A parcel the customer did not
// take comes back unpaid, so it can still be cancelled.
export function allowedActions(p: OrderState & { payBy?: PayBy }): Exclude<OrderAction, "undo">[] {
  if (p.status === "cancelled") return p.payment === "refund-due" ? ["refunded"] : [];
  const cashDue = p.payBy === "cod" && p.payment === "pending";
  if (p.status === "shipped") return cashDue ? ["delivered", "cancel"] : ["delivered"];
  if (p.status === "delivered") return cashDue ? ["paid"] : [];
  if (p.payment !== "paid" && !cashDue) return ["paid", "cancel"];
  return p.status === "placed" ? ["packed", "shipped", "cancel"] : ["shipped", "cancel"];
}

// Staff only: the customer never reads it
export const STOCK_WARNING = "Check the stock before packing.";
const UNDONE = "Last change undone";
const CANCELLED_BY_STAFF = "Cancelled by staff";

export type ChangeResult = { ok: true; progress: OrderProgress } | { ok: false; error: string };

export function changeOrderProgress(now: OrderProgress, change: OrderChange, at: string, payBy?: PayBy): ChangeResult {
  const { action } = change;
  if (action === "undo") {
    if (!now.before) return { ok: false, error: "There is nothing to undo on this order." };
    return {
      ok: true,
      progress: { ...now, ...now.before, rev: now.rev + 1, before: null, history: [...now.history, { at, text: UNDONE }] },
    };
  }
  if (!allowedActions({ ...now, payBy }).includes(action)) {
    return {
      ok: false,
      error:
        now.status === "cancelled"
          ? "This order is cancelled."
          : (action === "packed" || action === "shipped") && now.payment !== "paid" && payBy !== "cod"
            ? "Mark the payment as received first."
            : "This order has already moved on. Refresh to see it as it is now.",
    };
  }
  const courier = (change.courier ?? "").trim().slice(0, 60);
  const awb = (change.awb ?? "").trim().slice(0, 60);
  const next = stateOf(now);
  let text = "";
  switch (action) {
    case "paid":
      next.payment = "paid";
      text = payBy === "cod" ? "Cash received" : "Payment received";
      break;
    case "packed":
      next.status = "packed";
      text = "Packed";
      break;
    case "shipped":
      if (!courier) return { ok: false, error: "Enter who is delivering it." };
      Object.assign(next, { status: "shipped", courier, awb });
      text = `Sent with ${courier}${awb ? `, tracking number ${awb}` : ""}`;
      break;
    case "delivered":
      next.status = "delivered";
      text = "Delivered";
      break;
    case "cancel":
      next.status = "cancelled";
      next.payment = refundIfPaid(now.payment);
      text = CANCELLED_BY_STAFF;
      break;
    case "refunded":
      next.payment = "refunded";
      text = "Refund sent";
      break;
  }
  return { ok: true, progress: { ...next, rev: now.rev + 1, before: stateOf(now), history: [...now.history, { at, text }] } };
}

// What the customer reads of the history: a change staff took back, and the
// taking back, are left out
export function historyForCustomer(history: OrderProgress["history"]): OrderProgress["history"] {
  const shown: OrderProgress["history"] = [];
  for (const h of history) {
    if (h.text === UNDONE) shown.pop();
    else if (!h.text.startsWith(STOCK_WARNING)) shown.push(h.text === CANCELLED_BY_STAFF ? { ...h, text: "Cancelled by our team" } : h);
  }
  return shown;
}

/* ---------- What Admin receives ---------- */

export interface StaffOrder extends OrderState {
  number: string;
  createdAt: string;
  customer: { name: string; phone: string; email: string; address: string; city: string; state: string; pincode: string; country: string; abroad: boolean };
  giftNote: string;
  items: { variantId: string; name: string; variantLabel: string; image: string; qty: number; unitPrice: number }[];
  subtotal: number;
  couponCode: string | null;
  discount: number;
  shipping: number;
  total: number;
  payBy?: PayBy;
  // false: the prices differ from the website's own, so staff check them
  priceChecked: boolean;
  rev: number;
  canUndo: boolean;
  history: { at: string; text: string }[];
  customerCancelledAt: string | null;
  returnRequest: { at: string; reason: string } | null;
  // Sent with only an order number and a mobile, so staff check it first
  unverified: { type: "cancel" | "return"; at: string; phone: string; reason: string }[];
}

export const STATUS_NAME = { placed: "New", packed: "Packed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" } as const satisfies Record<OrderStatus, string>;
export const PAYMENT_NAME = { pending: "Unpaid", paid: "Paid", "refund-due": "Refund due", refunded: "Refunded" } as const satisfies Record<PaymentStatus, string>;

export const paymentName = (o: Pick<StaffOrder, "payment" | "payBy">) => (o.payment === "pending" && o.payBy === "cod" ? "COD" : PAYMENT_NAME[o.payment]);

// Something about the order that staff should read before going on
export const hasWarning = (o: StaffOrder) =>
  o.unverified.length > 0 || o.returnRequest !== null || !o.priceChecked || (o.customerCancelledAt !== null && o.status !== "cancelled");

// Orders somebody has to do something about now
export const needsAttention = (o: StaffOrder) => o.status === "placed" || o.payment === "refund-due" || (o.status === "delivered" && o.payment === "pending");

// Customers from their orders, by mobile number; cancelled orders don't count
export interface StaffCustomer {
  phone: string;
  name: string;
  city: string;
  orders: number;
  paid: number;
  lastOrderAt: string;
}
export function customersFrom(orders: StaffOrder[]): StaffCustomer[] {
  const byPhone = new Map<string, StaffCustomer>();
  for (const o of [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const c = byPhone.get(o.customer.phone) ?? {
      phone: o.customer.phone,
      name: o.customer.name,
      city: o.customer.city,
      orders: 0,
      paid: 0,
      lastOrderAt: o.createdAt,
    };
    if (o.status !== "cancelled") c.orders += 1;
    if (o.payment === "paid") c.paid += o.total;
    byPhone.set(o.customer.phone, c);
  }
  return [...byPhone.values()];
}
