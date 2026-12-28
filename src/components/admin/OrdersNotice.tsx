"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useStaffOrders } from "@/context/StaffOrdersContext";

/* Says why orders are missing or old, so an empty list is never mistaken for
   "no orders" */
export function OrdersNotice() {
  const { state, orders, unreadable, refresh, refreshing } = useStaffOrders();
  const pathname = usePathname();
  if (state !== "failed" && state !== "signed-out" && !unreadable) return null;
  const out = state === "signed-out";
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#B9382C]/30 bg-[#B9382C]/[0.06] px-4 py-3 text-[13px] text-[#7E241B]">
      <p>
        {out
          ? "Sign in as staff to see your orders."
          : state === "ready"
            ? `${unreadable} ${unreadable === 1 ? "order" : "orders"} could not be shown here. Check your order emails.`
          : orders.length
            ? "The newest orders could not be loaded. The list below may be out of date."
            : "Your orders could not be loaded. They are not lost."}
      </p>
      {out ? (
        <a href={`/staff?next=${encodeURIComponent(pathname)}`} className="font-semibold underline underline-offset-2">
          Staff sign-in
        </a>
      ) : (
        <button type="button" onClick={() => void refresh()} disabled={refreshing} className="cursor-pointer font-semibold underline underline-offset-2 disabled:opacity-50">
          {refreshing ? "Trying…" : "Try again"}
        </button>
      )}
    </div>
  );
}
