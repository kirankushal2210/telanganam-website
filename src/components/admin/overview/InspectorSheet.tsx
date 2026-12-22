"use client";

import React, { useState } from "react";
import { CalendarDays, MapPin, Phone, Truck } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CopyButton } from "@/components/admin/CopyButton";
import { LedgerButton } from "@/components/admin/LedgerPrimitives";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  formatDateTime,
  formatINR,
  formatShortDate,
  type AdminOrder,
  type BookingStatus,
  type EventBooking,
  type OrderStatus,
} from "@/lib/admin-mock";
import { useAdminStore } from "@/context/AdminStoreContext";

export type InspectorTarget =
  | { kind: "order"; id: string }
  | { kind: "booking"; id: string }
  | null;

function OrderInspectorBody({ order }: { order: AdminOrder }) {
  const { updateOrderStatus, updateOrderAwb } = useAdminStore();
  const [awb, setAwb] = useState(order.trackingAwb);

  return (
    <div className="flex h-full flex-col">
      <SheetHeader className="border-b border-[#E6E2D8] bg-white px-5 py-4">
        <div className="flex items-center gap-2">
          <SheetTitle className="ledger-mono text-[15px] font-semibold text-[#141311]">
            {order.orderNumber}
          </SheetTitle>
          <CopyButton value={order.orderNumber} label="Copy order ID" />
          <StatusBadge status={order.paymentMethod} />
          <StatusBadge status={order.fulfillmentStatus} />
        </div>
        <SheetDescription className="ledger-mono text-[11px] text-[#6B665E]">
          {formatDateTime(order.createdAt)} · {order.vertical}
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 space-y-4 overflow-y-auto bg-[#F6F4EF] p-5">
        <section className="ledger-panel space-y-2 p-4">
          <p className="text-[10px] font-medium tracking-[0.08em] text-[#8A8479] uppercase">
            Recipient
          </p>
          <p className="text-sm font-semibold text-[#141311]">{order.customerName}</p>
          <div className="flex items-center justify-between gap-2 text-xs text-[#5B554D]">
            <span className="ledger-mono inline-flex items-center gap-1.5">
              <Phone className="size-3.5 text-[#8A8479]" />
              {order.customerPhone}
            </span>
            <CopyButton value={order.customerPhone} label="Copy phone number" />
          </div>
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[#5B554D]">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#8A8479]" />
            {order.shippingAddress}, {order.city}, {order.state} {order.pincode}
          </p>
        </section>

        <section className="ledger-panel space-y-3 p-4">
          <p className="text-[10px] font-medium tracking-[0.08em] text-[#8A8479] uppercase">
            Items
          </p>
          <ul className="divide-y divide-[#ECE7DD]">
            {order.items.map((item) => (
              <li
                key={item.variantId}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="size-9 shrink-0 rounded-md border border-[#E6E2D8] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[#141311]">{item.name}</p>
                    <p className="ledger-mono text-[11px] text-[#6B665E]">
                      {item.variantLabel} × {item.qty}
                    </p>
                  </div>
                </div>
                <span className="ledger-mono shrink-0 text-xs font-medium text-[#141311]">
                  {formatINR(item.unitPricePaise * item.qty)}
                </span>
              </li>
            ))}
          </ul>
          <div className="space-y-1.5 border-t border-[#ECE7DD] pt-3 text-xs">
            <div className="flex justify-between text-[#6B665E]">
              <span>Subtotal</span>
              <span className="ledger-mono text-[#141311]">{formatINR(order.subtotalPaise)}</span>
            </div>
            {order.discountPaise > 0 ? (
              <div className="flex justify-between text-[#6B665E]">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span>
                <span className="ledger-mono text-[#285943]">−{formatINR(order.discountPaise)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-[#6B665E]">
              <span>GST (incl. 5%)</span>
              <span className="ledger-mono text-[#141311]">{formatINR(order.gstPaise)}</span>
            </div>
            <div className="flex justify-between border-t border-[#ECE7DD] pt-2 text-[13px] font-semibold text-[#141311]">
              <span>Total</span>
              <span className="ledger-mono">{formatINR(order.totalPaise)}</span>
            </div>
          </div>
        </section>

        <section className="ledger-panel space-y-3 p-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#3A3631]">Fulfillment status</Label>
            <Select
              value={order.fulfillmentStatus}
              onValueChange={(v) => updateOrderStatus(order.id, v as OrderStatus)}
            >
              <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Packed">Packed</SelectItem>
                <SelectItem value="Shipped">Shipped</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="insp-awb" className="text-xs font-medium text-[#3A3631]">
              AWB / Tracking number
            </Label>
            <div className="flex gap-2">
              <Input
                id="insp-awb"
                value={awb}
                onChange={(e) => setAwb(e.target.value)}
                placeholder="DLV489201945IN"
                className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
              />
              <LedgerButton variant="primary" size="md" onClick={() => updateOrderAwb(order.id, awb)}>
                <Truck className="size-3.5" />
                Save
              </LedgerButton>
            </div>
          </div>
        </section>

        <section className="ledger-panel space-y-3 p-4">
          <p className="text-[10px] font-medium tracking-[0.08em] text-[#8A8479] uppercase">
            Timeline
          </p>
          <ol className="relative space-y-3 border-l border-[#E0DACD] pl-4">
            {order.timeline.map((evt) => (
              <li key={evt.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[20px] size-2 rounded-full border-2 border-white bg-[#141311]"
                />
                <p className="text-xs font-medium text-[#141311]">{evt.label}</p>
                <p className="text-[11px] text-[#6B665E]">{evt.detail}</p>
                <p className="ledger-mono mt-0.5 text-[10px] text-[#9A9488]">
                  {formatDateTime(evt.at)}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

function BookingInspectorBody({
  booking,
  onClose,
}: {
  booking: EventBooking;
  onClose: () => void;
}) {
  const { updateBooking } = useAdminStore();
  const [status, setStatus] = useState<BookingStatus>(booking.status);
  const [quoteInr, setQuoteInr] = useState(String(booking.estimatedQuotePaise / 100));
  const [notes, setNotes] = useState(booking.internalNotes);

  return (
    <div className="flex h-full flex-col">
      <SheetHeader className="border-b border-[#E6E2D8] bg-white px-5 py-4">
        <div className="flex items-center gap-2">
          <SheetTitle className="ledger-mono text-[15px] font-semibold text-[#141311]">
            {booking.inquiryCode}
          </SheetTitle>
          <CopyButton value={booking.inquiryCode} label="Copy enquiry ID" />
          <StatusBadge status={booking.status} />
        </div>
        <SheetDescription className="text-xs text-[#6B665E]">{booking.eventType}</SheetDescription>
      </SheetHeader>

      <div className="flex-1 space-y-4 overflow-y-auto bg-[#F6F4EF] p-5">
        <section className="ledger-panel space-y-2 p-4 text-xs text-[#5B554D]">
          <p className="text-sm font-semibold text-[#141311]">{booking.clientName}</p>
          <div className="flex items-center justify-between">
            <span className="ledger-mono inline-flex items-center gap-1.5">
              <Phone className="size-3.5 text-[#8A8479]" />
              {booking.clientPhone}
            </span>
            <CopyButton value={booking.clientPhone} label="Copy phone number" />
          </div>
          <p className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-[#8A8479]" />
            {formatShortDate(booking.eventDate)} · {booking.guestCount} guests
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="size-3.5 text-[#8A8479]" />
            {booking.location}
          </p>
        </section>

        <section className="ledger-panel space-y-4 p-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#3A3631]">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as BookingStatus)}>
              <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="New">New</SelectItem>
                <SelectItem value="Quoted">Quoted</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="insp-quote" className="text-xs font-medium text-[#3A3631]">
              Estimated quote (INR)
            </Label>
            <Input
              id="insp-quote"
              type="number"
              min={0}
              value={quoteInr}
              onChange={(e) => setQuoteInr(e.target.value)}
              className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="insp-notes" className="text-xs font-medium text-[#3A3631]">
              Internal notes
            </Label>
            <Textarea
              id="insp-notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border-[#E6E2D8] bg-white text-xs"
            />
          </div>
        </section>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[#E6E2D8] bg-white px-5 py-3">
        <LedgerButton variant="outline" onClick={onClose}>
          Close
        </LedgerButton>
        <LedgerButton
          variant="primary"
          onClick={() => {
            updateBooking(booking.id, {
              status,
              estimatedQuotePaise: Math.max(0, Math.round(Number(quoteInr) || 0)) * 100,
              internalNotes: notes.trim(),
            });
            onClose();
          }}
        >
          Save quote
        </LedgerButton>
      </div>
    </div>
  );
}

export function InspectorSheet({
  target,
  onClose,
}: {
  target: InspectorTarget;
  onClose: () => void;
}) {
  const { orders, bookings } = useAdminStore();
  const order = target?.kind === "order" ? orders.find((o) => o.id === target.id) ?? null : null;
  const booking =
    target?.kind === "booking" ? bookings.find((b) => b.id === target.id) ?? null : null;

  return (
    <Sheet open={Boolean(order || booking)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="admin-theme w-full border-l border-[#E6E2D8] p-0 shadow-[-16px_0_48px_-20px_rgba(20,19,17,0.2)] sm:max-w-[440px]"
      >
        {order ? <OrderInspectorBody key={order.id} order={order} /> : null}
        {booking ? (
          <BookingInspectorBody key={booking.id} booking={booking} onClose={onClose} />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
