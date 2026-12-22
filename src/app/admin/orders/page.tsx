import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrdersManager } from "@/components/admin/OrdersManager";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<p className="py-10 text-sm text-zinc-500">Loading orders…</p>}>
      <OrdersManager />
    </Suspense>
  );
}
