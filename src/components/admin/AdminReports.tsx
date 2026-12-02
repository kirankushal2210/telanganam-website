"use client";

import React, { useState } from "react";
import { getVariantMeta } from "@/data/skus";
import { useStore } from "@/lib/store/store";
import { STATUS_LABEL } from "@/lib/store/orders";
import { addDays, formatDay, istDate } from "@/lib/store/dates";
import type { LineTax, Order } from "@/lib/store/types";
import { formatInr, formatInrPaise } from "@/lib/format";
import { computeTax } from "@/lib/store/tax";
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

// GST for each line and the delivery charge, as recorded on the order; older
// orders without it are worked out the same way from their totals
function orderTax(order: Order) {
  if (order.tax && order.items.every((i) => i.tax)) {
    return { lines: order.items.map((i) => i.tax!), order: order.tax };
  }
  return computeTax(
    order.items.map((i) => ({ amount: i.unitPrice * i.qty, gstRate: i.gstRate })),
    order.discount,
    order.shipping,
    order.customer.state ?? (order.customer.zone === "hyderabad" ? "Telangana" : undefined),
    order.customer.zone === "international",
  );
}

// Each item's share of the order after the coupon, so GST is on what was paid
function lineValues(order: Order) {
  const tax = orderTax(order);
  return order.items.map((i, n) => ({ item: i, value: tax.lines[n].amount, tax: tax.lines[n] }));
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
  type GstRow = { hsn: string; label: string; rate: number; gross: number; taxable: number; cgst: number; sgst: number; igst: number };
  const byHsn = new Map<string, GstRow>();
  const addTo = (key: string, base: Omit<GstRow, "gross" | "taxable" | "cgst" | "sgst" | "igst">, t: LineTax) => {
    const row = byHsn.get(key) ?? { ...base, gross: 0, taxable: 0, cgst: 0, sgst: 0, igst: 0 };
    row.gross += t.amount;
    row.taxable += t.taxable;
    row.cgst += t.cgst;
    row.sgst += t.sgst;
    row.igst += t.igst;
    byHsn.set(key, row);
  };
  for (const o of inPeriod) {
    for (const { item, tax } of lineValues(o)) {
      const meta = getVariantMeta(item.variantId);
      addTo(`${item.hsn}-${item.gstRate}`, { hsn: item.hsn, label: meta?.hsnLabel ?? "", rate: item.gstRate }, tax);
    }
    const ship = orderTax(o).order.shipping;
    if (ship.amount > 0) {
      addTo(`ship-${ship.rate}`, { hsn: "9965", label: "Delivery charges", rate: ship.rate }, ship);
    }
  }
  const gst = [...byHsn.values()].map((r) => ({
    ...r,
    taxable: round2(r.taxable),
    cgst: round2(r.cgst),
    sgst: round2(r.sgst),
    igst: round2(r.igst),
  }));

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
      ["Order", "Date", "State", "SKU", "Product", "Size", "Qty", "Unit price", "Line value after coupon", "HSN", "GST %", "Taxable value", "CGST", "SGST", "IGST", "Batches"],
      ...inPeriod.flatMap((o) =>
        lineValues(o).map(({ item, value, tax }) => [
          o.number, istDate(new Date(o.createdAt)), o.customer.state ?? "", item.sku, item.name, item.variantLabel, item.qty, item.unitPrice,
          round2(value), item.hsn, item.gstRate, tax.taxable, tax.cgst, tax.sgst, tax.igst,
          item.batches.map((b) => `${b.code}x${b.qty}`).join(" "),
        ]),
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
              Prices include GST. Delivered in Telangana: CGST + SGST; other states: IGST; outside India: zero-rated export, no GST. Delivery charges are taxed at the rate of the goods. Working figures until your CA confirms the HSN codes and rates.
            </p>
            <TableWrap>
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className={TH}>HSN</th><th className={TH}>Description</th><th className={TH}>GST %</th>
                  <th className={TH}>Sales incl. GST</th><th className={TH}>Taxable value</th><th className={TH}>CGST</th><th className={TH}>SGST</th><th className={TH}>IGST</th>
                </tr>
              </thead>
              <tbody>
                {gst.map((r) => (
                  <tr key={`${r.hsn}-${r.rate}`} className="border-b border-[var(--border)] last:border-0">
                    <td className={`${TD} font-mono`}>{r.hsn}</td>
                    <td className={TD}>{r.label}</td>
                    <td className={`${TD} tabular-nums`}>{r.rate}%</td>
                    <td className={`${TD} tabular-nums`}>{formatInr(Math.round(r.gross))}</td>
                    <td className={`${TD} tabular-nums`}>{formatInrPaise(r.taxable)}</td>
                    <td className={`${TD} tabular-nums`}>{formatInrPaise(r.cgst)}</td>
                    <td className={`${TD} tabular-nums`}>{formatInrPaise(r.sgst)}</td>
                    <td className={`${TD} tabular-nums`}>{formatInrPaise(r.igst)}</td>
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
