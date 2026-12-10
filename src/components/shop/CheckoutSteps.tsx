"use client";

import React from "react";
import { useOnlinePayment } from "@/lib/payments/client";

/* Where the shopper is on the way to an order (goal gradient, Zeigarnik):
   Bag → Delivery → Pay → Done. "Pay" shows only when online payment is
   switched on; without it the team sends a UPI link after the order, so
   the site has no pay step to show. */
export function CheckoutSteps({ current }: { current: "bag" | "details" }) {
  const online = useOnlinePayment();
  const steps = [
    { id: "bag", label: "Bag" },
    { id: "details", label: "Delivery" },
    ...(online?.enabled ? [{ id: "pay", label: "Pay" }] : []),
    { id: "done", label: "Done" },
  ];
  const at = steps.findIndex((s) => s.id === current);
  return (
    <nav aria-label="Checkout steps">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
        {steps.map((s, i) => (
          <li key={s.id} className="flex items-center gap-2">
            {i > 0 ? (
              <span aria-hidden="true" className="h-px w-5 bg-[var(--border-strong)]" />
            ) : null}
            <span
              aria-current={i === at ? "step" : undefined}
              className={`inline-flex items-center gap-1.5 ${
                i === at ? "font-semibold text-[var(--text-primary)]" : i < at ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid h-6 w-6 place-items-center rounded-full text-[13px] tabular-nums ${
                  i <= at ? "bg-[var(--ink)] text-[var(--on-ink)]" : "border border-[var(--border-strong)]"
                }`}
              >
                {i < at ? "✓" : i + 1}
              </span>
              {s.label}
              {i < at ? <span className="sr-only"> (done)</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
