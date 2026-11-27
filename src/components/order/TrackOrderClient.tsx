"use client";

import React, { useState } from "react";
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

  // Re-read on every change so staff updates show straight away
  const order = looked
    ? findOrderForCustomer(state, looked.number, looked.phone)
    : undefined;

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
        "No order matches that number and mobile. Check both, or message us on WhatsApp.",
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
          <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
            ఆర్డర్ ట్రాక్
          </span>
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

      {order ? (
        <div className="space-y-6">
          <OrderView order={order} />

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
          ) : order.returnRequest ? (
            <p className="max-w-[860px] rounded-lg bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)]">
              Return requested. Our team will call you to arrange the pickup.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
