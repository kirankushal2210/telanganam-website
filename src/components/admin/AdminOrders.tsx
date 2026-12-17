"use client";

import React, { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store/store";
import { countryName } from "@/lib/international";
import {
  STATUS_LABEL,
  addOrderNote,
  canCancel,
  RETURN_LABEL,
  cancelOrder,
  decideReturn,
  findOrder,
  importOrder,
  paymentDeadline,
  receiveReturn,
  returnStatus,
  markDelivered,
  markPacked,
  markPaid,
  markRefunded,
  markShipped,
} from "@/lib/store/orders";
import type { Order, OrderStatus } from "@/lib/store/types";
import { openReceipt, orderFromReceipt, tokenFromLink } from "@/lib/receipt";
import { formatDateTime, formatDay } from "@/lib/store/dates";
import { formatInr, formatInrPaise } from "@/lib/format";
import {
  BTN,
  BTN_SECONDARY,
  Badge,
  Card,
  Empty,
  INPUT,
  PageTitle,
  TD,
  TH,
  TableWrap,
} from "@/components/admin/ui";

type Filter = "all" | OrderStatus;
const FILTERS: Filter[] = ["all", "placed", "packed", "shipped", "delivered", "cancelled"];

const PAYMENT_TEXT: Record<Order["payment"], string> = {
  pending: "Payment pending",
  paid: "Paid",
  "refund-due": "Refund due",
  refunded: "Refunded",
};

function OrderDetail({ order, onClose }: { order: Order; onClose: () => void }) {
  const [payMethod, setPayMethod] = useState("UPI");
  const [courier, setCourier] = useState("");
  const [awb, setAwb] = useState("");
  const [note, setNote] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [returnNote, setReturnNote] = useState("");
  const paid = order.payment === "paid";

  const waText = encodeURIComponent(
    `Namaste ${order.customer.name}, this is Telangaanam about your order ${order.number} (${formatInr(order.total)}).`,
  );

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-lg font-medium">{order.number}</p>
          <p className="text-xs text-[var(--text-muted)]">Placed {formatDateTime(order.createdAt)}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone={order.status === "placed" ? "warn" : order.status === "delivered" ? "good" : "neutral"}>
              {STATUS_LABEL[order.status]}
            </Badge>
            <Badge tone={order.payment === "paid" ? "good" : "warn"}>{PAYMENT_TEXT[order.payment]}</Badge>
            {order.returnRequest ? (
              <Badge tone={returnStatus(order) === "received" ? "good" : "warn"}>{RETURN_LABEL[returnStatus(order)!]}</Badge>
            ) : null}
          </div>
        </div>
        <button type="button" className={BTN_SECONDARY} onClick={onClose}>Close</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
        <div>
          <h3 className="font-medium">Customer</h3>
          <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
            {order.customer.name} · {order.customer.phone}
            {order.customer.email ? <><br />{order.customer.email}</> : null}
            <br />
            {order.customer.address}, {order.customer.city}{order.customer.state ? `, ${order.customer.state}` : ""} {order.customer.pincode}
            <br />
            {order.customer.marketingOptIn ? "Agreed to offers" : "Not agreed to offers: order updates only"}
            <br />
            {order.customer.zone === "hyderabad"
              ? "Hyderabad delivery"
              : order.customer.zone === "international"
                ? `Outside India: ${countryName(order.customer.country)}${order.shipping === 0 ? " (delivery charge to be confirmed on WhatsApp)" : ""}`
                : "Rest of India"}
          </p>
          <a
            href={`https://wa.me/91${order.customer.phone}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex text-sm font-medium text-[var(--semantic-positive)] underline underline-offset-4"
          >
            Message customer on WhatsApp
          </a>
          {order.giftNote ? <p className="mt-2">Gift note: {order.giftNote}</p> : null}
          {order.priceCheck ? (
            <p className={`mt-2 ${order.priceCheck.status === "verified" ? "text-[var(--semantic-positive)]" : "text-[var(--accent-text)]"}`}>
              {order.priceCheck.status === "verified"
                ? "Price checked by the server: total matches."
                : order.priceCheck.status === "staff-prices"
                  ? "Placed with a staff price or coupon the server can't see yet; check the total before sending the payment link."
                  : "The server price check couldn't run (connection); check the total before sending the payment link."}
            </p>
          ) : null}
          {order.returnRequest ? (
            <p className="mt-2">Return reason: {order.returnRequest.reason || "—"}</p>
          ) : null}
        </div>
        <div>
          <h3 className="font-medium">Items to pack</h3>
          <ul className="mt-1 space-y-1">
            {order.items.map((i) => (
              <li key={i.variantId}>
                <b>{i.qty} ×</b> {i.name} · {i.variantLabel}{" "}
                <span className="text-[var(--text-muted)] font-mono text-xs">{i.sku}</span>
                {i.batches.length > 0 ? (
                  <span className="block text-xs text-[var(--text-muted)]">
                    Pick batch {i.batches.map((b) => `${b.code} ×${b.qty} (BB ${formatDay(b.bestBefore)})`).join(", ")}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-3 tabular-nums">
            Subtotal {formatInr(order.subtotal)}
            {order.discount ? ` · Coupon ${order.couponCode} −${formatInr(order.discount)}` : ""} · Delivery{" "}
            {order.shipping ? formatInr(order.shipping) : "free"} · <b>Total {formatInr(order.total)}</b>
          </p>
          {order.tax ? (
            <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
              Taxable {formatInrPaise(order.tax.taxable)} ·{" "}
              {order.tax.kind === "intra"
                ? `CGST ${formatInrPaise(order.tax.cgst)} · SGST ${formatInrPaise(order.tax.sgst)}`
                : `IGST ${formatInrPaise(order.tax.igst)}`}
            </p>
          ) : null}
        </div>
      </div>

      {/* Next actions, in the order they happen */}
      <div className="border-t border-[var(--border)] pt-4 space-y-3">
        <h3 className="text-sm font-medium">Actions</h3>

        {order.payment === "pending" && order.status !== "cancelled" ? (
          <div className="flex flex-wrap items-center gap-2">
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className={INPUT} aria-label="Payment method">
              <option>UPI</option>
              <option>Card</option>
              <option>Bank transfer</option>
            </select>
            <button type="button" className={BTN} onClick={() => markPaid(order.number, payMethod)}>Mark payment received</button>
            {order.status === "placed" ? (
              <span className="text-xs text-[var(--text-muted)]">
                Cancels itself if unpaid by {formatDateTime(paymentDeadline(order).toISOString())}.
              </span>
            ) : null}
          </div>
        ) : null}

        {!paid && (order.status === "placed" || order.status === "packed") ? (
          <p className="text-xs text-[var(--text-muted)]">Packing and shipping open once the payment is received.</p>
        ) : null}

        {order.status === "placed" && paid ? (
          <button type="button" className={BTN} onClick={() => markPacked(order.number)}>Mark packed</button>
        ) : null}

        {(order.status === "packed" || order.status === "placed") && paid ? (
          <div className="flex flex-wrap items-center gap-2">
            <input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="Courier (e.g. Delhivery)" className={INPUT} aria-label="Courier" />
            <input value={awb} onChange={(e) => setAwb(e.target.value)} placeholder="AWB / tracking number" className={`${INPUT} font-mono`} aria-label="AWB number" />
            <button type="button" className={BTN} disabled={!courier.trim()} onClick={() => markShipped(order.number, courier, awb)}>
              Mark shipped
            </button>
          </div>
        ) : null}

        {order.status === "shipped" ? (
          <button type="button" className={BTN} onClick={() => markDelivered(order.number)}>Mark delivered</button>
        ) : null}

        {returnStatus(order) === "requested" ? (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={BTN} onClick={() => decideReturn(order.number, true)}>Approve return, arrange pickup</button>
            <input value={returnNote} onChange={(e) => setReturnNote(e.target.value)} placeholder="Reason, if not accepting" className={INPUT} aria-label="Reason for not accepting the return" />
            <button type="button" className={BTN_SECONDARY} disabled={!returnNote.trim()} onClick={() => decideReturn(order.number, false, returnNote)}>Don&apos;t accept</button>
          </div>
        ) : null}

        {returnStatus(order) === "approved" ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">Piece back and checked:</span>
            <button type="button" className={BTN} onClick={() => receiveReturn(order.number, true)}>Received, put back in stock</button>
            <button type="button" className={BTN_SECONDARY} onClick={() => receiveReturn(order.number, false)}>Received, can&apos;t be resold</button>
          </div>
        ) : null}

        {order.payment === "refund-due" ? (
          <button type="button" className={BTN} onClick={() => markRefunded(order.number)}>Mark refund sent</button>
        ) : null}

        {canCancel(order) ? (
          confirmCancel ? (
            <div className="flex flex-wrap items-center gap-2">
              <input value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Reason (optional)" className={INPUT} aria-label="Cancel reason" />
              <button type="button" className={BTN} onClick={() => { cancelOrder(order.number, "staff", cancelReason); setConfirmCancel(false); }}>
                Cancel order, return stock
              </button>
              <button type="button" className={BTN_SECONDARY} onClick={() => setConfirmCancel(false)}>Keep</button>
            </div>
          ) : (
            <button type="button" className={BTN_SECONDARY} onClick={() => setConfirmCancel(true)}>Cancel order…</button>
          )
        ) : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-[var(--border)] pt-4 text-sm">
        <div>
          <h3 className="font-medium">Staff notes</h3>
          <ul className="mt-1 space-y-1 text-[var(--text-muted)]">
            {order.staffNotes.map((n, i) => (
              <li key={i}>{formatDateTime(n.at)} · {n.text}</li>
            ))}
          </ul>
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              addOrderNote(order.number, note);
              setNote("");
            }}
          >
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note for the team" className={`${INPUT} flex-1 min-w-0`} aria-label="Staff note" />
            <button type="submit" className={BTN_SECONDARY}>Add</button>
          </form>
        </div>
        <div>
          <h3 className="font-medium">History</h3>
          <ul className="mt-1 space-y-1 text-[var(--text-muted)]">
            {[...order.history].reverse().map((h, i) => (
              <li key={i}>{formatDateTime(h.at)} · {h.text} <span className="text-xs">({h.by})</span></li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}

/* A customer's order placed on their own phone reaches staff as a tracking
   link (in the WhatsApp message). Pasting it here opens it on the server
   and adds it to this device's orders. */
function ImportFromLink({ onAdded }: { onAdded: (number: string) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = tokenFromLink(text);
    if (!token) {
      setMessage("Paste the whole tracking link from the customer's message.");
      return;
    }
    setBusy(true);
    setMessage("");
    const res = await openReceipt(token);
    setBusy(false);
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    const order = orderFromReceipt(res.receipt, token);
    const { added } = importOrder(order);
    setText("");
    setMessage(
      added
        ? `Added order ${order.number}. Stock counts were not changed: adjust them in Stock if needed.`
        : `Order ${order.number} is already in the list.`,
    );
    onAdded(order.number);
  };

  return (
    <form onSubmit={add} className="rounded-xl surface-card p-4 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
      <label className="grid gap-1.5 text-sm font-medium text-[var(--text-primary)]">
        Add an order from a customer&apos;s tracking link
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="https://…/track?r=…"
          className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm font-normal focus:outline-none focus:border-[var(--accent)]"
        />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="control-transition h-10 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer disabled:opacity-60"
      >
        {busy ? "Opening…" : "Add order"}
      </button>
      {message ? (
        <p role="status" className="sm:col-span-2 text-sm text-[var(--text-secondary)]">{message}</p>
      ) : null}
    </form>
  );
}

export function AdminOrders() {
  const state = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const filter = (params.get("status") as Filter | null) ?? "all";
  const selected = params.get("no") ?? "";
  const [query, setQuery] = useState("");

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const q = query.trim().toLowerCase();
  const orders = state.orders.filter(
    (o) =>
      (filter === "all" || o.status === filter) &&
      (!q ||
        o.number.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.phone.includes(q)),
  );
  const open = selected ? findOrder(state, selected) : undefined;

  return (
    <div className="space-y-5">
      <PageTitle title="Orders" sub="Newest first. Open an order to pack, ship or cancel it." />

      <ImportFromLink onAdded={(number) => setParam("no", number)} />

      {open ? (
        <OrderDetail key={open.number} order={open} onClose={() => setParam("no", null)} />
      ) : null}

      <div className="flex flex-wrap gap-2 items-center">
        {FILTERS.map((f) => {
          const count = f === "all" ? state.orders.length : state.orders.filter((o) => o.status === f).length;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setParam("status", f === "all" ? null : f)}
              aria-pressed={filter === f}
              className={`control-transition h-8 rounded-full border px-3 text-xs font-medium cursor-pointer ${
                filter === f
                  ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                  : "border-[var(--border-strong)] hover:border-[var(--accent)]"
              }`}
            >
              {f === "all" ? "All" : STATUS_LABEL[f]} ({count})
            </button>
          );
        })}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search number, name or phone"
          aria-label="Search orders"
          className={`${INPUT} ml-auto w-full sm:w-64`}
        />
      </div>

      <Card>
        {orders.length === 0 ? (
          <Empty>No orders here yet.</Empty>
        ) : (
          <TableWrap>
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className={TH}>Order</th>
                <th className={TH}>Placed</th>
                <th className={TH}>Customer</th>
                <th className={TH}>Items</th>
                <th className={TH}>Total</th>
                <th className={TH}>Payment</th>
                <th className={TH}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.number} className={`border-b border-[var(--border)] ${o.number === selected ? "bg-[var(--surface-subtle)]" : ""}`}>
                  <td className={TD}>
                    <button type="button" onClick={() => setParam("no", o.number)} className="font-mono underline underline-offset-2 cursor-pointer">
                      {o.number}
                    </button>
                  </td>
                  <td className={`${TD} whitespace-nowrap`}>{formatDateTime(o.createdAt)}</td>
                  <td className={TD}>{o.customer.name}<span className="block text-xs text-[var(--text-muted)]">{o.customer.city}</span></td>
                  <td className={`${TD} tabular-nums`}>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td className={`${TD} tabular-nums`}>{formatInr(o.total)}</td>
                  <td className={TD}><Badge tone={o.payment === "paid" ? "good" : "warn"}>{PAYMENT_TEXT[o.payment]}</Badge></td>
                  <td className={TD}><Badge tone={o.status === "placed" ? "warn" : o.status === "delivered" ? "good" : "neutral"}>{STATUS_LABEL[o.status]}</Badge></td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
    </div>
  );
}
