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

type LinkState =
  | { status: "none" }
  | { status: "loading" }
  | { status: "ok"; order: Order; issuedAt: string }
  | { status: "error"; error: string };

const INPUT =
  "h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]";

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

      <form onSubmit={handleTrack} noValidate className="rounded-xl surface-card p-6 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end max-w-[860px]">
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Order number
          <input value={number} onChange={(e) => setNumber(e.target.value.toUpperCase())} placeholder="TLG-251127-001ABC" className={`${INPUT} font-mono`} />
        </label>
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Mobile number
          <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98xxxxxxxx" className={INPUT} />
        </label>
        <button type="submit" className="control-transition h-11 rounded-lg bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer">
          Track
        </button>
        {error ? (
          <p role="alert" className="sm:col-span-3 text-sm font-medium text-[var(--accent-text)]">{error}</p>
        ) : null}
      </form>

      {linked.status === "loading" && !order ? (
        <p role="status" className="text-sm text-[var(--text-muted)]">Opening your order…</p>
      ) : null}
      {linked.status === "error" && !order ? (
        <p role="alert" className="max-w-[860px] text-sm font-medium text-[var(--accent-text)]">{linked.error}</p>
      ) : null}
      {linkedOnly ? (
        <div className="space-y-6">
          <p role="status" className="max-w-[860px] rounded-lg bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--text-secondary)]">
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
            <div className="rounded-xl surface-card p-6 max-w-[860px]">
              <h2 className="font-medium text-[var(--text-primary)]">Cancel this order</h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                You can cancel until it ships. Anything already paid is refunded to the same account.
              </p>
              {confirmCancel ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={() => { cancelOrder(order.number, "customer"); setConfirmCancel(false); }} className="control-transition h-10 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer">
                    Yes, cancel the order
                  </button>
                  <button type="button" onClick={() => setConfirmCancel(false)} className="control-transition h-10 rounded-lg border border-[var(--border-strong)] px-5 text-sm font-medium text-[var(--text-primary)] cursor-pointer">
                    Keep it
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmCancel(true)} className="control-transition mt-4 h-10 rounded-lg border border-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-tint)] cursor-pointer">
                  Cancel order
                </button>
              )}
            </div>
          ) : null}

          {canRequestReturn(order) ? (
            <div className="rounded-xl surface-card p-6 max-w-[860px]">
              <h2 className="font-medium text-[var(--text-primary)]">Return a handloom item</h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Handlooms can be returned unused within {SITE_CONFIG.returnWindowDays} days of delivery. Food items can&apos;t be returned.
              </p>
              {showReturn ? (
                <div className="mt-4 grid gap-3">
                  <textarea rows={2} value={returnReason} onChange={(e) => setReturnReason(e.target.value)} placeholder="What's wrong with it?" className={`${INPUT} h-auto py-3`} />
                  <button type="button" onClick={() => { requestReturn(order.number, returnReason); setShowReturn(false); }} className="control-transition h-10 w-fit rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer">
                    Send return request
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setShowReturn(true)} className="control-transition mt-4 h-10 rounded-lg border border-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-tint)] cursor-pointer">
                  Request a return
                </button>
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
    <div className="rounded-xl surface-card p-6 max-w-[860px]">
      <h2 className="font-medium text-[var(--text-primary)]">Review what you bought</h2>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        Your review helps other families choose. It appears on the product page, marked Verified buyer, once our team
        has checked it.
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {products.map((i) => (
          <li key={i.productId}>
            <a
              href={`/review?r=${token}&p=${encodeURIComponent(i.productId)}`}
              className="control-transition inline-flex min-h-11 items-center rounded-lg border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
            >
              Write a review: {i.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
