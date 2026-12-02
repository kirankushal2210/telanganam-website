"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Order, OrderStatus } from "@/lib/store/types";
import { RETURN_LABEL, STATUS_LABEL, paymentDeadline, returnStatus } from "@/lib/store/orders";
import { formatInr, formatInrPaise } from "@/lib/format";
import { countryName } from "@/lib/international";
import { shippingToBeConfirmed } from "@/lib/pricing";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { SITE_CONFIG } from "@/data/config";
import { formatDateTime, formatDay } from "@/lib/store/dates";
import { CheckIcon } from "@/components/brand/Icons";

const STEPS: OrderStatus[] = ["placed", "packed", "shipped", "delivered"];

const PAYMENT_LABEL: Record<Order["payment"], string> = {
  pending: "Awaiting payment: our team will send a UPI link",
  paid: "Paid",
  "refund-due": "Refund being processed",
  refunded: "Refunded",
};

export function OrderProgress({ order }: { order: Order }) {
  if (order.status === "cancelled") {
    return (
      <p className="rounded-lg bg-[var(--surface-subtle)] px-4 py-3 text-sm font-medium text-[var(--text-primary)]">
        This order was cancelled.
      </p>
    );
  }
  const reached = STEPS.indexOf(order.status);
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {STEPS.map((step, i) => {
        const done = i <= reached;
        return (
          <li key={step} className="flex flex-col items-start gap-2">
            <span
              className={`h-1.5 w-full rounded-full ${done ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"}`}
              aria-hidden="true"
            />
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${done ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}
            >
              {done ? <CheckIcon className="w-3 h-3" /> : null}
              {STATUS_LABEL[step]}
              <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderView({ order }: { order: Order }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <section className="lg:col-span-7 rounded-xl surface-card p-6 space-y-6">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Order number</p>
          <p className="font-mono text-lg font-medium text-[var(--text-primary)]">{order.number}</p>
          <p className="text-xs text-[var(--text-muted)]">Placed {formatDateTime(order.createdAt)}</p>
        </div>

        <OrderProgress order={order} />

        {order.status === "placed" && order.payment === "pending" ? (
          <p className="rounded-lg bg-[var(--accent-tint)] px-4 py-3 text-sm text-[var(--text-primary)]">
            Awaiting payment. Please pay the UPI link we send on WhatsApp by{" "}
            <b>{formatDateTime(paymentDeadline(order).toISOString())}</b>; unpaid orders are
            cancelled after {SITE_CONFIG.paymentWindowHours} hours.
          </p>
        ) : null}

        {order.returnRequest ? (
          <p className="rounded-lg bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--text-primary)]">
            {RETURN_LABEL[returnStatus(order)!]}
            {returnStatus(order) === "rejected" && order.returnRequest.note ? `: ${order.returnRequest.note}` : "."}
            {returnStatus(order) === "received" && order.payment !== "paid" ? " Your refund is on its way." : ""}
          </p>
        ) : null}

        {order.status === "shipped" || order.status === "delivered" ? (
          <p className="text-sm text-[var(--text-primary)]">
            Courier: <b>{order.courier || "—"}</b>
            {order.awb ? (
              <>
                {" "}· AWB <span className="font-mono">{order.awb}</span>
              </>
            ) : null}
          </p>
        ) : null}

        <ul className="divide-y divide-[var(--border)]">
          {order.items.map((item) => (
            <li key={item.variantId} className="py-3 flex gap-3 items-center">
              <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[var(--surface-subtle)] shrink-0">
                <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/shop/${item.slug}`} className="text-sm font-medium text-[var(--text-primary)] hover:underline">
                  {item.name}
                </Link>
                <p className="text-xs text-[var(--text-muted)] tabular-nums">
                  {item.variantLabel} × {item.qty}
                </p>
                {item.batches.length > 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    Batch {item.batches.map((b) => `${b.code} (best before ${formatDay(b.bestBefore)})`).join(", ")}
                  </p>
                ) : null}
              </div>
              <span className="text-sm font-medium tabular-nums text-[var(--text-primary)]">
                {formatInr(item.unitPrice * item.qty)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-[var(--border)] pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-[var(--text-muted)]">Subtotal</dt><dd className="tabular-nums">{formatInr(order.subtotal)}</dd></div>
          {order.discount > 0 ? (
            <div className="flex justify-between"><dt className="text-[var(--text-muted)]">Coupon {order.couponCode}</dt><dd className="tabular-nums text-[var(--semantic-positive)]">−{formatInr(order.discount)}</dd></div>
          ) : null}
          <div className="flex justify-between"><dt className="text-[var(--text-muted)]">Delivery</dt><dd className="tabular-nums">{shippingToBeConfirmed(order.customer.zone) && order.shipping === 0 ? "Confirmed on WhatsApp" : order.shipping === 0 ? "Free" : formatInr(order.shipping)}</dd></div>
          <div className="flex justify-between items-baseline pt-2 border-t border-[var(--border)]"><dt className="font-medium">Total</dt><dd className="font-display text-xl font-medium tabular-nums">{formatInr(order.total)} <ApproxPrice amount={order.total} /></dd></div>
          {order.tax?.kind === "export" ? (
            <p className="text-xs text-[var(--text-muted)]">No GST: export of goods (zero-rated). Import duties or taxes in {countryName(order.customer.country)}, if any, are paid by the receiver.</p>
          ) : order.tax ? (
            <div className="flex justify-between text-xs text-[var(--text-muted)]">
              <dt>
                Includes GST{" "}
                {order.tax.kind === "intra"
                  ? `(CGST ${formatInrPaise(order.tax.cgst)} + SGST ${formatInrPaise(order.tax.sgst)})`
                  : "(IGST)"}
              </dt>
              <dd className="tabular-nums">
                {formatInrPaise(Math.round((order.tax.cgst + order.tax.sgst + order.tax.igst) * 100) / 100)}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>

      <aside className="lg:col-span-5 rounded-xl surface-card p-6 space-y-4 text-sm">
        <div>
          <h2 className="font-medium text-[var(--text-primary)]">Payment</h2>
          <p className="mt-1 text-[var(--text-muted)]">{PAYMENT_LABEL[order.payment]}</p>
          {order.status !== "cancelled" ? (
            <p className="mt-2">
              <Link
                href={order.receipt ? `/invoice?r=${order.receipt}` : `/invoice?no=${encodeURIComponent(order.number)}`}
                className="font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
              >
                {order.payment === "pending" ? "Proforma invoice (PDF)" : "Download GST invoice (PDF)"}
              </Link>
            </p>
          ) : null}
        </div>
        <div>
          <h2 className="font-medium text-[var(--text-primary)]">Delivering to</h2>
          <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
            {order.customer.name}
            <br />
            {order.customer.address}
            <br />
            {order.customer.city}{order.customer.state ? `, ${order.customer.state}` : ""} {order.customer.pincode}
            {order.customer.zone === "international" ? (
              <>
                <br />
                {countryName(order.customer.country)}
              </>
            ) : null}
            <br />
            {order.customer.phone}
          </p>
        </div>
        {order.giftNote ? (
          <div>
            <h2 className="font-medium text-[var(--text-primary)]">Gift note</h2>
            <p className="mt-1 text-[var(--text-muted)]">{order.giftNote}</p>
          </div>
        ) : null}
        <div>
          <h2 className="font-medium text-[var(--text-primary)]">Updates</h2>
          <ul className="mt-1 space-y-1 text-[var(--text-muted)]">
            {[...order.history].reverse().map((h, i) => (
              <li key={i}>
                <span className="tabular-nums">{formatDateTime(h.at)}</span> · {h.text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
