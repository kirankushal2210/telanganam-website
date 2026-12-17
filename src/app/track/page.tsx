import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingLine } from "@/components/ui/Notice";
import { TrackOrderClient } from "@/components/order/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your Telangaanam order with your order number and mobile number.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page min-h-[60vh] py-16">
          <LoadingLine>Loading…</LoadingLine>
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
}
