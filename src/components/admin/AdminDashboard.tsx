"use client";

import React from "react";
import Link from "next/link";
import { ALL_VARIANTS } from "@/data/skus";
import { availableQty, lowStockLimit, useStore } from "@/lib/store/store";
import { STATUS_LABEL } from "@/lib/store/orders";
import { addDays, daysBetween, formatDateTime, formatDay, istDate } from "@/lib/store/dates";
import { formatInr } from "@/lib/format";
import { Badge, Card, Empty, PageTitle, TD, TH, TableWrap } from "@/components/admin/ui";

function Stat({ label, value, href }: { label: string; value: string; href?: string }) {
  const body = (
    <>
      <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{value}</p>
    </>
  );
  return href ? (
    <Link href={href} className="control-transition rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 hover:border-[var(--accent)]">
      {body}
    </Link>
  ) : (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">{body}</div>
  );
}

export function AdminDashboard() {
  const state = useStore();
  const today = istDate();
  const weekAgo = addDays(today, -6);

  const live = state.orders.filter((o) => o.status !== "cancelled");
  const toConfirm = state.orders.filter((o) => o.status === "placed").length;
  const toShip = state.orders.filter((o) => o.status === "packed").length;
  const weekSales = live
    .filter((o) => istDate(new Date(o.createdAt)) >= weekAgo)
    .reduce((n, o) => n + o.total, 0);
  const newEnquiries = state.enquiries.filter((e) => e.status === "new").length;

  const lowStock = ALL_VARIANTS.map((v) => ({
    ...v,
    available: availableQty(state, v.variant.id) ?? 0,
    limit: lowStockLimit(state, v.variant.id),
  })).filter((v) => v.available <= v.limit);

  const expiring = state.batches
    .filter((b) => b.qty > 0 && daysBetween(today, b.bestBefore) <= 14)
    .sort((a, b) => a.bestBefore.localeCompare(b.bestBefore));

  return (
    <div className="space-y-6">
      <PageTitle title="Dashboard" sub={`Today, ${formatDay(today)}`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Orders to confirm" value={String(toConfirm)} href="/admin/orders?status=placed" />
        <Stat label="Packed, to ship" value={String(toShip)} href="/admin/orders?status=packed" />
        <Stat label="New enquiries" value={String(newEnquiries)} href="/admin/enquiries" />
        <Stat label="Sales, last 7 days" value={formatInr(weekSales)} href="/admin/reports" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-medium">Low stock</h2>
            <Link href="/admin/stock" className="text-sm underline underline-offset-4">Stock & batches</Link>
          </div>
          {lowStock.length === 0 ? (
            <Empty>Everything is above its low-stock limit.</Empty>
          ) : (
            <ul className="divide-y divide-[var(--border)] text-sm">
              {lowStock.map((v) => (
                <li key={v.variant.id} className="py-2 flex justify-between gap-3">
                  <span>{v.product.name} · {v.variant.label}</span>
                  <Badge tone={v.available === 0 ? "warn" : "neutral"}>
                    {v.available === 0 ? "Sold out" : `${v.available} left`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-medium">Batches expiring within 14 days</h2>
            <Link href="/admin/stock" className="text-sm underline underline-offset-4">Manage</Link>
          </div>
          {expiring.length === 0 ? (
            <Empty>No food batch expires in the next 14 days.</Empty>
          ) : (
            <ul className="divide-y divide-[var(--border)] text-sm">
              {expiring.map((b) => {
                const ref = ALL_VARIANTS.find((v) => v.variant.id === b.variantId);
                const days = daysBetween(today, b.bestBefore);
                return (
                  <li key={b.id} className="py-2 flex justify-between gap-3">
                    <span>
                      {ref?.product.name} · {ref?.variant.label} · <span className="font-mono">{b.code}</span> · {b.qty} packs
                    </span>
                    <Badge tone="warn">{days < 0 ? "Expired" : days === 0 ? "Today" : `${days} days`}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="font-medium">Latest orders</h2>
          <Link href="/admin/orders" className="text-sm underline underline-offset-4">All orders</Link>
        </div>
        {state.orders.length === 0 ? (
          <Empty>No orders yet. Place one from the shop on this device to see it here.</Empty>
        ) : (
          <TableWrap>
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className={TH}>Order</th>
                <th className={TH}>Placed</th>
                <th className={TH}>Customer</th>
                <th className={TH}>Total</th>
                <th className={TH}>Status</th>
              </tr>
            </thead>
            <tbody>
              {state.orders.slice(0, 6).map((o) => (
                <tr key={o.number} className="border-b border-[var(--border)]">
                  <td className={TD}>
                    <Link href={`/admin/orders?no=${encodeURIComponent(o.number)}`} className="font-mono underline underline-offset-2">{o.number}</Link>
                  </td>
                  <td className={`${TD} whitespace-nowrap`}>{formatDateTime(o.createdAt)}</td>
                  <td className={TD}>{o.customer.name}</td>
                  <td className={`${TD} tabular-nums`}>{formatInr(o.total)}</td>
                  <td className={TD}><Badge tone={o.status === "placed" ? "warn" : "neutral"}>{STATUS_LABEL[o.status]}</Badge></td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
    </div>
  );
}
