import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingLine } from "@/components/ui/Notice";
import { OrderConfirmedClient } from "@/components/order/OrderConfirmedClient";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page min-h-[60vh] py-16">
          <LoadingLine>Loading your order…</LoadingLine>
        </div>
      }
    >
      <OrderConfirmedClient />
    </Suspense>
  );
}
