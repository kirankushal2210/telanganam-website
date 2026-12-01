"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { resetStore, useStore } from "@/lib/store/store";
import { BTN_SECONDARY } from "@/components/admin/ui";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products & prices" },
  { href: "/admin/stock", label: "Stock & batches" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/reports", label: "Reports" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const state = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const newOrders = state.orders.filter((o) => o.status === "placed").length;
  const newEnquiries = state.enquiries.filter((e) => e.status === "new").length;

  return (
    <div data-page-theme="light" className="bg-[var(--bg)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-6 sm:py-8">
        <div className="mb-5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs sm:text-sm text-[var(--text-primary)] flex flex-wrap items-center justify-between gap-3">
          <p>
            <b>Staff admin · demo mode.</b> Data is saved in this browser only,
            so orders placed on this device show here. Staff login and shared
            data arrive with the database.
          </p>
          {confirmReset ? (
            <span className="flex gap-2">
              <button
                type="button"
                className={BTN_SECONDARY}
                onClick={() => {
                  resetStore();
                  setConfirmReset(false);
                }}
              >
                Yes, reset everything
              </button>
              <button type="button" className={BTN_SECONDARY} onClick={() => setConfirmReset(false)}>
                Keep
              </button>
            </span>
          ) : (
            <button type="button" className={BTN_SECONDARY} onClick={() => setConfirmReset(true)}>
              Reset demo data
            </button>
          )}
        </div>

        <nav
          aria-label="Admin"
          className="-mx-4 sm:mx-0 px-4 sm:px-0 mb-6 flex gap-1 overflow-x-auto border-b border-[var(--border)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {NAV.map((item) => {
            const active =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const count =
              item.href === "/admin/orders" ? newOrders : item.href === "/admin/enquiries" ? newEnquiries : 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`control-transition shrink-0 -mb-px border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
                  active
                    ? "border-[var(--accent)] text-[var(--text-primary)]"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
                {count > 0 ? (
                  <span className="ml-1.5 rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[11px] text-white tabular-nums">
                    {count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {state.ready ? children : <p className="py-10 text-sm text-[var(--text-muted)]">Loading…</p>}
      </div>
    </div>
  );
}
