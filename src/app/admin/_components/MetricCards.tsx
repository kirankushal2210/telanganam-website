"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, IndianRupee, Truck } from "lucide-react";
import { m } from "motion/react";
import { useStaffOrders } from "@/context/StaffOrdersContext";
import { formatInr } from "@/lib/format";

// Counts from the real orders; a dash until they have loaded
export function MetricCards() {
  const { orders, state } = useStaffOrders();
  const known = state === "ready" || orders.length > 0;
  const count = (n: number) => (known ? String(n) : "–");

  const cards = [
    { label: "New orders", value: count(orders.filter((o) => o.status === "placed").length), icon: Clock, href: "/admin/orders?status=placed" },
    { label: "Packed, ready to send", value: count(orders.filter((o) => o.status === "packed").length), icon: Truck, href: "/admin/orders?status=packed" },
    { label: "Delivered", value: count(orders.filter((o) => o.status === "delivered").length), icon: CheckCircle2, href: "/admin/orders?status=delivered" },
    { label: "Payments received", value: known ? formatInr(orders.filter((o) => o.payment === "paid").reduce((s, o) => s + o.total, 0)) : "–", icon: IndianRupee, href: "/admin/orders?payment=paid" },
  ];

  return (
    <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, href }, i) => (
        <m.div key={label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: i * 0.02 }}>
          <Link href={href} className="adm-card group flex h-full flex-col justify-between px-4 py-3 transition-colors hover:border-[#D4D4D8]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-[#71717A]">{label}</p>
              <Icon className="size-3.5 shrink-0 text-[#A1A1AA] transition-colors group-hover:text-[#09090B]" />
            </div>
            <p className="mt-1.5 text-[22px] leading-none font-semibold tracking-tight text-[#09090B] tabular-nums">{value}</p>
          </Link>
        </m.div>
      ))}
    </div>
  );
}
