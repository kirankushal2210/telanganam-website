import React, { Suspense } from "react";
import type { Metadata } from "next";
import { TrackOrderClient } from "@/components/order/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your Telanganam order with your order number and mobile number.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-16 text-sm text-[var(--text-muted)]">
          Loading…
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
}
