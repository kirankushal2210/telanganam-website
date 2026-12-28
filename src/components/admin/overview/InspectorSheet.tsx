"use client";

import React, { useState } from "react";
import { CalendarDays, MapPin, Phone } from "lucide-react";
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
  formatShortDate,
  type BookingStatus,
  type EventBooking,
} from "@/lib/admin-mock";
import { useAdminStore } from "@/context/AdminStoreContext";

// Orders have their own panel: components/admin/OrderSheet.tsx
export type InspectorTarget = { kind: "booking"; id: string } | null;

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
  const { bookings } = useAdminStore();
  const booking =
    target?.kind === "booking" ? bookings.find((b) => b.id === target.id) ?? null : null;

  return (
    <Sheet open={Boolean(booking)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="admin-theme w-full border-l border-[#E6E2D8] p-0 shadow-[-16px_0_48px_-20px_rgba(20,19,17,0.2)] sm:max-w-[440px]"
      >
        {booking ? (
          <BookingInspectorBody key={booking.id} booking={booking} onClose={onClose} />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
