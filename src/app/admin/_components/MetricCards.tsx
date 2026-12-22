"use client";

import React from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Clock, Package, Sparkles } from "lucide-react";
import { m } from "motion/react";
import { useAdminStore } from "@/context/AdminStoreContext";

export function MetricCards() {
  const { products, orders } = useAdminStore();

  // Base snapshot counts anchored to the dashboard spec, reactive to live AdminStoreContext mutations
  const totalProducts = 30 + products.length; // 30 + 18 = 48 initially
  const completedOrders =
    181 + orders.filter((o) => o.fulfillmentStatus === "Delivered").length; // 181 + 5 = 186 initially
  const pendingOrders =
    10 + orders.filter((o) => o.fulfillmentStatus === "Pending").length; // 10 + 2 = 12 initially

  const cards = [
    {
      label: "Total Products",
      value: String(totalProducts),
      delta: "+2.5% vs last month",
      positive: true,
      icon: Package,
      href: "/admin/products",
    },
    {
      label: "Completed Orders",
      value: String(completedOrders),
      delta: "+3.8%",
      positive: true,
      icon: CheckCircle2,
      href: "/admin/orders?status=Delivered",
    },
    {
      label: "Pending Orders",
      value: String(pendingOrders),
      delta: "-1.5%",
      positive: false,
      icon: Clock,
      href: "/admin/orders?status=Pending",
    },
    {
      label: "Top Selling Item",
      value: "Pochampally Saree / Ariselu",
      delta: "112 sarees · 84 boxes",
      positive: true,
      icon: Sparkles,
      href: "/admin/products",
      compactValue: true,
    },
  ];

  return (
    <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <m.div
            key={card.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: i * 0.02 }}
          >
            <Link
              href={card.href}
              className="adm-card group flex h-full flex-col justify-between px-4 py-3 transition-colors hover:border-[#D4D4D8]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-[#71717A]">{card.label}</p>
                <Icon className="size-3.5 shrink-0 text-[#A1A1AA] transition-colors group-hover:text-[#09090B]" />
              </div>

              <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <p
                  className={
                    card.compactValue
                      ? "text-[14px] leading-tight font-semibold tracking-tight text-[#09090B]"
                      : "text-[22px] leading-none font-semibold tracking-tight text-[#09090B] tabular-nums"
                  }
                >
                  {card.value}
                </p>

                <p className="flex items-center gap-1 text-[11px] font-medium tabular-nums">
                  {card.compactValue ? (
                    <span className="text-[#71717A]">{card.delta}</span>
                  ) : card.positive ? (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-700">
                      <ArrowUpRight className="size-3" />
                      {card.delta}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-50 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700">
                      <ArrowDownRight className="size-3" />
                      {card.delta}
                    </span>
                  )}
                </p>
              </div>
            </Link>
          </m.div>
        );
      })}
    </div>
  );
}
