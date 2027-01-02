"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RefreshCw, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { LedgerButton, SegmentedToggle } from "@/components/admin/LedgerPrimitives";
import { OrderSheet } from "@/components/admin/OrderSheet";
import { OrdersNotice } from "@/components/admin/OrdersNotice";
import { useStaffOrders } from "@/context/StaffOrdersContext";
import { formatInr } from "@/lib/format";
import { formatDateTime } from "@/lib/store/dates";
import type { OrderStatus, PaymentStatus } from "@/lib/store/types";
import { PAYMENT_NAME, STATUS_NAME, hasWarning, paymentName } from "@/lib/staff-orders";

type StatusFilter = "all" | OrderStatus;
type PaymentFilter = "all" | PaymentStatus;
const STATUSES: StatusFilter[] = ["all", "placed", "packed", "shipped", "delivered", "cancelled"];
const PAYMENTS: PaymentFilter[] = ["all", "pending", "paid", "refund-due", "refunded"];
const HEAD = "text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase";
const pick = <T extends string>(list: T[], v: string | null): T => list.find((x) => x === v) ?? list[0];

export function OrdersManager() {
  const params = useSearchParams();
  const { orders, state, refresh, refreshing } = useStaffOrders();
  const [status, setStatus] = useState<StatusFilter>(() => pick(STATUSES, params.get("status")));
  const [payment, setPayment] = useState<PaymentFilter>(() => pick(PAYMENTS, params.get("payment")));
  const [search, setSearch] = useState(() => params.get("q") ?? "");
  const [open, setOpen] = useState<string | null>(() => params.get("no"));

  // A link inside Admin (a card, the bell) changes only the address
  const key = params.toString();
  const [seenKey, setSeenKey] = useState(key);
  if (key !== seenKey) {
    setSeenKey(key);
    setStatus(pick(STATUSES, params.get("status")));
    setPayment(pick(PAYMENTS, params.get("payment")));
    setSearch(params.get("q") ?? "");
    setOpen(params.get("no"));
  }

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return orders.filter(
      (o) =>
        (status === "all" || o.status === status) &&
        (payment === "all" || o.payment === payment) &&
        (!q ||
          o.number.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          (digits.length > 3 && !/[a-z]/.test(q) && o.customer.phone.replace(/\D/g, "").includes(digits))),
    );
  }, [orders, status, payment, search]);

  const empty =
    state === "loading"
      ? "Loading your orders…"
      : state !== "ready" && !orders.length
        ? "Orders are not loaded."
        : orders.length
          ? "No orders match these filters."
          : "No orders yet. New orders appear here by themselves.";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Orders"
        subtitle={state === "ready" ? `${orders.length} ${orders.length === 1 ? "order" : "orders"} from your website, newest first` : "Orders from your website"}
        actions={
          <LedgerButton onClick={() => void refresh()} disabled={refreshing}>
            <RefreshCw className={refreshing ? "size-3.5 animate-spin" : "size-3.5"} />
            Refresh
          </LedgerButton>
        }
      />
      <OrdersNotice />

      <div className="ledger-panel flex flex-col gap-3 p-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="max-w-full overflow-x-auto">
            <SegmentedToggle
              layoutId="orders-status-pill"
              ariaLabel="Order status"
              value={status}
              onChange={setStatus}
              options={STATUSES.map((s) => ({
                value: s,
                label: s === "all" ? "All" : STATUS_NAME[s],
                count: s === "all" ? orders.length : orders.filter((o) => o.status === s).length,
              }))}
            />
          </div>
          <div className="max-w-full overflow-x-auto">
            <SegmentedToggle
              layoutId="orders-pay-pill"
              ariaLabel="Payment"
              value={payment}
              onChange={setPayment}
              options={PAYMENTS.map((p) => ({ value: p, label: p === "all" ? "Any payment" : PAYMENT_NAME[p] }))}
            />
          </div>
        </div>
        <div className="relative w-full xl:max-w-[250px]">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#8A8479]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search orders"
            placeholder="Order number, name or mobile"
            className="h-8 border-[#E6E2D8] bg-[#FAF8F4] pl-8 text-xs focus:bg-white"
          />
        </div>
      </div>

      <div className="ledger-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
              <TableHead className={`px-4 ${HEAD}`}>Order</TableHead>
              <TableHead className={HEAD}>Placed</TableHead>
              <TableHead className={HEAD}>Customer</TableHead>
              <TableHead className={HEAD}>Items</TableHead>
              <TableHead className={`text-right ${HEAD}`}>Total</TableHead>
              <TableHead className={HEAD}>Payment</TableHead>
              <TableHead className={`px-4 ${HEAD}`}>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-xs text-[#6B665E]">{empty}</TableCell>
              </TableRow>
            ) : (
              shown.map((o) => (
                <TableRow key={o.number} onClick={() => setOpen(o.number)} className="ledger-row cursor-pointer">
                  <TableCell className="px-4 py-3">
                    <button type="button" className="ledger-mono min-h-6 cursor-pointer text-xs font-medium text-[#141311] underline-offset-2 hover:underline">
                      {o.number}
                    </button>
                    {hasWarning(o) ? <span className="block text-[11px] font-semibold text-[#8F5A10]">Please check</span> : null}
                  </TableCell>
                  <TableCell className="ledger-mono py-3 text-[11px] whitespace-nowrap text-[#6B665E]">{formatDateTime(o.createdAt)}</TableCell>
                  <TableCell className="max-w-[180px] py-3">
                    <div className="truncate text-[13px] font-medium text-[#141311]">{o.customer.name}</div>
                    <div className="truncate text-[11px] text-[#6B665E]">{o.customer.city}</div>
                  </TableCell>
                  <TableCell className="max-w-[230px] truncate py-3 text-xs text-[#5B554D]">
                    {o.items[0] ? `${o.items[0].name} × ${o.items[0].qty}` : ""}
                    {o.items.length > 1 ? ` + ${o.items.length - 1} more` : ""}
                  </TableCell>
                  <TableCell className="ledger-mono py-3 text-right text-xs font-medium text-[#141311]">{formatInr(o.total)}</TableCell>
                  <TableCell className="py-3"><StatusBadge status={paymentName(o)} /></TableCell>
                  <TableCell className="px-4 py-3"><StatusBadge status={STATUS_NAME[o.status]} /></TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <OrderSheet number={open} onClose={() => setOpen(null)} />
    </div>
  );
}
