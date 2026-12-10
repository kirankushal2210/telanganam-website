"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store/store";
import {
  canCancel,
  canRequestReturn,
  cancelOrder,
  findOrderForCustomer,
  requestReturn,
} from "@/lib/store/orders";
import { OrderView } from "@/components/order/OrderView";
import { normalisePhone } from "@/lib/validate";
import { SITE_CONFIG } from "@/data/config";
import { openReceipt, orderFromReceipt } from "@/lib/receipt";
import { formatDateTime } from "@/lib/store/dates";
import type { Order } from "@/lib/store/types";
import { Button, buttonClasses } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { AlertIcon } from "@/components/brand/Icons";

type LinkState =
  | { status: "none" }
  | { status: "loading" }
  | { status: "ok"; order: Order; issuedAt: string }
  | { status: "error"; error: string };

// Fields: 48px, 16px text (.ui-field in globals.css)
const INPUT = "ui-field";
const LABEL = "grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]";

export function TrackOrderClient() {
  const params = useSearchParams();
  const state = useStore();
  const [number, setNumber] = useState(params.get("no") ?? "");
  const [phone, setPhone] = useState("");
  const [looked, setLooked] = useState<{ number: string; phone: string } | null>(null);
  const [error, setError] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [returnReason, setReturnReason] = useState("");
  const [showReturn, setShowReturn] = useState(false);

  // A tracking link (?r=…) opens the order on any device: the server unseals
  // it and the page shows the order as it was placed
  const token = params.get("r") ?? "";
  const [linked, setLinked] = useState<LinkState>(() => (token ? { status: "loading" } : { status: "none" }));
  useEffect(() => {
    if (!token) return;
    let live = true;
    openReceipt(token).then((res) => {
      if (!live) return;
      setLinked(
        res.ok
          ? { status: "ok", order: orderFromReceipt(res.receipt, token), issuedAt: res.receipt.issuedAt }
          : { status: "error", error: res.error },
      );
    });
    return () => {
      live = false;
    };
  }, [token]);
  // The same order on this device has the latest status, so it wins
  const linkedLocal =
    linked.status === "ok" ? state.orders.find((o) => o.number === linked.order.number) : undefined;

  // Re-read on every change so staff updates show straight away
  const order = looked
    ? findOrderForCustomer(state, looked.number, looked.phone)
    : linkedLocal;
  const linkedOnly = !order && linked.status === "ok" ? linked.order : undefined;

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const p = normalisePhone(phone);
    if (!number.trim() || !p) {
      setError("Enter your order number and the 10-digit mobile number used at checkout.");
      return;
    }
    if (!findOrderForCustomer(state, number, p)) {
      setLooked(null);
      setError(
        "No order with that number and mobile on this device. Orders open here on the phone or computer they were placed from; on any other device, open the tracking link from your confirmation page or WhatsApp message, or message us on WhatsApp.",
      );
      return;
    }
    setError("");
    setLooked({ number: number.trim(), phone: p });
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      <header>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            Track your order
          </h1>
        </div>
        <p className="mt-3 text-[var(--text-muted)]">
          Your order number is on the confirmation page and in our WhatsApp message.
        </p>
      </header>

      <form onSubmit={handleTrack} noValidate className="rounded-[var(--radius-card)] surface-card p-5 sm:p-6 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end max-w-[860px]">
        <label className={LABEL}>
          Order number
          <input value={number} onChange={(e) => setNumber(e.target.value.toUpperCase())} placeholder="TLG-251127-001ABC" aria-invalid={error ? true : undefined} className={`${INPUT} font-mono`} />
        </label>
        <label className={LABEL}>
          Mobile number
          <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98xxxxxxxx" aria-invalid={error ? true : undefined} className={INPUT} />
        </label>
        <Button type="submit" variant="primary" size="md">
          Track order
        </Button>
        {error ? (
          <p role="alert" className="sm:col-span-3">
            <FieldError>{error}</FieldError>
          </p>
        ) : null}
      </form>

      {linked.status === "loading" && !order ? (
        <p role="status" className="text-sm text-[var(--text-muted)]">Opening your order…</p>
      ) : null}
      {linked.status === "error" && !order ? (
        <p role="alert" className="max-w-[860px] flex items-start gap-2 text-[15px] font-medium text-[var(--semantic-error)]">
          <AlertIcon className="mt-0.5 w-5 h-5 shrink-0" />
          <span>{linked.error}</span>
        </p>
      ) : null}
      {linkedOnly ? (
        <div className="space-y-6">
          <p role="status" className="max-w-[860px] rounded-[var(--radius-card)] bg-[var(--surface)] px-4 py-3 text-[15px] text-[var(--text-secondary)]">
            This is your order as it was placed on {formatDateTime(linkedOnly.createdAt)}, opened from your tracking
            link. For the latest status, or to cancel or change it, message us on WhatsApp with order number{" "}
            <span className="font-mono">{linkedOnly.number}</span>.
          </p>
          <OrderView order={linkedOnly} />
          <ReviewLinks order={linkedOnly} token={token} />
        </div>
      ) : null}

      {order ? (
        <div className="space-y-6">
          <OrderView order={order} />
          {order.receipt ? <ReviewLinks order={order} token={order.receipt} /> : null}

          {canCancel(order) ? (
            <div className="rounded-[var(--radius-card)] surface-card p-5 sm:p-6 max-w-[860px]">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Cancel this order</h2>
              <p className="mt-1 text-[15px] text-[var(--text-muted)]">
                You can cancel until it ships. Anything already paid is refunded to the same account.
              </p>
              {confirmCancel ? (
                // Cancelling can't be undone, so it asks once; the two answers
                // name what they do, and keeping the order is the safe default
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button variant="danger" size="md" onClick={() => { cancelOrder(order.number, "customer"); setConfirmCancel(false); }}>
                    Yes, cancel order
                  </Button>
                  <Button variant="secondary" size="md" onClick={() => setConfirmCancel(false)}>
                    Keep my order
                  </Button>
                </div>
              ) : (
                <Button variant="danger" size="md" onClick={() => setConfirmCancel(true)} className="mt-4">
                  Cancel order
                </Button>
              )}
            </div>
          ) : null}

          {canRequestReturn(order) ? (
            <div className="rounded-[var(--radius-card)] surface-card p-5 sm:p-6 max-w-[860px]">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Return a handloom item</h2>
              <p className="mt-1 text-[15px] text-[var(--text-muted)]">
                Handlooms can be returned unused within {SITE_CONFIG.returnWindowDays} days of delivery. Food items can&apos;t be returned.
              </p>
              {showReturn ? (
                <div className="mt-4 grid gap-3">
                  <textarea rows={2} value={returnReason} onChange={(e) => setReturnReason(e.target.value)} placeholder="What's wrong with it?" aria-label="What's wrong with it?" className={INPUT} />
                  <Button variant="primary" size="md" onClick={() => { requestReturn(order.number, returnReason); setShowReturn(false); }} className="w-fit">
                    Send return request
                  </Button>
                </div>
              ) : (
                <Button variant="secondary" size="md" onClick={() => setShowReturn(true)} className="mt-4">
                  Request a return
                </Button>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

// One "Write a review" button per product in the order; the order's sealed
// link travels with it so the server knows the reviewer bought it
function ReviewLinks({ order, token }: { order: Order; token: string }) {
  if (order.status === "cancelled") return null;
  const seen = new Set<string>();
  const products = order.items.filter((i) => (seen.has(i.productId) ? false : (seen.add(i.productId), true)));
  return (
    <div className="rounded-[var(--radius-card)] surface-card p-5 sm:p-6 max-w-[860px]">
      <h2 className="text-lg font-semibold text-[var(--text-primary)]">Review what you bought</h2>
      <p className="mt-1 text-[15px] text-[var(--text-muted)]">
        Your review helps other families choose. It appears on the product page, marked Verified buyer, once our team
        has checked it.
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {products.map((i) => (
          <li key={i.productId}>
            <a
              href={`/review?r=${token}&p=${encodeURIComponent(i.productId)}`}
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              Review {i.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
