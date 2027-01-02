"use client";

import React from "react";

/* Where the shopper is on the way to an order (goal gradient, Zeigarnik):
   Bag → Delivery → Payment → Done. */
export function CheckoutSteps({ current }: { current: "bag" | "details" | "payment" }) {
  // Centred on checkout, where it is a band of its own
  const centred = current !== "bag";
  const steps = [
    { id: "bag", label: "Bag" },
    { id: "details", label: "Delivery" },
    { id: "payment", label: "Payment" },
    { id: "done", label: "Done" },
  ];
  const at = steps.findIndex((s) => s.id === current);
  return (
    <nav aria-label="Checkout steps">
      <ol className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] sm:gap-x-2 ${centred ? "justify-center" : ""}`}>
        {steps.map((s, i) => (
          <li key={s.id} className="flex items-center gap-2">
            {i > 0 ? (
              <span aria-hidden="true" className="hidden h-px w-5 sm:block bg-[var(--border-strong)]" />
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
