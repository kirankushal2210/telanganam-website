import { createHash } from "node:crypto";
import { after } from "next/server";
import { findVariant } from "@/data/skus";
import type { EnquiryDraft } from "@/lib/enquiry-rules";
import { formatInr } from "@/lib/format";
import type { OrderRequestRecord } from "@/lib/order-request";
import type { ReceiptPayload } from "@/lib/receipt";
import { formatClock } from "@/lib/store/dates";

/* Emails the shop when an order, a cancel or return request, or a booking
   enquiry arrives, through Resend (resend.com). Off until both settings are
   filled in on the server:
     RESEND_API_KEY   the key from Resend, allowed to send only
     SHOP_ALERT_EMAIL who hears about it; several addresses go between commas
     SHOP_ALERT_FROM  optional sender, once telangaanam.com is verified there.
                      Until then Resend's own test sender is used, and that
                      reaches only the Resend account's own address.
   The email carries what staff need to act and no more: the full address,
   email and gift note stay in the inbox (lib/inbox.ts). */

export interface Alert {
  // Resend sends one email per key in 24 hours, so a repeat adds nothing
  key: string;
  subject: string;
  text: string;
}

const TEST_SENDER = "Telangaanam website <onboarding@resend.dev>";
const NOT_SAVED = "IMPORTANT: the website could not save this in the inbox. Keep this email. The rest is in the server log on Vercel.";

function settings() {
  const key = (process.env.RESEND_API_KEY ?? "").trim();
  const to = (process.env.SHOP_ALERT_EMAIL ?? "").split(",").map((a) => a.trim()).filter((a) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(a));
  if (!key || !to.length) return null;
  return { key, to, from: (process.env.SHOP_ALERT_FROM ?? "").trim() || TEST_SENDER };
}

const itemLines = (items: { variantId: string; qty: number }[]) =>
  items.map((i) => {
    const v = findVariant(i.variantId);
    return `- ${v ? `${v.product.name}, ${v.variant.label}` : i.variantId} × ${i.qty}`;
  });

const body = (saved: boolean, lines: (string | false)[]) =>
  [...(saved ? [] : [NOT_SAVED, ""]), ...lines.filter((l) => l !== false)].join("\n");

export function orderAlert(p: ReceiptPayload, saved: boolean): Alert {
  return {
    key: `order/${p.number}`,
    subject: `New order ${p.number}, ${formatInr(p.total)}`,
    text: body(saved, [
      `Order ${p.number}`,
      `Total ${formatInr(p.total)}, delivery included`,
      p.payBy === "cod" && `CASH ON DELIVERY: collect ${formatInr(p.total)}`,
      p.payBy === "online" && "Paid online",
      p.check !== "verified" && "Check the prices: they differ from the website's own.",
      "",
      ...itemLines(p.items),
      "",
      `Customer: ${p.customer.name}`,
      `Mobile: ${p.customer.phone}`,
      `Deliver to: ${p.customer.city} ${p.customer.pincode}`,
      "",
      "The full address is in Supabase, Table Editor, inbox.",
    ]),
  };
}

export function requestAlert(r: OrderRequestRecord, key: string): Alert {
  const what = r.type === "cancel" ? "Cancel" : "Return";
  return {
    // Hashed: an unverified request's reference has a mobile number in it
    key: `request/${createHash("sha256").update(key).digest("hex")}`,
    subject: `${what} request for ${r.number}${r.verified ? "" : " (not verified)"}`,
    text: body(true, [
      r.type === "cancel" ? `The customer cancelled order ${r.number}. Do not send it.` : `The customer wants to return order ${r.number}.`,
      !r.verified && "NOT VERIFIED: sent with only an order number and mobile. Check the mobile against the order before you act.",
      "",
      r.total !== null && `Total ${formatInr(r.total)}. Refund anything already paid.`,
      ...itemLines(r.items),
      r.reason !== "" && `Reason: ${r.reason}`,
      "",
      r.customer.name !== "" && `Customer: ${r.customer.name}`,
      `Mobile: ${r.customer.phone}`,
    ]),
  };
}

export function enquiryAlert(ref: string, e: EnquiryDraft, saved: boolean): Alert {
  return {
    key: `enquiry/${ref}`,
    subject: `New booking enquiry ${ref}: ${e.service}`,
    text: body(saved, [
      `${e.service}, ${ref}`,
      e.date !== "" && `Date: ${e.date}`,
      e.time !== "" && `Time: ${formatClock(e.time)}`,
      e.guests !== "" && `Guests: ${e.guests}`,
      e.vegGuests !== "" && `Veg: ${e.vegGuests}`,
      e.nonVegGuests !== "" && `Non-veg: ${e.nonVegGuests}`,
      e.foodService !== "" && `Food: ${e.foodService}`,
      e.area !== "" && `Area: ${e.area}`,
      e.servingStyle !== "" && `Serving: ${e.servingStyle}`,
      e.dishes.length > 0 && `Dishes: ${e.dishes.join(", ")}`,
      e.notes !== "" && `Notes: ${e.notes}`,
      "",
      `Customer: ${e.name}`,
      `Mobile: ${e.phone}`,
    ]),
  };
}

// true when Resend has taken it. Never throws; tries twice, which the key
// makes safe, and logs a failure without the customer's details.
export async function sendAlert(alert: Alert, waitMs = 1000): Promise<boolean> {
  const s = settings();
  if (!s) return false;
  let why = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, waitMs));
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${s.key}`, "Content-Type": "application/json", "Idempotency-Key": alert.key },
        body: JSON.stringify({ from: s.from, to: s.to, subject: alert.subject, text: alert.text }),
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) return true;
      why = `Resend answered ${res.status}`;
      // A wrong key or sender stays wrong; only a busy service is worth a retry
      if (res.status !== 429 && res.status < 500) break;
    } catch (e) {
      why = e instanceof Error ? e.message : "no answer";
    }
  }
  console.error("[alert] email not sent:", alert.subject, why);
  return false;
}

// Sends it once the customer has their answer, so email never slows an order
export function alertShop(alert: Alert): void {
  if (settings()) after(() => sendAlert(alert));
}
