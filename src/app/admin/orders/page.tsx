import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AdminOrders } from "@/components/admin/AdminOrders";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<p className="py-10 text-sm text-[var(--text-muted)]">Loading…</p>}>
      <AdminOrders />
    </Suspense>
  );
}
