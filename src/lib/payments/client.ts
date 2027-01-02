"use client";

import { useEffect, useState } from "react";
import type { Order } from "@/lib/store/types";
import type { PayMethod } from "@/lib/payments/methods";
import { cardForRazorpay, type CardInput } from "@/lib/payments/card";

/* Browser side of online payment. The server says whether Razorpay is set
   up (GET /api/payments/razorpay); if so, paying an order asks the server
   for a Razorpay order for the server-priced amount, and has the server
   check the signature of the result. In between, a card or bank chosen on our
   page goes straight to Razorpay, which opens the bank's page; UPI is paid in
   Razorpay's own window (a QR code or the customer's UPI app). */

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
  // checkout.js: Razorpay's window
  open(): void;
  // razorpay.js: our own fields
  createPayment(data: Record<string, unknown>): void;
  once(event: "ready", handler: (r: { methods?: { netbanking?: Record<string, string> } }) => void): void;
  on(event: "payment.failed" | "payment.error", handler: (e: RazorpayFailure) => void): void;
  on(event: "payment.success", handler: (r: RazorpaySuccess) => void): void;
}
type RazorpayClass = new (options: Record<string, unknown>) => RazorpayCheckout;
declare global {
  interface Window {
    Razorpay?: RazorpayClass;
  }
}

const SCRIPTS = { window: "https://checkout.razorpay.com/v1/checkout.js", fields: "https://checkout.razorpay.com/v1/razorpay.js" };
type ScriptKind = keyof typeof SCRIPTS;
const scripts: Partial<Record<ScriptKind, Promise<RazorpayClass | null>>> = {};
let lastLoad: Promise<unknown> = Promise.resolve();

// Both scripts call themselves window.Razorpay, so they load one after the
// other and each one's own class is kept
function loadRazorpay(kind: ScriptKind): Promise<RazorpayClass | null> {
  const load = (scripts[kind] ??= lastLoad.then(
    () =>
      new Promise<RazorpayClass | null>((resolve) => {
        const s = document.createElement("script");
        s.src = SCRIPTS[kind];
        s.async = true;
        s.onload = () => resolve(window.Razorpay ?? null);
        s.onerror = () => {
          delete scripts[kind];
          s.remove();
          resolve(null);
        };
        document.head.appendChild(s);
      }),
  ));
  lastLoad = load;
  return load;
}

// Loaded while the customer fills in the fields, so Pay opens the bank at
// once. Gives the banks that are open for net banking, or null.
export async function prepareFields(keyId: string): Promise<Record<string, string> | null> {
  const Razorpay = await loadRazorpay("fields");
  if (!Razorpay) return null;
  return new Promise((resolve) => {
    setTimeout(() => resolve(null), 10_000);
    new Razorpay({ key: keyId }).once("ready", (r) => resolve(r.methods?.netbanking ?? null));
  });
}

export type PayResult =
  | { status: "paid"; paymentId: string }
  // The money may have left, but our server has not confirmed it yet
  | { status: "unconfirmed" }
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

// Razorpay opens on the way to pay the customer picked; the others stay there
const OPENS_ON: Partial<Record<PayMethod, string>> = { upi: "upi", debit: "card", credit: "card", netbanking: "netbanking" };

// What the customer filled in on our page; without it Razorpay's window asks
export interface FilledIn {
  card?: CardInput;
  bank?: string;
}
// Shown while the bank's page is open in its own small window.
// tap: the browser wants another tap before it opens one
export type BankStep = { needs: "tap"; go: () => void; cancel: () => void } | { needs: "wait"; cancel: () => void } | null;

export async function payOrder(order: Order, method?: PayMethod, filled: FilledIn = {}, onBankStep: (s: BankStep) => void = () => {}): Promise<PayResult> {
  const own = filled.card ? { method: "card", ...cardForRazorpay(filled.card) } : filled.bank ? { method: "netbanking", bank: filled.bank } : null;
  // Loading while our server answers
  const script = loadRazorpay(own ? "fields" : "window");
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
  const Razorpay = await script;
  if (!Razorpay) {
    return { status: "unavailable", reason: "The payment window could not be loaded. Check your connection and try again." };
  }

  return new Promise<PayResult>((resolve) => {
    let failure = "";
    let settled = false;
    const done = (r: PayResult) => {
      if (settled) return;
      settled = true;
      onBankStep(null);
      resolve(r);
    };
    const confirm = async (r: RazorpaySuccess) => {
      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt) await new Promise((next) => setTimeout(next, 1500));
        const verified = await postJson<{ ok: boolean; error?: string }>("/api/payments/razorpay/verify", {
          number: order.number,
          razorpay_order_id: r.razorpay_order_id,
          razorpay_payment_id: r.razorpay_payment_id,
          razorpay_signature: r.razorpay_signature,
        });
        if (verified?.ok) return done({ status: "paid", paymentId: r.razorpay_payment_id });
        if (verified) break;
      }
      done({ status: "unconfirmed" });
    };

    if (own) {
      const cancel = () => done({ status: "dismissed" });
      const go = () => {
        const payment = new Razorpay({ key: created.keyId });
        payment.on("payment.success", (r) => void confirm(r));
        payment.on("payment.error", ({ error }) =>
          /cancel/i.test(`${error?.reason} ${error?.description}`)
            ? cancel()
            : done({ status: "failed", reason: error?.description || "The payment did not go through. Nothing was charged." }),
        );
        payment.createPayment({
          amount: created.amount,
          currency: "INR",
          order_id: created.rzpOrderId,
          contact: order.customer.phone,
          ...(order.customer.email ? { email: order.customer.email } : {}),
          ...own,
        });
        // The customer can always get back here, even if the bank's page never
        // answers. If money does arrive later, the order is still marked paid.
        onBankStep({ needs: "wait", cancel });
      };
      // Browsers open the bank's page only just after a tap
      if (navigator.userActivation && !navigator.userActivation.isActive) onBankStep({ needs: "tap", go, cancel });
      else go();
      return;
    }

    const checkout = new Razorpay({
      key: created.keyId,
      amount: created.amount,
      currency: "INR",
      name: "Telangaanam",
      description: `Order ${order.number}`,
      order_id: created.rzpOrderId,
      prefill: { name: order.customer.name, contact: order.customer.phone, email: order.customer.email || undefined, method: method && OPENS_ON[method] },
      notes: { order: order.number },
      theme: { color: accentColour() },
      modal: {
        // Closed without paying: a failed attempt, if there was one, is the reason
        ondismiss: () => done(failure ? { status: "failed", reason: failure } : { status: "dismissed" }),
      },
      handler: confirm,
    });
    checkout.on("payment.failed", (e) => {
      failure = e.error?.description || "The payment did not go through. Nothing was charged.";
    });
    checkout.open();
  });
}
