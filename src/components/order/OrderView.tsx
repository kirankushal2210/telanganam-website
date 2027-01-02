"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Order, OrderStatus } from "@/lib/store/types";
import { RETURN_LABEL, STATUS_LABEL, findOrder, paymentDeadline, returnStatus } from "@/lib/store/orders";
import { useStore } from "@/lib/store/store";
import { useOnlinePayment } from "@/lib/payments/client";
import { formatInr, formatInrPaise } from "@/lib/format";
import { countryName } from "@/lib/international";
import { shippingToBeConfirmed } from "@/lib/pricing";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { SITE_CONFIG } from "@/data/config";
import { formatDateTime } from "@/lib/store/dates";
import { Notice } from "@/components/ui/Notice";
import { ButtonLink } from "@/components/ui/Button";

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
      <Notice tone="info">
        <span className="font-medium">This order was cancelled.</span>
      </Notice>
    );
  }
  const reached = STEPS.indexOf(order.status);
  // Drawn like CheckoutSteps: ink dots joined by hairlines (spec §11)
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[15px]" aria-label="Order progress">
      {STEPS.map((step, i) => {
        const done = i <= reached;
        return (
          <li key={step} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true" className="h-px w-5 bg-[var(--border-strong)]" /> : null}
            <span
              aria-current={i === reached ? "step" : undefined}
              className={`inline-flex items-center gap-1.5 ${
                i === reached ? "font-semibold text-[var(--text-primary)]" : done ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid h-6 w-6 place-items-center rounded-full text-[13px] tabular-nums ${
                  done ? "bg-[var(--ink)] text-[var(--on-ink)]" : "border border-[var(--border-strong)]"
                }`}
              >
                {i < reached ? "✓" : i + 1}
              </span>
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
  const online = useOnlinePayment()?.enabled;
  const state = useStore();
  const pathname = usePathname();
  // The order page has the Pay button itself, and only knows orders placed
  // on this device
  const payHere = online && !order.payBy && pathname !== "/order" && state.ready && Boolean(findOrder(state, order.number));
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <section className="lg:col-span-7 rounded-[var(--radius-card)] surface-card p-5 sm:p-6 space-y-6">
        <div>
          <p className="text-sm font-medium text-[var(--text-muted)]">Order number</p>
          <p className="font-mono text-lg font-medium text-[var(--text-primary)] select-all">{order.number}</p>
          <p className="text-sm text-[var(--text-muted)]">Placed {formatDateTime(order.createdAt)}</p>
        </div>

        <OrderProgress order={order} />

        {order.status === "placed" && order.payment === "pending" && !order.payBy ? (
          <Notice tone="info">
            Awaiting payment. Please pay {online ? "" : "the UPI link we send on WhatsApp "}by{" "}
            <b>{formatDateTime(paymentDeadline(order).toISOString())}</b>; unpaid orders are
            cancelled after {SITE_CONFIG.paymentWindowHours} hours.
            {payHere ? (
              <>
                {" "}
                <Link href={`/order?no=${encodeURIComponent(order.number)}`} className="font-medium underline underline-offset-4">
                  Pay {formatInr(order.total)} now
                </Link>
              </>
            ) : null}
          </Notice>
        ) : null}

        {order.returnRequest ? (
          <Notice tone="info">
            {RETURN_LABEL[returnStatus(order)!]}
            {returnStatus(order) === "rejected" && order.returnRequest.note ? `: ${order.returnRequest.note}` : "."}
            {returnStatus(order) === "received" && order.payment !== "paid" ? " Your refund is on its way." : ""}
          </Notice>
        ) : null}

        {order.status === "shipped" || order.status === "delivered" ? (
          <p className="text-[15px] text-[var(--text-primary)]">
            {order.courier ? (
              <>
                Sent with <b>{order.courier}</b>
              </>
            ) : (
              "Courier details coming soon"
            )}
            {order.awb ? (
              <>
                {" "}· Tracking number <span className="font-mono select-all">{order.awb}</span>
              </>
            ) : null}
          </p>
        ) : null}

        <ul className="divide-y divide-[var(--border)]">
          {order.items.map((item) => (
            <li key={item.variantId} className="py-3 flex gap-3 items-center">
              <div className="relative w-14 h-14 rounded-[var(--radius-button)] overflow-hidden bg-[var(--surface-subtle)] shrink-0">
                <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/shop/${item.slug}`} className="text-[15px] font-medium text-[var(--text-primary)] underline-offset-4 hover:underline focus-visible:underline">
                  {item.name}
                </Link>
                <p className="text-sm text-[var(--text-muted)] tabular-nums">
                  {item.variantLabel} × {item.qty}
                </p>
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
          <div className="flex justify-between items-baseline pt-2 border-t border-[var(--border)]"><dt className="font-medium">Total</dt><dd className="font-sans text-xl font-medium tabular-nums">{formatInr(order.total)} <ApproxPrice amount={order.total} /></dd></div>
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

      <aside className="lg:col-span-5 min-w-0 [overflow-wrap:anywhere] rounded-[var(--radius-card)] surface-card p-5 sm:p-6 space-y-4 text-[15px]">
        <div>
          <h2 className="type-sub text-[var(--text-primary)]">Payment</h2>
          <p className="mt-1 text-[var(--text-muted)]">
            {order.status === "cancelled" && order.payment === "pending"
              ? "Nothing to pay. If you already paid, it is refunded to the same account."
              : order.payment === "pending" && order.payBy === "cod"
                ? `Cash on delivery: ${formatInr(order.total)} to pay when it arrives`
                : order.payment === "pending" && order.payBy === "online"
                ? "Waiting for your bank to confirm"
                : order.payment === "pending" && online
                ? "Awaiting payment"
                : PAYMENT_LABEL[order.payment]}
          </p>
          {order.status !== "cancelled" ? (
            <div className="mt-1 -ml-1">
              <ButtonLink
                href={order.receipt ? `/invoice?r=${order.receipt}` : `/invoice?no=${encodeURIComponent(order.number)}`}
                variant="quiet"
              >
                {order.payment === "pending" ? "Proforma invoice (PDF)" : "Download GST invoice (PDF)"}
              </ButtonLink>
            </div>
          ) : null}
        </div>
        <div>
          <h2 className="type-sub text-[var(--text-primary)]">Delivering to</h2>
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
            <h2 className="type-sub text-[var(--text-primary)]">Gift note</h2>
            <p className="mt-1 text-[var(--text-muted)]">{order.giftNote}</p>
          </div>
        ) : null}
        <div>
          <h2 className="type-sub text-[var(--text-primary)]">Order updates</h2>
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
