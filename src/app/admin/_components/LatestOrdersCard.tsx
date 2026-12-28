"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { OrderSheet } from "@/components/admin/OrderSheet";
import { useStaffOrders } from "@/context/StaffOrdersContext";
import { formatInr } from "@/lib/format";
import { formatDateTime } from "@/lib/store/dates";
import { PAYMENT_NAME, STATUS_NAME } from "@/lib/staff-orders";

export function LatestOrdersCard() {
  const { orders, state } = useStaffOrders();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section className="adm-card flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-[#E4E4E7] px-4 py-2.5">
        <h2 className="text-[14px] font-semibold text-[#09090B]">Latest orders</h2>
        <Link href="/admin/orders" className="text-[12px] font-medium text-[#3F3F46] underline underline-offset-2 hover:text-[#09090B]">
          See all
        </Link>
      </div>
      {orders.length === 0 ? (
        <p className="px-4 py-10 text-center text-[13px] text-[#71717A]">
          {state === "loading" ? "Loading your orders…" : state === "ready" ? "No orders yet. New orders appear here by themselves." : "Orders are not loaded."}
        </p>
      ) : (
        <ul className="divide-y divide-[#F0F0F1]">
          {orders.slice(0, 5).map((o) => (
            <li key={o.number}>
              <button type="button" onClick={() => setOpen(o.number)} className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2.5 text-left transition-colors hover:bg-[#FAFAFA]">
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-[#09090B]">{o.customer.name}</span>
                  <span className="block text-[11px] text-[#71717A] tabular-nums">{o.number} · {formatDateTime(o.createdAt)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <StatusBadge status={PAYMENT_NAME[o.payment]} />
                  <StatusBadge status={STATUS_NAME[o.status]} />
                  <span className="min-w-14 text-right text-[13px] font-semibold text-[#09090B] tabular-nums">{formatInr(o.total)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <OrderSheet number={open} onClose={() => setOpen(null)} />
    </section>
  );
}
