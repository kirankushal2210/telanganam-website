import { createHmac, timingSafeEqual } from "node:crypto";

/* Razorpay on the server. Online payment switches on when RAZORPAY_KEY_ID
   and RAZORPAY_KEY_SECRET are set (test keys start with rzp_test_, live
   keys with rzp_live_). The amount always comes from the server's own
   re-pricing of the bag, never from the browser, and every payment is
   checked against Razorpay's signature before the order counts as paid. */

export interface RazorpayKeys {
  keyId: string;
  keySecret: string;
}

export function razorpayKeys(): RazorpayKeys | null {
  const keyId = process.env.RAZORPAY_KEY_ID ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET ?? "";
  return /^rzp_(test|live)_[A-Za-z0-9]+$/.test(keyId) && keySecret.length >= 16 ? { keyId, keySecret } : null;
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

// The signature Razorpay sends back after a payment: HMAC-SHA256 of
// "<order id>|<payment id>" with the key secret
export function paymentSignature(orderId: string, paymentId: string, secret: string): string {
  return createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
}

export function verifyPaymentSignature(
  { orderId, paymentId, signature }: { orderId: string; paymentId: string; signature: string },
  secret: string,
): boolean {
  if (!orderId || !paymentId || !/^[a-f0-9]{64}$/.test(signature)) return false;
  return same(paymentSignature(orderId, paymentId, secret), signature);
}

// Webhooks (for later, once the database holds orders): HMAC-SHA256 of the
// raw body with the webhook secret, sent as X-Razorpay-Signature
export function verifyWebhookSignature(rawBody: string, signature: string, webhookSecret: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(signature)) return false;
  return same(createHmac("sha256", webhookSecret).update(rawBody).digest("hex"), signature);
}

export type CreatedOrder = { ok: true; id: string } | { ok: false; error: string };

export async function createRazorpayOrder(
  input: { amountPaise: number; receipt: string; notes?: Record<string, string> },
  keys: RazorpayKeys,
): Promise<CreatedOrder> {
  if (!Number.isInteger(input.amountPaise) || input.amountPaise < 100) {
    return { ok: false, error: "The amount is too small for online payment." };
  }
  try {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: input.amountPaise,
        currency: "INR",
        receipt: input.receipt.slice(0, 40),
        notes: input.notes ?? {},
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { id?: string; error?: { description?: string } } | null;
    if (!res.ok || !data?.id) {
      console.error("Razorpay order failed", res.status, data?.error?.description ?? "");
      return { ok: false, error: "Online payment could not be started. Please try again or pay by UPI link." };
    }
    return { ok: true, id: data.id };
  } catch (e) {
    console.error("Razorpay unreachable", e instanceof Error ? e.message : e);
    return { ok: false, error: "The payment service could not be reached. Please try again in a moment." };
  }
}
