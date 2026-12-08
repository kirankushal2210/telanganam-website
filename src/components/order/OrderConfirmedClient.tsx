"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store/store";
import { findOrder, markPaid } from "@/lib/store/orders";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/format";
import { OrderView } from "@/components/order/OrderView";
import { CheckIcon, MessageIcon } from "@/components/brand/Icons";
import { trackingLink } from "@/lib/receipt";
import { payOrder, useOnlinePayment, type PayResult } from "@/lib/payments/client";
import { SITE_CONFIG } from "@/data/config";
import type { Order } from "@/lib/store/types";

const BTN = "control-transition inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-medium cursor-pointer";
const OUTLINE = `${BTN} border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]`;

export function OrderConfirmedClient() {
  const params = useSearchParams();
  const number = params.get("no") ?? "";
  const isNew = params.get("new") === "1";
  const autoPay = params.get("pay") === "1";
  const state = useStore();
  const { dispatchWhatsApp } = useCart();
  const order = state.ready ? findOrder(state, number) : undefined;
  const [copied, setCopied] = useState("");

  if (!state.ready) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-16 text-sm text-[var(--text-muted)]">
        Loading your order…
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-16">
        <h1 className="font-display text-3xl font-medium text-[var(--text-primary)]">
          We couldn&apos;t find that order on this device
        </h1>
        <p className="mt-3 text-[var(--text-muted)]">
          Use order tracking with your order number and mobile number.
        </p>
        <Link href="/track" className="control-transition mt-6 inline-flex rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          Track an order
        </Link>
      </div>
    );
  }

  const paid = order.payment !== "pending";
  const sendOnWhatsApp = () =>
    dispatchWhatsApp(
      [
        `Namaste Telanganam. I placed order ${order.number} (${formatInr(order.total)}).`,
        ...order.items.map((i) => `• ${i.name} (${i.variantLabel}) × ${i.qty}`),
        `Name: ${order.customer.name}, ${order.customer.phone}`,
        ...(order.receipt ? [`Track: ${trackingLink(order.receipt)}`] : []),
        paid ? "Payment done online." : "Please send the UPI payment link.",
      ].join("\n"),
    );

  // A link that opens this order on any phone or computer
  const link = order.receipt ? trackingLink(order.receipt) : "";
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("Tracking link copied.");
    } catch {
      setCopied("Open Track this order and copy the link from the address bar.");
    }
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      <header className="relative">
        {isNew ? (
          <span aria-hidden="true" className="juice-burst">
            {[[-70, -30], [-40, -55], [0, -64], [44, -52], [72, -24], [60, 30], [-56, 34], [14, 46]].map(([x, y]) => (
              <i key={`${x},${y}`} style={{ "--x": `${x}px`, "--y": `${y}px` } as React.CSSProperties} />
            ))}
          </span>
        ) : null}
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
          {isNew ? "Thank you, your order is placed" : "Your order"}
        </h1>
        {isNew && !paid ? (
          <p className="mt-3 max-w-[60ch] text-[var(--text-muted)] leading-relaxed">
            Keep your order number to track it. We&apos;ll confirm the order on WhatsApp or a call to {order.customer.phone}.
          </p>
        ) : null}

        <PaymentPanel order={order} autoPay={autoPay && isNew} />

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={sendOnWhatsApp} className={`${BTN} bg-[var(--semantic-positive)] text-white hover:bg-[var(--semantic-positive-hover)]`}>
            <MessageIcon className="w-4 h-4" /> Send order on WhatsApp
          </button>
          <Link href={order.receipt ? `/track?r=${order.receipt}` : `/track?no=${encodeURIComponent(order.number)}`} className={OUTLINE}>
            Track this order
          </Link>
          {link ? (
            <button type="button" onClick={copyLink} className={OUTLINE}>
              Copy tracking link
            </button>
          ) : null}
          <button type="button" onClick={() => window.print()} className={OUTLINE}>
            Print summary
          </button>
          <Link href="/shop" className="control-transition inline-flex rounded-lg px-5 py-3 text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]">
            Continue shopping
          </Link>
        </div>
        {copied ? (
          <p role="status" className="mt-3 text-sm text-[var(--text-secondary)]">{copied}</p>
        ) : null}
        {isNew ? (
          <p className="mt-3 max-w-[60ch] text-sm text-[var(--text-muted)]">
            {link
              ? "Your tracking link opens this order on any phone or computer. It is also in the WhatsApp message."
              : "Track this order from this device with your order number and mobile number."}
          </p>
        ) : null}
      </header>
      <OrderView order={order} />
    </div>
  );
}

/* Payment: a Pay now button that opens Razorpay when online payment is on
   (started on its own straight after checkout), with success and failure
   messages; otherwise the UPI-link note. */
function PaymentPanel({ order, autoPay }: { order: Order; autoPay: boolean }) {
  const online = useOnlinePayment();
  const [result, setResult] = useState<PayResult | null>(null);
  const [paying, setPaying] = useState(false);
  const started = useRef(false);

  const pay = async () => {
    if (paying) return;
    setPaying(true);
    setResult(null);
    const r = await payOrder(order);
    if (r.status === "paid") markPaid(order.number, `Razorpay ${r.paymentId}`);
    setResult(r);
    setPaying(false);
  };

  // Straight from checkout: open the payment window without another tap
  useEffect(() => {
    if (!autoPay || !online?.enabled || order.payment !== "pending" || started.current) return;
    started.current = true;
    void pay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPay, online?.enabled, order.payment]);

  if (order.payment === "paid" || order.payment === "refund-due" || order.payment === "refunded") {
    return (
      <div role="status" className="mt-5 flex max-w-[60ch] items-start gap-3 rounded-lg bg-[var(--surface-subtle)] px-4 py-3 text-sm">
        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--semantic-positive)] text-white">
          <CheckIcon className="w-3.5 h-3.5" />
        </span>
        <div>
          <p className="font-medium text-[var(--text-primary)]">
            {order.payment === "paid" ? `Payment of ${formatInr(order.total)} received. Thank you!` : "Payment received; a refund is being processed."}
          </p>
          {order.payment === "paid" ? (
            <p className="mt-0.5 text-[var(--text-muted)]">We&apos;ll pack your order and send the courier details. Your GST invoice is below.</p>
          ) : null}
        </div>
      </div>
    );
  }

  if (!online?.enabled) {
    return (
      <p className="mt-5 max-w-[60ch] rounded-lg bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--text-secondary)] leading-relaxed">
        Our team confirms the order and sends a UPI payment link on WhatsApp. Unpaid orders are cancelled after{" "}
        {SITE_CONFIG.paymentWindowHours} hours.
      </p>
    );
  }

  const failed = result && result.status !== "paid" && result.status !== "dismissed";
  return (
    <div className={`mt-5 max-w-[60ch] rounded-lg px-4 py-4 text-sm ${failed ? "bg-[var(--accent-tint)]" : "bg-[var(--surface-subtle)]"}`}>
      {result?.status === "failed" ? (
        <p role="alert" className="font-medium text-[var(--text-primary)]">
          Your payment didn&apos;t go through: {result.reason}
        </p>
      ) : result?.status === "unavailable" ? (
        <p role="alert" className="font-medium text-[var(--text-primary)]">
          Online payment isn&apos;t available for this order right now. {result.reason}
        </p>
      ) : result?.status === "dismissed" ? (
        <p role="status" className="font-medium text-[var(--text-primary)]">Payment not completed yet.</p>
      ) : (
        <p className="font-medium text-[var(--text-primary)]">Pay {formatInr(order.total)} to confirm your order.</p>
      )}
      <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
        {result?.status === "unavailable"
          ? "Our team will send a UPI payment link on WhatsApp instead."
          : `UPI, cards and net banking, in a secure Razorpay window. Unpaid orders are cancelled after ${SITE_CONFIG.paymentWindowHours} hours.`}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        {result?.status !== "unavailable" ? (
          <button type="button" onClick={pay} disabled={paying} className={`${BTN} bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-60`}>
            {paying ? "Opening payment…" : result ? "Try again" : `Pay now · ${formatInr(order.total)}`}
          </button>
        ) : null}
        {result ? (
          <span className="self-center text-[var(--text-muted)]">or ask for a UPI link on WhatsApp below.</span>
        ) : null}
      </div>
    </div>
  );
}
