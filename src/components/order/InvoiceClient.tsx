"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SITE_CONFIG } from "@/data/config";
import { useStore } from "@/lib/store/store";
import { findOrder } from "@/lib/store/orders";
import { openReceipt, orderFromReceipt } from "@/lib/receipt";
import { invoiceFor, type Invoice, type InvoiceLine } from "@/lib/invoice";
import { formatDay } from "@/lib/store/dates";
import { formatInrPaise } from "@/lib/format";
import { countryName } from "@/lib/international";
import { Fill } from "@/components/legal/PolicyPage";
import type { Order } from "@/lib/store/types";

/* The invoice page (/invoice?no=… on the device the order was placed from,
   or /invoice?r=… from a tracking link). "Download PDF" opens the browser's
   print dialog, where Save as PDF is an option on every phone and computer;
   the print styles in globals.css leave only the invoice on the page. */

type Linked =
  | { status: "none" }
  | { status: "loading" }
  | { status: "ok"; order: Order }
  | { status: "error"; error: string };

const BTN =
  "control-transition inline-flex min-h-11 items-center rounded-lg px-5 text-sm font-medium cursor-pointer";

export function InvoiceClient() {
  const params = useSearchParams();
  const number = params.get("no") ?? "";
  const token = params.get("r") ?? "";
  const state = useStore();

  const [linked, setLinked] = useState<Linked>(() => (token ? { status: "loading" } : { status: "none" }));
  useEffect(() => {
    if (!token) return;
    let live = true;
    openReceipt(token).then((res) => {
      if (!live) return;
      setLinked(res.ok ? { status: "ok", order: orderFromReceipt(res.receipt, token) } : { status: "error", error: res.error });
    });
    return () => {
      live = false;
    };
  }, [token]);

  // Only the invoice prints: the header, footer and buttons are hidden
  useEffect(() => {
    document.documentElement.dataset.print = "invoice";
    return () => {
      delete document.documentElement.dataset.print;
    };
  }, []);

  // The copy on this device knows whether it has been paid, so it wins
  const linkedNumber = linked.status === "ok" ? linked.order.number : number;
  const local = state.ready && linkedNumber ? findOrder(state, linkedNumber) : undefined;
  const order = local ?? (linked.status === "ok" ? linked.order : undefined);

  if (!state.ready || (linked.status === "loading" && !local)) {
    return <p className="mx-auto max-w-[900px] px-4 sm:px-8 py-16 text-sm text-[var(--text-muted)]">Preparing your invoice…</p>;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-16">
        <h1 className="font-display text-3xl font-medium text-[var(--text-primary)]">We couldn&apos;t find that order</h1>
        <p className="mt-3 max-w-[60ch] text-[var(--text-muted)] leading-relaxed">
          {linked.status === "error"
            ? linked.error
            : "Open the invoice from your order page, or from the tracking link in your confirmation message."}
        </p>
        <Link href="/track" className={`${BTN} mt-6 bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`}>
          Track an order
        </Link>
      </div>
    );
  }

  const invoice = invoiceFor(order);
  if (!invoice) {
    return (
      <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-16">
        <h1 className="font-display text-3xl font-medium text-[var(--text-primary)]">No invoice for this order</h1>
        <p className="mt-3 text-[var(--text-muted)]">Order {order.number} was cancelled, so no invoice was issued.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-8 sm:py-12 space-y-6">
      <div className="no-print flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => window.print()} className={`${BTN} bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`}>
          Download PDF
        </button>
        <Link
          href={token ? `/track?r=${token}` : `/order?no=${encodeURIComponent(order.number)}`}
          className={`${BTN} border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]`}
        >
          Back to the order
        </Link>
        <p className="basis-full text-sm text-[var(--text-muted)]">
          {invoice.kind === "proforma"
            ? "This is a proforma invoice: the tax invoice is issued once your payment is received."
            : "Choose “Save as PDF” in the print dialog to keep a copy."}
        </p>
      </div>

      <InvoiceSheet invoice={invoice} order={order} />
    </div>
  );
}

const money = (n: number) => formatInrPaise(n);

function InvoiceSheet({ invoice, order }: { invoice: Invoice; order: Order }) {
  const legal = SITE_CONFIG.legal;
  const c = order.customer;
  const rows: InvoiceLine[] = invoice.shipping ? [...invoice.lines, invoice.shipping] : invoice.lines;
  const th = "px-2 py-2 text-left font-semibold";
  const thNum = `${th} text-right`;
  const td = "px-2 py-2 align-top";
  const tdNum = `${td} text-right tabular-nums whitespace-nowrap`;

  return (
    <article
      className="invoice-sheet rounded-xl border border-neutral-300 bg-white p-6 sm:p-10 text-[13px] leading-relaxed text-neutral-900"
      aria-label={`${invoice.kind === "tax" ? "Tax invoice" : "Proforma invoice"} ${invoice.number}`}
    >
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-display text-2xl text-neutral-900">{SITE_CONFIG.brandName}</p>
          <p className="font-telugu text-neutral-600">{SITE_CONFIG.brandTelugu}</p>
          <p className="mt-3 font-medium"><Fill value={legal.name} label="Company name" /></p>
          <p className="max-w-[40ch]"><Fill value={legal.registeredAddress} label="Registered address" /></p>
          <p className="mt-1">GSTIN: <span className="font-mono"><Fill value={legal.gstin} label="GSTIN" /></span></p>
          {SITE_CONFIG.fssai ? <p>FSSAI Lic. No. <span className="font-mono">{SITE_CONFIG.fssai}</span></p> : null}
        </div>
        <div className="sm:text-right">
          <h1 className="text-xl font-semibold uppercase tracking-wide">
            {invoice.kind === "tax" ? "Tax invoice" : "Proforma invoice"}
          </h1>
          <dl className="mt-2 grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 sm:justify-end">
            <dt className="text-neutral-600">Invoice no.</dt>
            <dd className="font-mono">{invoice.number}</dd>
            <dt className="text-neutral-600">Invoice date</dt>
            <dd>{formatDay(invoice.date)}</dd>
            <dt className="text-neutral-600">Order no.</dt>
            <dd className="font-mono">{invoice.orderNumber}</dd>
            <dt className="text-neutral-600">Order date</dt>
            <dd>{formatDay(invoice.date === order.createdAt.slice(0, 10) ? invoice.date : order.createdAt.slice(0, 10))}</dd>
            <dt className="text-neutral-600">Place of supply</dt>
            <dd>{invoice.placeOfSupply || "—"}</dd>
            {invoice.exportOrder ? (
              <>
                <dt className="text-neutral-600">Supply type</dt>
                <dd>Export of goods, zero-rated</dd>
              </>
            ) : null}
            <dt className="text-neutral-600">Reverse charge</dt>
            <dd>No</dd>
          </dl>
        </div>
      </header>

      <section className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Billed and shipped to</h2>
          <p className="mt-1 font-medium">{c.name}</p>
          <p>{c.address}</p>
          <p>
            {c.city}
            {c.state ? `, ${c.state}` : ""} {c.pincode}
          </p>
          {c.zone === "international" ? <p>{countryName(c.country)}</p> : null}
          <p>{c.phone}{c.email ? ` · ${c.email}` : ""}</p>
        </div>
        <div className="sm:text-right">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Payment</h2>
          <p className="mt-1">
            {invoice.kind === "tax"
              ? `Paid${invoice.paidOn ? ` on ${formatDay(invoice.paidOn)}` : ""}`
              : "Payment pending"}
          </p>
          {order.couponCode ? <p>Coupon {order.couponCode} applied</p> : null}
        </div>
      </section>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr className="border-y border-neutral-300 bg-neutral-50 text-xs">
              <th className={th}>#</th>
              <th className={th}>Description</th>
              <th className={th}>HSN/SAC</th>
              <th className={thNum}>Qty</th>
              <th className={thNum}>Rate (incl. GST)</th>
              <th className={thNum}>Discount</th>
              <th className={thNum}>Taxable value</th>
              <th className={thNum}>GST</th>
              {invoice.intraState ? (
                <>
                  <th className={thNum}>CGST</th>
                  <th className={thNum}>SGST</th>
                </>
              ) : (
                <th className={thNum}>IGST</th>
              )}
              <th className={thNum}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-neutral-200">
                <td className={td}>{i + 1}</td>
                <td className={td}>{row.description}</td>
                <td className={`${td} font-mono`}>{row.hsn || "—"}</td>
                <td className={tdNum}>{row.qty}</td>
                <td className={tdNum}>{money(row.unitPrice)}</td>
                <td className={tdNum}>{row.discount ? `−${money(row.discount)}` : "—"}</td>
                <td className={tdNum}>{money(row.taxable)}</td>
                <td className={tdNum}>{row.rate}%</td>
                {invoice.intraState ? (
                  <>
                    <td className={tdNum}>{money(row.cgst)}</td>
                    <td className={tdNum}>{money(row.sgst)}</td>
                  </>
                ) : (
                  <td className={tdNum}>{money(row.igst)}</td>
                )}
                <td className={`${tdNum} font-medium`}>{money(row.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-6 flex flex-col gap-6 sm:flex-row sm:justify-between">
        <div className="max-w-[44ch]">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Amount in words</p>
          <p className="mt-1">{invoice.totalInWords}</p>
          {order.giftNote ? (
            <p className="mt-3 text-neutral-600">Gift note: {order.giftNote}</p>
          ) : null}
        </div>
        <dl className="grid min-w-[260px] grid-cols-[1fr_auto] gap-x-6 gap-y-1 self-end">
          <dt className="text-neutral-600">Taxable value</dt>
          <dd className="text-right tabular-nums">{money(invoice.taxable)}</dd>
          {invoice.intraState ? (
            <>
              <dt className="text-neutral-600">CGST</dt>
              <dd className="text-right tabular-nums">{money(invoice.cgst)}</dd>
              <dt className="text-neutral-600">SGST</dt>
              <dd className="text-right tabular-nums">{money(invoice.sgst)}</dd>
            </>
          ) : (
            <>
              <dt className="text-neutral-600">IGST</dt>
              <dd className="text-right tabular-nums">{money(invoice.igst)}</dd>
            </>
          )}
          <dt className="border-t border-neutral-300 pt-2 font-semibold">Total</dt>
          <dd className="border-t border-neutral-300 pt-2 text-right text-base font-semibold tabular-nums">{money(invoice.total)}</dd>
        </dl>
      </section>

      <footer className="mt-10 border-t border-neutral-200 pt-4 text-xs text-neutral-600">
        <p>
          Prices include GST. Food items cannot be returned; handlooms can be returned unused within{" "}
          {SITE_CONFIG.returnWindowDays} days of delivery (see the refund policy on the website).
        </p>
        <p className="mt-1">
          Questions: <Fill value={SITE_CONFIG.email} label="Email" /> · <Fill value={SITE_CONFIG.phone} label="Phone" />
        </p>
        <p className="mt-3">This is a computer-generated invoice and does not need a signature.</p>
      </footer>
    </article>
  );
}
