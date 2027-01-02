"use client";

import React from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { useStore } from "@/lib/store/store";
import { STATUS_LABEL } from "@/lib/store/orders";
import { useOrderNews } from "@/lib/store/useOrderNews";
import { formatInr } from "@/lib/format";
import { formatDateTime } from "@/lib/store/dates";

/* The signed-in customer's orders. Until orders live in the database these
   are the orders on this device placed with the same email address; once
   they do, this lists every order of the account from any device. */

const PAYMENT: Record<string, string> = {
  pending: "Awaiting payment",
  paid: "Paid",
  "refund-due": "Refund due",
  refunded: "Refunded",
};

export function MyOrders({ email }: { email: string }) {
  const state = useStore();
  const LINK = "font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]";
  const mine = state.orders
    .filter((o) => o.customer.email.trim().toLowerCase() === email.trim().toLowerCase())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  useOrderNews(state.ready ? mine : []);
  if (!state.ready) return <p className="mt-1 text-sm text-[var(--text-muted)]">Loading your orders…</p>;

  if (mine.length === 0) {
    return (
      <p className="mt-1 text-sm text-[var(--text-muted)] leading-relaxed">
        No orders yet with {email}. Orders you place with this email appear here. For an order placed without it, use{" "}
        <Link href="/track" className={LINK}>order tracking</Link> with its number and your mobile number.
      </p>
    );
  }

  return (
    <ul className="mt-3 divide-y divide-[var(--border)]">
      {mine.map((o) => (
        <li key={o.number} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 text-sm">
          <div className="min-w-0">
            <p className="font-mono font-medium text-[var(--text-primary)]">{o.number}</p>
            <p className="text-[var(--text-muted)]">
              {formatDateTime(o.createdAt)} · {o.items.reduce((n, i) => n + i.qty, 0)} items ·{" "}
              {o.items.map((i) => i.name).slice(0, 2).join(", ")}
              {o.items.length > 2 ? ` +${o.items.length - 2} more` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="tabular-nums font-medium text-[var(--text-primary)]">{formatInr(o.total)}</span>
            <span className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)]">
              {STATUS_LABEL[o.status]}
              {o.status === "cancelled" && o.payment === "pending" ? "" : ` · ${(o.payment === "pending" && o.payBy === "cod" ? "Cash on delivery" : PAYMENT[o.payment]) ?? o.payment}`}
            </span>
            <ButtonLink href={`/order?no=${encodeURIComponent(o.number)}`} variant="quiet" aria-label={`View order ${o.number}`}>
              View order
            </ButtonLink>
            {o.status !== "cancelled" ? (
              <ButtonLink href={`/invoice?no=${encodeURIComponent(o.number)}`} variant="quiet" aria-label={`Invoice for order ${o.number}`}>
                Invoice
              </ButtonLink>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
