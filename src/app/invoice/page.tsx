import React, { Suspense } from "react";
import type { Metadata } from "next";
import { InvoiceClient } from "@/components/order/InvoiceClient";

export const metadata: Metadata = {
  title: "Invoice",
  robots: { index: false, follow: false },
};

export default function InvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-16 text-sm text-[var(--text-muted)]">
          Preparing your invoice…
        </div>
      }
    >
      <InvoiceClient />
    </Suspense>
  );
}
