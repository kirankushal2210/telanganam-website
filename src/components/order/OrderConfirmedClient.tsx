"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store/store";
import { findOrder, markPaid, paymentDeadline } from "@/lib/store/orders";
import { useOrderNews } from "@/lib/store/useOrderNews";
import { formatDateTime } from "@/lib/store/dates";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/format";
import { OrderView } from "@/components/order/OrderView";
import { MessageIcon } from "@/components/brand/Icons";
import { trackingLink } from "@/lib/receipt";
import { payOrder, useOnlinePayment, type PayResult } from "@/lib/payments/client";
import { SITE_CONFIG } from "@/data/config";
import type { Order } from "@/lib/store/types";
import { Button, ButtonLink } from "@/components/ui/Button";
import { LoadingLine, Notice } from "@/components/ui/Notice";

const COPIED = "Tracking link copied.";

export function OrderConfirmedClient() {
  const params = useSearchParams();
  const number = params.get("no") ?? "";
  const isNew = params.get("new") === "1";
  const state = useStore();
  const { dispatchWhatsApp } = useCart();
  const order = state.ready ? findOrder(state, number) : undefined;
  useOrderNews([order]);
  const [copied, setCopied] = useState("");
  // When a payment is still due, Pay is the one primary button on the page
  const online = useOnlinePayment();

  if (!state.ready) {
    return (
      <div className="container-page min-h-[60vh] py-16">
        <LoadingLine>Loading your order…</LoadingLine>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-page py-12 sm:py-16">
        <div className="empty-panel mx-auto max-w-[720px]">
          <h1 className="type-panel text-[var(--text-primary)]">We couldn&apos;t find that order on this device</h1>
          <p className="mt-2 text-base text-[var(--text-muted)]">
            Open the tracking link from your confirmation or our WhatsApp message. Or track with your order number on the
            device you ordered from.
          </p>
          <ButtonLink href="/track" variant="primary" size="md" className="mt-6">
            Track an order
          </ButtonLink>
        </div>
      </div>
    );
  }

  const paid = order.payment !== "pending";
  const cod = order.payBy === "cod" && order.status !== "cancelled";
  // Paid online, but our server has not confirmed it yet
  const checking = order.payBy === "online" && !paid && order.status !== "cancelled";
  const mustPay = !paid && !order.payBy;
  const sendOnWhatsApp = () =>
    dispatchWhatsApp(
      [
        `Namaste Telangaanam. I placed order ${order.number} (${formatInr(order.total)}).`,
        ...order.items.map((i) => `• ${i.name} (${i.variantLabel}) × ${i.qty}`),
        `Name: ${order.customer.name}, ${order.customer.phone}`,
        ...(order.receipt ? [`Track: ${trackingLink(order.receipt)}`] : []),
        paid ? "Payment done online." : cod ? "Cash on delivery." : checking ? "I have paid online." : online?.enabled ? "Payment is not done yet." : "Please send the UPI payment link.",
      ].join("\n"),
    );

  // A link that opens this order on any phone or computer
  const link = order.receipt ? trackingLink(order.receipt) : "";
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(COPIED);
    } catch {
      setCopied("Open Track this order and copy the link from the address bar.");
    }
  };

  return (
    <div className="container-page py-12 sm:py-16 space-y-8">
      <header className="relative max-w-[720px]">
        {isNew ? (
          <span aria-hidden="true" className="juice-burst">
            {[[-70, -30], [-40, -55], [0, -64], [44, -52], [72, -24], [60, 30], [-56, 34], [14, 46]].map(([x, y]) => (
              <i key={`${x},${y}`} style={{ "--x": `${x}px`, "--y": `${y}px` } as React.CSSProperties} />
            ))}
          </span>
        ) : null}
        <h1 className="type-commerce-h1 text-[var(--text-primary)]">
          {!isNew ? "Your order" : checking ? "We're checking your payment" : "Thank you, your order is placed"}
        </h1>
        {/* The thing to keep goes first (OC-2): large and selectable */}
        <p className="mt-3 text-[1.375rem] sm:text-2xl font-medium text-[var(--text-primary)]">
          Order <span className="font-mono select-all">{order.number}</span>
        </p>
        {isNew && mustPay && !online?.enabled ? (
          <p className="mt-3 measure text-[var(--text-muted)] leading-relaxed">
            What happens next: our team confirms your order on WhatsApp or a call to {order.customer.phone}, then sends a
            UPI payment link. Please pay by {formatDateTime(paymentDeadline(order).toISOString())}. Unpaid orders are
            cancelled after {SITE_CONFIG.paymentWindowHours} hours.
          </p>
        ) : null}

        {cod && !paid ? (
          <Notice tone="success" role="status" className="mt-5">
            <p className="font-medium text-[var(--text-primary)]">Cash on delivery: please keep {formatInr(order.total)} ready.</p>
            <p className="mt-0.5 text-[var(--text-muted)]">We&apos;ll pack your order and send the courier details.</p>
          </Notice>
        ) : checking ? (
          <Notice tone="info" role="status" className="mt-5">
            <p className="font-medium text-[var(--text-primary)]">Please don&apos;t pay again.</p>
            <p className="mt-0.5">Your bank is taking longer than usual to confirm. Refresh this page in a few minutes. If it still isn&apos;t confirmed, send us your order number.</p>
          </Notice>
        ) : (
          <PaymentPanel order={order} merged={isNew} />
        )}

        {/* Next steps: tracking (the main one), WhatsApp, then the small ones */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ButtonLink
            href={order.receipt ? `/track?r=${order.receipt}` : `/track?no=${encodeURIComponent(order.number)}`}
            variant={!mustPay || !online?.enabled ? "primary" : "secondary"}
            size="md"
          >
            Track this order
          </ButtonLink>
          <Button variant="whatsapp" size="md" onClick={sendOnWhatsApp} icon={<MessageIcon className="w-5 h-5" />}>
            Send order details on WhatsApp
          </Button>
          {link ? (
            <Button variant="secondary" size="md" onClick={copyLink} success={copied === COPIED} successLabel="Link copied">
              Copy tracking link
            </Button>
          ) : null}
          <Button variant="quiet" onClick={() => window.print()}>
            Print this order
          </Button>
          <ButtonLink href="/shop" variant="quiet">
            Keep shopping
          </ButtonLink>
        </div>
        {copied ? (
          <p role="status" className="mt-3 text-[15px] text-[var(--text-muted)]">{copied}</p>
        ) : null}
        {isNew ? (
          link ? (
            <p className="mt-3 measure text-[15px] text-[var(--text-muted)]">
              Keep this link. It opens your order on any phone or computer, and you&apos;ll need it to leave a review.
              It&apos;s also in the WhatsApp message.
            </p>
          ) : (
            <Notice tone="info" className="mt-4">
              Tracking works on this device only. Note your order number: <span className="font-mono">{order.number}</span>.
            </Notice>
          )
        ) : null}
      </header>
      <OrderView order={order} />
    </div>
  );
}

/* Payment: a Pay ₹total button that opens Razorpay when online payment is on
   with success and failure messages; otherwise the UPI-link note. Only orders
   placed before checkout had its own payment page still need to pay here. */
function PaymentPanel({ order, merged }: { order: Order; merged: boolean }) {
  const online = useOnlinePayment();
  const [result, setResult] = useState<PayResult | null>(null);
  const [paying, setPaying] = useState(false);

  const pay = async () => {
    if (paying) return;
    setPaying(true);
    setResult(null);
    const r = await payOrder(order);
    if (r.status === "paid") markPaid(order.number, `Razorpay ${r.paymentId}`);
    setResult(r);
    setPaying(false);
  };

  if (order.payment === "paid" || order.payment === "refund-due" || order.payment === "refunded") {
    return (
      <Notice tone="success" role="status" className="mt-5">
        <p className="font-medium text-[var(--text-primary)]">
          {order.payment === "paid" ? `Payment of ${formatInr(order.total)} received. Thank you!` : "Payment received; a refund is being processed."}
        </p>
        {order.payment === "paid" ? (
          <p className="mt-0.5 text-[var(--text-muted)]">We&apos;ll pack your order and send the courier details. Your GST invoice is below.</p>
        ) : null}
      </Notice>
    );
  }

  if (!online?.enabled) {
    // A new order already says this in "What happens next" (OC-3)
    if (merged) return null;
    return (
      <Notice tone="info" className="mt-5">
        Our team confirms the order and sends a UPI payment link on WhatsApp. Please pay by{" "}
        {formatDateTime(paymentDeadline(order).toISOString())}. Unpaid orders are cancelled after{" "}
        {SITE_CONFIG.paymentWindowHours} hours.
      </Notice>
    );
  }

  const deadline = formatDateTime(paymentDeadline(order).toISOString());
  const failed = result?.status === "failed";
  return (
    <div className={`ui-notice mt-5 block py-4 ${failed ? "ui-notice--accent" : ""}`}>
      {result?.status === "failed" ? (
        <div role="alert">
          <p className="font-medium">Your payment didn&apos;t go through.</p>
          <p className="mt-0.5 font-normal">{result.reason}</p>
        </div>
      ) : result?.status === "unavailable" ? (
        <p role="alert" className="font-medium text-[var(--text-primary)]">
          Online payment isn&apos;t available for this order right now. {result.reason}
        </p>
      ) : result?.status === "unconfirmed" ? (
        <p role="status" className="font-medium text-[var(--text-primary)]">
          We&apos;re checking your payment. Please don&apos;t pay again; refresh this page in a few minutes.
        </p>
      ) : result?.status === "dismissed" ? (
        <p role="status" className="font-medium text-[var(--text-primary)]">
          Payment not completed yet. Pay by {deadline} to keep your order.
        </p>
      ) : (
        <p className="font-medium text-[var(--text-primary)]">Pay {formatInr(order.total)} to confirm your order.</p>
      )}
      <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
        {result?.status === "unavailable"
          ? "Our team will send a UPI payment link on WhatsApp instead."
          : `Pay by UPI, debit card, credit card or net banking in a secure Razorpay window. Please pay by ${deadline}. Unpaid orders are cancelled after ${SITE_CONFIG.paymentWindowHours} hours.`}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        {result?.status !== "unavailable" ? (
          <Button variant="primary" size="lg" onClick={pay} loading={paying} loadingLabel="Opening secure payment…">
            {result ? `Try again · ${formatInr(order.total)}` : `Pay ${formatInr(order.total)}`}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
