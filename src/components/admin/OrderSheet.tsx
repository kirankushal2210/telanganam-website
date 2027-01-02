"use client";

import React, { useState } from "react";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CopyButton } from "@/components/admin/CopyButton";
import { LedgerButton } from "@/components/admin/LedgerPrimitives";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useStaffOrders } from "@/context/StaffOrdersContext";
import { SITE_CONFIG } from "@/data/config";
import { formatInr } from "@/lib/format";
import { internationalShippingSet } from "@/lib/international";
import { formatDateTime } from "@/lib/store/dates";
import { STATUS_NAME, STOCK_WARNING, allowedActions, paymentName, type OrderAction, type StaffOrder } from "@/lib/staff-orders";

const HEADING = "text-[10px] font-medium tracking-[0.08em] text-[#6B665E] uppercase";
const BUTTON: Record<Exclude<OrderAction, "undo">, string> = {
  paid: "Mark payment received",
  packed: "Mark packed",
  shipped: "Mark shipped",
  delivered: "Mark delivered",
  cancel: "Cancel order",
  refunded: "Mark refund sent",
};

function Warning({ children }: { children: React.ReactNode }) {
  return <p className="rounded-md border border-[#C58B2A]/30 bg-[#C58B2A]/[0.1] px-3 py-2.5 text-xs leading-relaxed text-[#6F4C10]">{children}</p>;
}

function Warnings({ order }: { order: StaffOrder }) {
  const [openedAt] = useState(() => Date.now());
  const late = order.payBy !== "cod" && order.status === "placed" && order.payment === "pending" && openedAt - Date.parse(order.createdAt) > SITE_CONFIG.paymentWindowHours * 3_600_000;
  const sentThenCancelled = order.customerCancelledAt && order.status !== "cancelled";
  return (
    <>
      {order.payment === "refund-due" ? <Warning>This order was paid and then cancelled. Send the refund, then mark it here.</Warning> : null}
      {sentThenCancelled ? <Warning>The customer asked to cancel on {formatDateTime(order.customerCancelledAt!)}, after it was sent. Please call them.</Warning> : null}
      {order.returnRequest ? (
        <Warning>
          The customer asked to return an item on {formatDateTime(order.returnRequest.at)}: “{order.returnRequest.reason}”
        </Warning>
      ) : null}
      {order.unverified.map((r) => (
        <Warning key={r.type + r.phone}>
          Not verified: someone using {r.phone} asked to {r.type} this order. Check the number against the customer&apos;s before you act.
          {r.reason ? ` They wrote: “${r.reason}”` : ""}
        </Warning>
      ))}
      {order.status === "placed" ? order.history.filter((h) => h.text.startsWith(STOCK_WARNING)).map((h) => <Warning key={h.at}>{h.text}. It was paid for, so find another pack or refund the customer.</Warning>) : null}
      {!order.priceChecked ? <Warning>Check the prices: they differ from the website&apos;s own.</Warning> : null}
      {late ? <Warning>Unpaid for more than {SITE_CONFIG.paymentWindowHours} hours. The customer&apos;s own page may show it as cancelled.</Warning> : null}
    </>
  );
}

function Actions({ order }: { order: StaffOrder }) {
  const { change } = useStaffOrders();
  const [courier, setCourier] = useState("");
  const [awb, setAwb] = useState("");
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const actions = allowedActions(order);
  const cod = order.payBy === "cod" && order.payment === "pending" && order.status !== "cancelled";

  const send = async (action: OrderAction) => {
    setBusy(true);
    await change(order, { action, courier, awb });
    setAsking(false);
    setBusy(false);
  };

  return (
    <section className="ledger-panel space-y-3 p-4">
      <p className={HEADING}>Next step</p>
      {cod ? (
        <p className="text-xs text-[#5B554D]">Cash on delivery: {order.status === "delivered" ? "mark it once the cash has reached you." : `collect ${formatInr(order.total)} when it is delivered.`}</p>
      ) : actions.includes("paid") ? (
        <p className="text-xs text-[#5B554D]">You can pack it once the payment is received.</p>
      ) : null}
      {actions.length === 0 ? <p className="text-xs text-[#5B554D]">Nothing left to do on this order.</p> : null}

      {actions.includes("shipped") ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <Label htmlFor="order-courier" className="text-xs font-medium text-[#3A3631]">Delivered by</Label>
            <Input id="order-courier" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={60} placeholder="Courier or person" className="h-9 border-[#E6E2D8] bg-white text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-awb" className="text-xs font-medium text-[#3A3631]">Tracking number</Label>
            <Input id="order-awb" value={awb} onChange={(e) => setAwb(e.target.value)} maxLength={60} placeholder="If there is one" className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs" />
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {actions
          .filter((a) => a !== "cancel")
          .map((a, i) => (
            <LedgerButton key={a} size="md" variant={i === 0 ? "primary" : "outline"} disabled={busy || (a === "shipped" && !courier.trim())} onClick={() => void send(a)}>
              {a === "paid" && order.payBy === "cod" ? "Mark cash received" : BUTTON[a]}
            </LedgerButton>
          ))}
        {actions.includes("cancel") && !asking ? (
          <LedgerButton size="md" variant="quiet" disabled={busy} onClick={() => setAsking(true)}>{BUTTON.cancel}</LedgerButton>
        ) : null}
        {order.canUndo ? (
          <LedgerButton size="md" variant="quiet" disabled={busy} onClick={() => void send("undo")}>Undo last change</LedgerButton>
        ) : null}
      </div>

      {asking && actions.includes("cancel") ? (
        <div className="space-y-2 border-t border-[#ECE7DD] pt-3">
          <p className="text-xs text-[#5B554D]">Cancel this order? The customer is not told automatically, so please message them.</p>
          <div className="flex gap-2">
            <LedgerButton size="md" variant="kumkum" disabled={busy} onClick={() => void send("cancel")}>Yes, cancel it</LedgerButton>
            <LedgerButton size="md" disabled={busy} onClick={() => setAsking(false)}>Keep it</LedgerButton>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Money({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between border-t border-[#ECE7DD] pt-2 text-[13px] font-semibold text-[#141311]" : "flex justify-between text-[#6B665E]"}>
      <span>{label}</span>
      <span className="ledger-mono text-[#141311]">{value}</span>
    </div>
  );
}

function OrderBody({ order }: { order: StaffOrder }) {
  const c = order.customer;
  const digits = c.phone.replace(/\D/g, "");
  const wa = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(`Namaste ${c.name}, this is Telangaanam about your order ${order.number}.`)}`;
  const place = [c.address, c.city, c.state, c.pincode, c.abroad ? c.country : ""].filter(Boolean).join(", ");
  return (
    <div className="flex h-full flex-col">
      <SheetHeader className="border-b border-[#E6E2D8] bg-white px-5 py-4 pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <SheetTitle className="ledger-mono text-[15px] font-semibold text-[#141311]">{order.number}</SheetTitle>
          <CopyButton value={order.number} label="Copy order number" />
          <StatusBadge status={STATUS_NAME[order.status]} />
          <StatusBadge status={paymentName(order)} />
        </div>
        <SheetDescription className="ledger-mono text-[11px] text-[#6B665E]">Placed {formatDateTime(order.createdAt)}</SheetDescription>
      </SheetHeader>

      <div className="flex-1 space-y-4 overflow-y-auto bg-[#F6F4EF] p-5">
        <Warnings order={order} />
        <Actions key={order.rev} order={order} />

        <section className="ledger-panel space-y-2 p-4">
          <p className={HEADING}>Deliver to</p>
          <p className="text-sm font-semibold break-words text-[#141311]">{c.name}</p>
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[#5B554D]">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#8A8479]" />
            <span className="min-w-0 flex-1 break-words">{place}</span>
            <CopyButton value={`${c.name}\n${place}\n${c.phone}`} label="Copy name, address and phone" />
          </p>
          {c.email ? <p className="text-xs break-all text-[#5B554D]">{c.email}</p> : null}
          <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-[#141311]">
            <a href={`tel:${c.phone}`} className="ledger-mono inline-flex min-h-6 items-center gap-1.5 underline underline-offset-2">
              <Phone className="size-3.5" />
              {c.phone}
            </a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center gap-1.5 underline underline-offset-2">
              <MessageCircle className="size-3.5" />
              WhatsApp
            </a>
          </div>
          {order.courier ? (
            <p className="border-t border-[#ECE7DD] pt-2 text-xs text-[#5B554D]">
              Sent with {order.courier}
              {order.awb ? <span className="ledger-mono"> · {order.awb}</span> : null}
            </p>
          ) : null}
        </section>

        <section className="ledger-panel space-y-3 p-4">
          <p className={HEADING}>Items</p>
          <ul className="divide-y divide-[#ECE7DD]">
            {order.items.map((item) => (
              <li key={item.variantId} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-center gap-3">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt="" className="size-9 shrink-0 rounded-md border border-[#E6E2D8] object-cover" />
                  ) : null}
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#141311]">{item.name}</p>
                    <p className="ledger-mono text-[11px] text-[#6B665E]">{item.variantLabel} × {item.qty}</p>
                  </div>
                </div>
                <span className="ledger-mono shrink-0 text-xs font-medium text-[#141311]">{formatInr(item.unitPrice * item.qty)}</span>
              </li>
            ))}
          </ul>
          {order.giftNote ? <p className="rounded-md bg-[#F6F4EF] px-3 py-2 text-xs break-words text-[#3A3631]">Gift note: “{order.giftNote}”</p> : null}
          <div className="space-y-1.5 border-t border-[#ECE7DD] pt-3 text-xs">
            <Money label="Items" value={formatInr(order.subtotal)} />
            {order.discount > 0 ? <Money label={`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`} value={`−${formatInr(order.discount)}`} /> : null}
            <Money label="Delivery" value={c.abroad && !internationalShippingSet() ? "To confirm" : order.shipping ? formatInr(order.shipping) : "Free"} />
            <Money label="Total" value={formatInr(order.total)} strong />
          </div>
        </section>

        <section className="ledger-panel space-y-3 p-4">
          <p className={HEADING}>What has happened</p>
          <ol className="relative space-y-3 border-l border-[#E0DACD] pl-4">
            {order.history.map((e, i) => (
              <li key={i} className="relative">
                <span aria-hidden="true" className="absolute top-1.5 -left-[20px] size-2 rounded-full border-2 border-white bg-[#141311]" />
                <p className="text-xs font-medium break-words text-[#141311]">{e.text}</p>
                <p className="ledger-mono mt-0.5 text-[10px] text-[#6B665E]">{formatDateTime(e.at)}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

export function OrderSheet({ number, onClose }: { number: string | null; onClose: () => void }) {
  const { orders } = useStaffOrders();
  const order = orders.find((o) => o.number === number);
  return (
    <Sheet open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="admin-theme w-full border-l border-[#E6E2D8] p-0 shadow-[-16px_0_48px_-20px_rgba(20,19,17,0.2)] sm:max-w-[440px]">
        {order ? <OrderBody key={order.number} order={order} /> : null}
      </SheetContent>
    </Sheet>
  );
}
