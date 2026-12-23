"use client";

import React, { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { m } from "motion/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { LEDGER_SPRING, LedgerButton } from "@/components/admin/LedgerPrimitives";
import { InspectorSheet, type InspectorTarget } from "@/components/admin/overview/InspectorSheet";
import { useAdminStore } from "@/context/AdminStoreContext";
import { formatINR, formatShortDate, type BookingStatus } from "@/lib/admin-mock";

const STATUSES: BookingStatus[] = ["New", "Quoted", "Confirmed", "Cancelled"];

export function BookingsManager() {
  const { bookings, updateBooking } = useAdminStore();
  const [statusFilter, setStatusFilter] = useState<"All" | BookingStatus>("All");
  const [inspector, setInspector] = useState<InspectorTarget>(null);

  const filtered = useMemo(
    () => (statusFilter === "All" ? bookings : bookings.filter((b) => b.status === statusFilter)),
    [bookings, statusFilter],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bookings"
        subtitle="Catering, Bonalu, wedding, and folk artist pipeline"
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATUSES.map((st) => {
          const items = bookings.filter((b) => b.status === st);
          const value = items.reduce((sum, b) => sum + b.estimatedQuotePaise, 0);
          const active = statusFilter === st;
          return (
            <m.button
              key={st}
              type="button"
              whileTap={{ scale: 0.98 }}
              transition={LEDGER_SPRING}
              onClick={() => setStatusFilter(active ? "All" : st)}
              className={`cursor-pointer rounded-[10px] border p-3.5 text-left transition-colors ${
                active
                  ? "border-[#141311] bg-white"
                  : "border-[#E6E2D8] bg-white hover:border-[#CFC8BA]"
              }`}
            >
              <div className="flex items-center justify-between">
                <StatusBadge status={st} />
                <span className="ledger-serif text-xl font-semibold text-[#141311]">{items.length}</span>
              </div>
              <p className="ledger-mono mt-2 text-[11px] text-[#6B665E]">{formatINR(value)}</p>
            </m.button>
          );
        })}
      </div>

      <div className="ledger-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E6E2D8] px-4 py-2.5">
          <span className="ledger-mono text-[11px] text-[#6B665E]">
            {filtered.length} of {bookings.length} enquiries
          </span>
          {statusFilter !== "All" ? (
            <button
              type="button"
              onClick={() => setStatusFilter("All")}
              className="cursor-pointer text-xs font-medium text-[#6B665E] hover:text-[#141311]"
            >
              Show all
            </button>
          ) : null}
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
              <TableHead className="px-4 text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Client</TableHead>
              <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Event</TableHead>
              <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Date</TableHead>
              <TableHead className="text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Guests</TableHead>
              <TableHead className="text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Quote</TableHead>
              <TableHead className="px-4 text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((booking) => {
              const nextStatus: BookingStatus | null =
                booking.status === "New"
                  ? "Quoted"
                  : booking.status === "Quoted"
                    ? "Confirmed"
                    : null;
              return (
                <TableRow
                  key={booking.id}
                  onClick={() => setInspector({ kind: "booking", id: booking.id })}
                  className="ledger-row group cursor-pointer"
                >
                  <TableCell className="px-4 py-3">
                    <div className="text-[13px] font-medium text-[#141311]">{booking.clientName}</div>
                    <div className="ledger-mono text-[11px] text-[#8A8479]">{booking.inquiryCode}</div>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="text-[13px] text-[#141311]">{booking.eventType}</div>
                    <div className="text-[11px] text-[#6B665E]">{booking.location}</div>
                  </TableCell>
                  <TableCell className="ledger-mono py-3 text-[11px] text-[#6B665E]">
                    {formatShortDate(booking.eventDate)}
                  </TableCell>
                  <TableCell className="ledger-mono py-3 text-right text-xs text-[#141311]">
                    {booking.guestCount}
                  </TableCell>
                  <TableCell className="ledger-mono py-3 text-right text-xs font-medium text-[#141311]">
                    {formatINR(booking.estimatedQuotePaise)}
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={booking.status} />
                      {nextStatus ? (
                        <LedgerButton
                          variant={nextStatus === "Confirmed" ? "leaf" : "outline"}
                          size="xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateBooking(booking.id, { status: nextStatus });
                          }}
                        >
                          {nextStatus === "Quoted" ? "Quote" : "Confirm"}
                          <ChevronRight className="size-3" />
                        </LedgerButton>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <InspectorSheet target={inspector} onClose={() => setInspector(null)} />
    </div>
  );
}
