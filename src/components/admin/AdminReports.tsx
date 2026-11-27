"use client";

import React, { useState } from "react";
import { getVariantMeta } from "@/data/skus";
import { useStore } from "@/lib/store/store";
import { STATUS_LABEL } from "@/lib/store/orders";
import { addDays, formatDay, istDate } from "@/lib/store/dates";
import type { Order } from "@/lib/store/types";
import { formatInr } from "@/lib/format";
import { BTN_SECONDARY, Card, Empty, PageTitle, TD, TH, TableWrap } from "@/components/admin/ui";

const PERIODS = [
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
  { days: 0, label: "All time" },
];

const round2 = (n: number) => Math.round(n * 100) / 100;

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Each item's share of the order after the coupon, so GST is on what was paid
function lineValues(order: Order) {
  const factor = order.subtotal > 0 ? (order.subtotal - order.discount) / order.subtotal : 1;
  return order.items.map((i) => ({ item: i, value: i.unitPrice * i.qty * factor }));
}

export function AdminReports() {
  const state = useStore();
  const [days, setDays] = useState(30);
  const today = istDate();
  const from = days ? addDays(today, -(days - 1)) : "";

  const inPeriod = state.orders.filter(
    (o) => o.status !== "cancelled" && (!from || istDate(new Date(o.createdAt)) >= from),
  );
  const sales = inPeriod.reduce((n, o) => n + o.total, 0);
  const avg = inPeriod.length ? Math.round(sales / inPeriod.length) : 0;
  const collected = inPeriod.filter((o) => o.payment === "paid").reduce((n, o) => n + o.total, 0);

  // Sales by day, newest first
  const byDay = new Map<string, { orders: number; total: number }>();
  for (const o of inPeriod) {
    const d = istDate(new Date(o.createdAt));
    const row = byDay.get(d) ?? { orders: 0, total: 0 };
    row.orders += 1;
    row.total += o.total;
    byDay.set(d, row);
  }
  const days_ = [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  const maxDay = Math.max(1, ...days_.map(([, r]) => r.total));

  // Top products by revenue
  const byProduct = new Map<string, { name: string; qty: number; value: number }>();
  for (const o of inPeriod) {
    for (const { item, value } of lineValues(o)) {
      const key = `${item.name} · ${item.variantLabel}`;
      const row = byProduct.get(key) ?? { name: key, qty: 0, value: 0 };
      row.qty += item.qty;
      row.value += value;
      byProduct.set(key, row);
    }
  }
  const top = [...byProduct.values()].sort((a, b) => b.value - a.value).slice(0, 10);

  // GST by HSN; shop prices are treated as GST-inclusive
  const byHsn = new Map<string, { hsn: string; label: string; rate: number; gross: number }>();
  for (const o of inPeriod) {
    for (const { item, value } of lineValues(o)) {
      const meta = getVariantMeta(item.variantId);
      const key = `${item.hsn}-${item.gstRate}`;
      const row = byHsn.get(key) ?? { hsn: item.hsn, label: meta?.hsnLabel ?? "", rate: item.gstRate, gross: 0 };
      row.gross += value;
      byHsn.set(key, row);
    }
  }
  const gst = [...byHsn.values()].map((r) => {
    const taxable = r.gross / (1 + r.rate / 100);
    return { ...r, taxable: round2(taxable), tax: round2(r.gross - taxable) };
  });

  const periodLabel = PERIODS.find((p) => p.days === days)?.label ?? "";

  const exportOrders = () =>
    downloadCsv(`telanganam-orders-${today}.csv`, [
      ["Order", "Date", "Customer", "Phone", "City", "State", "PIN", "Zone", "Subtotal", "Coupon", "Discount", "Delivery", "Total", "Payment", "Status", "Courier", "AWB"],
      ...inPeriod.map((o) => [
        o.number, istDate(new Date(o.createdAt)), o.customer.name, o.customer.phone, o.customer.city, o.customer.state ?? "", o.customer.pincode,
        o.customer.zone, o.subtotal, o.couponCode ?? "", o.discount, o.shipping, o.total, o.payment, STATUS_LABEL[o.status], o.courier, o.awb,
      ]),
    ]);

  const exportItems = () =>
    downloadCsv(`telanganam-order-items-${today}.csv`, [
      ["Order", "Date", "SKU", "Product", "Size", "Qty", "Unit price", "Line value after coupon", "HSN", "GST %", "Taxable value", "GST", "Batches"],
      ...inPeriod.flatMap((o) =>
        lineValues(o).map(({ item, value }) => {
          const taxable = value / (1 + item.gstRate / 100);
          return [
            o.number, istDate(new Date(o.createdAt)), item.sku, item.name, item.variantLabel, item.qty, item.unitPrice,
            round2(value), item.hsn, item.gstRate, round2(taxable), round2(value - taxable),
            item.batches.map((b) => `${b.code}x${b.qty}`).join(" "),
          ];
        }),
      ),
    ]);

  return (
    <div className="space-y-5">
      <PageTitle title="Reports" sub="Cancelled orders are left out. Download CSV files for your accountant." />

      <div className="flex flex-wrap items-center gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.days}
            type="button"
            onClick={() => setDays(p.days)}
            aria-pressed={days === p.days}
            className={`control-transition h-8 rounded-full border px-3 text-xs font-medium cursor-pointer ${
              days === p.days ? "bg-[var(--accent)] border-[var(--accent)] text-white" : "border-[var(--border-strong)] hover:border-[var(--accent)]"
            }`}
          >
            {p.label}
          </button>
        ))}
        <span className="ml-auto flex flex-wrap gap-2">
          <button type="button" className={BTN_SECONDARY} onClick={exportOrders} disabled={!inPeriod.length}>Download orders CSV</button>
          <button type="button" className={BTN_SECONDARY} onClick={exportItems} disabled={!inPeriod.length}>Download items & GST CSV</button>
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ["Sales", formatInr(sales)],
          ["Orders", String(inPeriod.length)],
          ["Average order", formatInr(avg)],
          ["Payment received", formatInr(collected)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs font-medium text-[var(--text-muted)]">{label} · {periodLabel.toLowerCase()}</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      {inPeriod.length === 0 ? (
        <Card><Empty>No orders in this period yet.</Empty></Card>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card>
              <h2 className="font-medium mb-3">Sales by day</h2>
              <ul className="space-y-2 text-sm">
                {days_.map(([d, r]) => (
                  <li key={d} className="grid grid-cols-[96px_1fr_auto] items-center gap-3">
                    <span className="text-[var(--text-muted)] whitespace-nowrap">{formatDay(d)}</span>
                    <span className="h-2.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden" aria-hidden="true">
                      <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: `${(r.total / maxDay) * 100}%` }} />
                    </span>
                    <span className="tabular-nums">{formatInr(r.total)} · {r.orders}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h2 className="font-medium mb-3">Top products</h2>
              <TableWrap>
                <thead><tr className="border-b border-[var(--border)]"><th className={TH}>Product</th><th className={TH}>Qty</th><th className={TH}>Sales</th></tr></thead>
                <tbody>
                  {top.map((r) => (
                    <tr key={r.name} className="border-b border-[var(--border)] last:border-0">
                      <td className={TD}>{r.name}</td>
                      <td className={`${TD} tabular-nums`}>{r.qty}</td>
                      <td className={`${TD} tabular-nums`}>{formatInr(Math.round(r.value))}</td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </Card>
          </div>

          <Card>
            <h2 className="font-medium mb-1">GST summary by HSN</h2>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Shop prices are treated as GST-inclusive; delivery fees are not included. Working figures until your CA confirms the HSN codes and rates.
            </p>
            <TableWrap>
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className={TH}>HSN</th><th className={TH}>Description</th><th className={TH}>GST %</th>
                  <th className={TH}>Sales incl. GST</th><th className={TH}>Taxable value</th><th className={TH}>GST</th>
                </tr>
              </thead>
              <tbody>
                {gst.map((r) => (
                  <tr key={`${r.hsn}-${r.rate}`} className="border-b border-[var(--border)] last:border-0">
                    <td className={`${TD} font-mono`}>{r.hsn}</td>
                    <td className={TD}>{r.label}</td>
                    <td className={`${TD} tabular-nums`}>{r.rate}%</td>
                    <td className={`${TD} tabular-nums`}>{formatInr(Math.round(r.gross))}</td>
                    <td className={`${TD} tabular-nums`}>₹{r.taxable.toLocaleString("en-IN")}</td>
                    <td className={`${TD} tabular-nums`}>₹{r.tax.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Card>
        </>
      )}
    </div>
  );
}
