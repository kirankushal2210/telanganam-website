import { changeInInbox, findInInbox, readInbox, type InboxRow } from "@/lib/inbox";
import { INDIA, countryName } from "@/lib/international";
import { orderRequestRef, type OrderRequestRecord } from "@/lib/order-request";
import { orderFromReceipt, type OrderNews, type ReceiptPayload } from "@/lib/receipt";
import { returnStock, shortText, takeStock } from "@/lib/stock-server";
import { NEW_ORDER, changeOrderProgress, historyForCustomer, withCustomerCancel, type OrderChange, type OrderProgress, type StaffOrder } from "@/lib/staff-orders";

/* Server side of Admin > Orders: the orders customers placed, from the shop's
   inbox, joined with their cancel and return requests and with what staff
   have done so far. */

// As /api/receipt keeps it, plus what staff have done
type KeptOrder = { receipt: ReceiptPayload; token: string; staff?: OrderProgress };

const progressOf = (o: KeptOrder): OrderProgress => ({ ...NEW_ORDER, ...o.staff });

function staffOrder(entry: KeptOrder, requests: OrderRequestRecord[]): StaffOrder {
  const kept = entry.receipt;
  const order = orderFromReceipt(kept, "");
  const cancel = requests.find((r) => r.verified && r.type === "cancel");
  const back = requests.find((r) => r.verified && r.type === "return");
  const p = withCustomerCancel(progressOf(entry), Boolean(cancel));
  const c = kept.customer;
  return {
    number: kept.number,
    createdAt: kept.createdAt,
    customer: {
      name: c.name,
      phone: c.phone,
      email: c.email,
      address: c.address,
      city: c.city,
      state: c.state,
      pincode: c.pincode,
      country: countryName(c.country),
      abroad: Boolean(c.country && c.country !== INDIA),
    },
    giftNote: kept.giftNote,
    items: order.items.map(({ variantId, name, variantLabel, image, qty, unitPrice }) => ({ variantId, name, variantLabel, image, qty, unitPrice })),
    subtotal: order.subtotal,
    couponCode: kept.couponCode,
    discount: kept.discount,
    shipping: kept.shipping,
    total: kept.total,
    priceChecked: kept.check === "verified",
    status: p.status,
    payment: p.payment,
    courier: p.courier,
    awb: p.awb,
    rev: p.rev,
    canUndo: p.before !== null,
    history: [
      { at: kept.createdAt, text: "Order placed" },
      ...p.history,
      ...(cancel ? [{ at: cancel.receivedAt, text: p.status === "cancelled" ? "Cancelled by the customer" : "The customer asked to cancel" }] : []),
      ...(back ? [{ at: back.receivedAt, text: "The customer asked to return an item" }] : []),
    ].sort((a, b) => a.at.localeCompare(b.at)),
    customerCancelledAt: cancel?.receivedAt ?? null,
    returnRequest: back ? { at: back.receivedAt, reason: back.reason } : null,
    unverified: requests.filter((r) => !r.verified).map((r) => ({ type: r.type, at: r.receivedAt, phone: r.customer.phone, reason: r.reason })),
  };
}

// One damaged entry must not hide every other order; Admin says how many
// could not be read
function safely(row: InboxRow, requests: OrderRequestRecord[]): StaffOrder[] {
  try {
    return [staffOrder(row.payload as KeptOrder, requests)];
  } catch (e) {
    console.error("[staff-orders] entry could not be read", row.ref, e instanceof Error ? e.message : e);
    return [];
  }
}

// Enough for a busy launch week, and small enough to send in one answer
export const MOST_ORDERS = 2000;

export async function readStaffOrders(): Promise<{ connected: boolean; orders: StaffOrder[]; unreadable: number }> {
  const [orders, requests] = await Promise.all([readInbox("order", MOST_ORDERS), readInbox("request", 2000)]);
  const byOrder = new Map<string, OrderRequestRecord[]>();
  for (const row of requests.rows) {
    const r = row.payload as OrderRequestRecord | null;
    if (r?.number) byOrder.set(r.number, [...(byOrder.get(r.number) ?? []), r]);
  }
  const list = orders.rows.flatMap((row) => safely(row, byOrder.get(row.ref) ?? []));
  return { connected: orders.connected && requests.connected, orders: list, unreadable: orders.rows.length - list.length };
}

export type SavedChange = { ok: true } | { ok: false; status: 404 | 409 | 422 | 503; error: string };

// rev is the version the staff member was looking at
export async function changeStaffOrder(number: string, rev: number, change: OrderChange, now: Date = new Date()): Promise<SavedChange> {
  const row = await findInInbox("order", number);
  if (!row) return { ok: false, status: 404, error: "That order was not found. Refresh and try again." };
  const kept = row.payload as KeptOrder;
  const saved = progressOf(kept);
  const changedElsewhere = { ok: false, status: 409, error: "Someone else has just changed this order. It is up to date now; please check it and try again." } as const;
  if (saved.rev !== rev) return changedElsewhere;
  const cancelled = (await findInInbox("request", orderRequestRef(number, "cancel"))) !== null;
  const result = changeOrderProgress(withCustomerCancel(saved, cancelled), change, now.toISOString());
  if (!result.ok) return { ok: false, status: 422, error: result.error };
  // Cancelling puts the packs back; undoing that takes them again, if they
  // are still there
  const wasOff = withCustomerCancel(saved, cancelled).status === "cancelled";
  const isOff = withCustomerCancel(result.progress, cancelled).status === "cancelled";
  if (wasOff && !isOff) {
    const stock = await takeStock(number, kept.receipt.items, true);
    if (!stock.ok) return { ok: false, status: 422, error: `This order can't be brought back: its items have been sold since. ${shortText(stock.short)}.` };
  }
  const outcome = await changeInInbox("order", number, { ...kept, staff: result.progress }, saved.rev);
  if (outcome === "saved") {
    if (isOff && !wasOff) await returnStock(number);
    return { ok: true };
  }
  // Taken again but not saved: put them back, unless someone else has just
  // brought the same order back
  if (wasOff && !isOff) {
    const latest = await findInInbox("order", number);
    if (latest && withCustomerCancel(progressOf(latest.payload as KeptOrder), cancelled).status === "cancelled") await returnStock(number);
  }
  return outcome === "changed" ? changedElsewhere : { ok: false, status: 503, error: "The change could not be saved. Please try again." };
}

/* ---------- The customer's side ---------- */

// Whether the parcel has left, so the order can't be cancelled any more
export async function hasShipped(number: string): Promise<boolean> {
  const row = await findInInbox("order", number);
  const status = (row?.payload as KeptOrder | null)?.staff?.status;
  return status === "shipped" || status === "delivered";
}

// What the tracking link shows beyond the order as placed; null when the
// inbox doesn't have the order or can't be read
export async function newsForCustomer(number: string): Promise<OrderNews | null> {
  const [row, cancelRow, returnRow] = await Promise.all([
    findInInbox("order", number),
    findInInbox("request", orderRequestRef(number, "cancel")),
    findInInbox("request", orderRequestRef(number, "return")),
  ]);
  if (!row && !cancelRow) return null;
  const p = withCustomerCancel({ ...NEW_ORDER, ...(row?.payload as KeptOrder | null)?.staff }, cancelRow !== null);
  const back = returnRow ? (returnRow.payload as OrderRequestRecord) : null;
  return {
    changed: p.rev > 0 || cancelRow !== null || back !== null,
    status: p.status,
    payment: p.payment,
    courier: p.courier,
    awb: p.awb,
    history: [
      ...historyForCustomer(p.history).map((h) => ({ ...h, by: "staff" as const })),
      ...(cancelRow ? [{ at: cancelRow.createdAt, text: p.status === "cancelled" ? "Cancelled by the customer" : "Asked to cancel after it was sent", by: "customer" as const }] : []),
      ...(back ? [{ at: back.receivedAt, text: `Return requested${back.reason ? `: ${back.reason}` : ""}`, by: "customer" as const }] : []),
    ].sort((a, b) => a.at.localeCompare(b.at)),
    returnRequest: back ? { at: back.receivedAt, reason: back.reason } : null,
  };
}
