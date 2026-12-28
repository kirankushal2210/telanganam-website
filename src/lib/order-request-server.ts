import { findVariant } from "@/data/skus";
import type { OrderRequestRecord } from "@/lib/order-request";
import { unseal } from "@/lib/receipt-server";
import { normaliseIntlPhone, normalisePhone } from "@/lib/validate";

/* Server side of a customer's cancel or return request (lib/order-request.ts).
   The request names its order by the sealed tracking link, which only the
   server can open, so nobody can cancel someone else's order by guessing a
   number. Orders from before links existed send their number and mobile and
   are kept as "not verified". */

export type CheckedOrderRequest =
  | { ok: true; value: OrderRequestRecord }
  | { ok: false; status: 404 | 422; error: string };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// `now` is for tests
export function checkOrderRequest(raw: unknown, secret: string, now: Date = new Date()): CheckedOrderRequest {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const type = b.type === "cancel" || b.type === "return" ? b.type : null;
  if (!type) return { ok: false, status: 422, error: "Choose to cancel the order or to return an item." };
  const reason = str(b.reason, 500);
  if (type === "return" && !reason) {
    return { ok: false, status: 422, error: "Tell us what's wrong so we can help." };
  }
  const receivedAt = now.toISOString();

  const token = str(b.token, 6000);
  if (token) {
    const receipt = unseal(token, secret);
    if (!receipt) {
      return {
        ok: false,
        status: 404,
        error: "This tracking link is not valid. Copy the whole link from your confirmation page or WhatsApp message.",
      };
    }
    const hasHandloom = receipt.items.some((i) => findVariant(i.variantId)?.product.category === "handlooms");
    if (type === "return" && !hasHandloom) {
      return { ok: false, status: 422, error: "Only handloom items can be returned. Food can't be returned." };
    }
    return {
      ok: true,
      value: {
        type,
        number: receipt.number,
        receivedAt,
        reason,
        verified: true,
        customer: { name: receipt.customer.name, phone: receipt.customer.phone },
        total: receipt.total,
        items: receipt.items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
      },
    };
  }

  const number = str(b.number, 40).toUpperCase();
  if (!/^TLG-\d{6}-\d{3,}[A-Z0-9]{0,6}$/.test(number)) {
    return { ok: false, status: 422, error: "Not a Telangaanam order number." };
  }
  const sentPhone = str(b.phone, 20);
  const phone = normalisePhone(sentPhone) ?? normaliseIntlPhone(sentPhone);
  if (!phone) return { ok: false, status: 422, error: "Enter the mobile number you ordered with." };
  return {
    ok: true,
    value: {
      type,
      number,
      receivedAt,
      reason,
      verified: false,
      customer: { name: str(b.name, 80), phone },
      total: null,
      items: [],
    },
  };
}
