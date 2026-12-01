"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store/store";
import { findOrder } from "@/lib/store/orders";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/format";
import { OrderView } from "@/components/order/OrderView";
import { MessageIcon } from "@/components/brand/Icons";
import { trackingLink } from "@/lib/receipt";

export function OrderConfirmedClient() {
  const params = useSearchParams();
  const number = params.get("no") ?? "";
  const isNew = params.get("new") === "1";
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

  const sendOnWhatsApp = () =>
    dispatchWhatsApp(
      [
        `Namaste Telanganam. I placed order ${order.number} (${formatInr(order.total)}).`,
        ...order.items.map((i) => `• ${i.name} (${i.variantLabel}) × ${i.qty}`),
        `Name: ${order.customer.name}, ${order.customer.phone}`,
        ...(order.receipt ? [`Track: ${trackingLink(order.receipt)}`] : []),
        "Please send the UPI payment link.",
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
      <header>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
          {isNew ? "Thank you, your order is placed" : "Your order"}
        </h1>
        {isNew ? (
          <p className="mt-3 max-w-[60ch] text-[var(--text-muted)] leading-relaxed">
            We&apos;ll confirm it on WhatsApp or a call to {order.customer.phone}{" "}
            and send a UPI payment link. Keep your order number to track it.
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={sendOnWhatsApp} className="control-transition inline-flex items-center gap-2 rounded-lg bg-[var(--semantic-positive)] px-5 py-3 text-sm font-medium text-white hover:bg-[var(--semantic-positive-hover)] cursor-pointer">
            <MessageIcon className="w-4 h-4" /> Send order on WhatsApp
          </button>
          <Link href={order.receipt ? `/track?r=${order.receipt}` : `/track?no=${encodeURIComponent(order.number)}`} className="control-transition inline-flex rounded-lg border border-[var(--border-strong)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]">
            Track this order
          </Link>
          {link ? (
            <button type="button" onClick={copyLink} className="control-transition inline-flex rounded-lg border border-[var(--border-strong)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer">
              Copy tracking link
            </button>
          ) : null}
          <button type="button" onClick={() => window.print()} className="control-transition inline-flex rounded-lg border border-[var(--border-strong)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer">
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
