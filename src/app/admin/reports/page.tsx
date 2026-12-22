import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AdminReports } from "@/components/admin/AdminReports";

export const metadata: Metadata = { title: "Reports" };

export default function AdminReportsPage() {
  return (
    <Suspense fallback={<p className="py-10 text-sm text-zinc-500">Loading reports…</p>}>
      <AdminReports />
    </Suspense>
  );
}
