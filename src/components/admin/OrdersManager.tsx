"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Input } from "@/components/ui/input";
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
import { CopyButton } from "@/components/admin/CopyButton";
import { LEDGER_SPRING, LedgerButton, SegmentedToggle } from "@/components/admin/LedgerPrimitives";
import { InspectorSheet, type InspectorTarget } from "@/components/admin/overview/InspectorSheet";
import { useAdminStore } from "@/context/AdminStoreContext";
import {
  formatINR,
  formatShortDate,
  type OrderStatus,
  type PaymentMethod,
} from "@/lib/admin-mock";

const STATUS_TABS: ("All" | OrderStatus)[] = [
  "All",
  "Pending",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const PAYMENT_TABS: { value: "All" | PaymentMethod; label: string }[] = [
  { value: "All", label: "All Pay" },
  { value: "PREPAID", label: "Prepaid" },
  { value: "COD", label: "COD" },
];

export function OrdersManager() {
  const searchParams = useSearchParams();
  const { orders, bulkUpdateOrders } = useAdminStore();

  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>(() => {
    const s = searchParams.get("status");
    return STATUS_TABS.includes(s as "All" | OrderStatus) ? (s as "All" | OrderStatus) : "All";
  });
  const [paymentFilter, setPaymentFilter] = useState<"All" | PaymentMethod>(() => {
    const p = searchParams.get("payment")?.toUpperCase();
    return p === "COD" || p === "PREPAID" ? p : "All";
  });
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [inspector, setInspector] = useState<InspectorTarget>(null);

  const paramKey = searchParams.toString();
  const [lastParamKey, setLastParamKey] = useState(paramKey);
  if (paramKey !== lastParamKey) {
    setLastParamKey(paramKey);
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
    const s = searchParams.get("status");
    if (s && STATUS_TABS.includes(s as "All" | OrderStatus)) {
      setStatusFilter(s as "All" | OrderStatus);
    }
    const p = searchParams.get("payment")?.toUpperCase();
    if (p === "COD" || p === "PREPAID") setPaymentFilter(p);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "All" && o.fulfillmentStatus !== statusFilter) return false;
      if (paymentFilter !== "All" && o.paymentMethod !== paymentFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.replace(/\s+/g, "").includes(q.replace(/\s+/g, ""))
      );
    });
  }, [orders, statusFilter, paymentFilter, search]);

  const allSelected = filtered.length > 0 && filtered.every((o) => selectedIds.includes(o.id));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((o) => o.id));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className={selectedIds.length > 0 ? "space-y-5 pb-20" : "space-y-5"}>
      <PageHeader
        title="Orders"
        subtitle={`${orders.length} ledger orders · Click any row to inspect, copy phone, or update AWB`}
      />

      <div className="ledger-panel flex flex-col gap-3 p-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedToggle
            layoutId="orders-status-pill"
            ariaLabel="Fulfillment status filter"
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_TABS.map((tab) => ({
              value: tab,
              label: tab,
              count:
                tab === "All"
                  ? orders.length
                  : orders.filter((o) => o.fulfillmentStatus === tab).length,
            }))}
          />
          <SegmentedToggle
            layoutId="orders-pay-pill"
            ariaLabel="Payment method filter"
            value={paymentFilter}
            onChange={setPaymentFilter}
            options={PAYMENT_TABS}
          />
        </div>

        <div className="relative w-full xl:max-w-[250px]">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#8A8479]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order #, name, or phone…"
            className="h-8 border-[#E6E2D8] bg-[#FAF8F4] pl-8 text-xs focus:bg-white"
          />
        </div>
      </div>

      <div className="ledger-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
              <TableHead className="w-10 px-4">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select all visible orders"
                  className="size-3.5 cursor-pointer rounded border-[#CFC8BA] accent-[#141311]"
                />
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Order
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Date
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Customer
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Items
              </TableHead>
              <TableHead className="text-right text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Total
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Payment
              </TableHead>
              <TableHead className="px-4 text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Fulfillment
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-xs text-[#6B665E]">
                  No orders match your current filters.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((order) => {
                const checked = selectedIds.includes(order.id);
                const itemCount = order.items.reduce((s, i) => s + i.qty, 0);
                const summary =
                  order.items.length === 1
                    ? `${order.items[0].name} × ${order.items[0].qty}`
                    : `${order.items[0].name} +${order.items.length - 1} (${itemCount}u)`;
                return (
                  <TableRow
                    key={order.id}
                    onClick={() => setInspector({ kind: "order", id: order.id })}
                    className={`ledger-row group cursor-pointer ${checked ? "bg-[#F7F3EA]" : ""}`}
                  >
                    <TableCell
                      className="px-4 py-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleOne(order.id);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}}
                        aria-label={`Select ${order.orderNumber}`}
                        className="size-3.5 cursor-pointer rounded border-[#CFC8BA] accent-[#141311]"
                      />
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="inline-flex items-center gap-1">
                        <span className="ledger-mono text-xs font-medium text-[#141311]">
                          {order.orderNumber}
                        </span>
                        <CopyButton
                          value={order.orderNumber}
                          label={`Copy ${order.orderNumber}`}
                          className="opacity-0 transition-opacity group-hover:opacity-100"
                        />
                      </span>
                    </TableCell>
                    <TableCell className="ledger-mono py-3 text-[11px] text-[#6B665E]">
                      {formatShortDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="text-[13px] font-medium text-[#141311]">{order.customerName}</div>
                      <div className="text-[11px] text-[#6B665E]">{order.city}</div>
                    </TableCell>
                    <TableCell className="max-w-[230px] truncate py-3 text-xs text-[#5B554D]">
                      {summary}
                    </TableCell>
                    <TableCell className="ledger-mono py-3 text-right text-xs font-medium text-[#141311]">
                      {formatINR(order.totalPaise)}
                    </TableCell>
                    <TableCell className="py-3">
                      <StatusBadge status={order.paymentMethod} />
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={order.fulfillmentStatus} />
                        <ChevronRight className="size-3.5 text-[#C7C0B3] opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.length > 0 ? (
          <m.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={LEDGER_SPRING}
            className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#D5CFC3] bg-[#141311] px-4 py-2 text-[#F6F4EF] shadow-[0_16px_40px_-12px_rgba(20,19,17,0.35)]"
          >
            <span className="ledger-mono pr-2 text-xs">{selectedIds.length} selected</span>
            <LedgerButton
              variant="outline"
              size="xs"
              onClick={() => {
                bulkUpdateOrders(selectedIds, "Packed");
                setSelectedIds([]);
              }}
            >
              Mark Packed
            </LedgerButton>
            <LedgerButton
              variant="leaf"
              size="xs"
              className="border-[#5EA383]/40 bg-[#285943] text-white hover:bg-[#326D52]"
              onClick={() => {
                bulkUpdateOrders(selectedIds, "Shipped");
                setSelectedIds([]);
              }}
            >
              Mark Shipped
            </LedgerButton>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="ml-1 cursor-pointer text-[11px] text-[#C7C0B3] hover:text-white"
            >
              Clear
            </button>
          </m.div>
        ) : null}
      </AnimatePresence>

      <InspectorSheet target={inspector} onClose={() => setInspector(null)} />
    </div>
  );
}
