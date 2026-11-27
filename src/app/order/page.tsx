import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrderConfirmedClient } from "@/components/order/OrderConfirmedClient";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-16 text-sm text-[var(--text-muted)]">
          Loading your order…
        </div>
      }
    >
      <OrderConfirmedClient />
    </Suspense>
  );
}
