import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AdminStock } from "@/components/admin/AdminStock";

export const metadata: Metadata = { title: "Stock & batches" };

export default function AdminStockPage() {
  return (
    <Suspense fallback={<p className="py-10 text-sm text-zinc-500">Loading stock…</p>}>
      <AdminStock />
    </Suspense>
  );
}
