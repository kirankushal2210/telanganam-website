"use client";

import { useEffect, useState } from "react";
import type { Order } from "@/lib/store/types";

/* Browser side of online payment. The server says whether Razorpay is set
   up (GET /api/payments/razorpay); if so, paying an order asks the server
   for a Razorpay order for the server-priced amount, opens Razorpay's
   checkout window, and has the server check the signature of the result. */

export interface PaymentStatus {
  enabled: boolean;
  keyId?: string;
}

let statusCache: Promise<PaymentStatus> | null = null;

export function fetchPaymentStatus(): Promise<PaymentStatus> {
  if (!statusCache) {
    statusCache = fetch("/api/payments/razorpay", { cache: "no-store", signal: AbortSignal.timeout(6000) })
      .then((r) => r.json())
      .then((d: { enabled?: boolean; keyId?: string }) => ({ enabled: Boolean(d?.enabled), keyId: d?.keyId }))
      .catch(() => {
        statusCache = null;
        return { enabled: false };
      });
  }
  return statusCache;
}

// null until the server has answered
export function useOnlinePayment(): PaymentStatus | null {
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  useEffect(() => {
    let live = true;
    fetchPaymentStatus().then((s) => {
      if (live) setStatus(s);
    });
    return () => {
      live = false;
    };
  }, []);
  return status;
}

interface RazorpayFailure {
  error?: { description?: string; reason?: string };
}
interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayCheckout {
  open(): void;
  on(event: "payment.failed", handler: (e: RazorpayFailure) => void): void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckout;
  }
}

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
let scriptLoad: Promise<boolean> | null = null;

export function loadRazorpay(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (!scriptLoad) {
    scriptLoad = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = SCRIPT;
      s.async = true;
      s.onload = () => resolve(Boolean(window.Razorpay));
      s.onerror = () => {
        scriptLoad = null;
        resolve(false);
      };
      document.head.appendChild(s);
    });
  }
  return scriptLoad;
}

export type PayResult =
  | { status: "paid"; paymentId: string }
  | { status: "failed"; reason: string }
  | { status: "dismissed" }
  | { status: "unavailable"; reason: string };

async function postJson<T>(url: string, body: unknown): Promise<T | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12_000),
    });
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// The accent colour, for Razorpay's window
function accentColour(): string | undefined {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v : undefined;
}

export async function payOrder(order: Order): Promise<PayResult> {
  const created = await postJson<
    { ok: true; rzpOrderId: string; amount: number; keyId: string } | { ok: false; error: string }
  >("/api/payments/razorpay", {
    number: order.number,
    lines: order.items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
    pincode: order.customer.pincode,
    state: order.customer.state,
    country: order.customer.country,
    couponCode: order.couponCode ?? undefined,
    expectedTotal: order.total,
  });
  if (!created) return { status: "unavailable", reason: "Our server could not be reached." };
  if (!created.ok) return { status: "unavailable", reason: created.error };
  if (!(await loadRazorpay()) || !window.Razorpay) {
    return { status: "unavailable", reason: "The payment window could not be loaded. Check your connection and try again." };
  }

  return new Promise<PayResult>((resolve) => {
    let failure = "";
    let settled = false;
    const done = (r: PayResult) => {
      if (settled) return;
      settled = true;
      resolve(r);
    };
    const checkout = new window.Razorpay!({
      key: created.keyId,
      amount: created.amount,
      currency: "INR",
      name: "Telangaanam",
      description: `Order ${order.number}`,
      order_id: created.rzpOrderId,
      prefill: { name: order.customer.name, contact: order.customer.phone, email: order.customer.email || undefined },
      notes: { order: order.number },
      theme: { color: accentColour() },
      modal: {
        // Closed without paying: a failed attempt, if there was one, is the reason
        ondismiss: () => done(failure ? { status: "failed", reason: failure } : { status: "dismissed" }),
      },
      handler: async (r: RazorpaySuccess) => {
        const verified = await postJson<{ ok: boolean; error?: string }>("/api/payments/razorpay/verify", {
          number: order.number,
          razorpay_order_id: r.razorpay_order_id,
          razorpay_payment_id: r.razorpay_payment_id,
          razorpay_signature: r.razorpay_signature,
        });
        if (verified?.ok) done({ status: "paid", paymentId: r.razorpay_payment_id });
        else
          done({
            status: "failed",
            reason:
              verified?.error ??
              "The payment could not be confirmed. If money left your account, message us with the order number and it will be matched.",
          });
      },
    });
    checkout.on("payment.failed", (e) => {
      failure = e.error?.description || "The payment did not go through. Nothing was charged.";
    });
    checkout.open();
  });
}
