import React from "react";

/* Where the shopper is on the way to an order (goal gradient, Zeigarnik):
   Bag → Checkout → Done. Shown on the bag page. */
const STEPS = ["Bag", "Checkout", "Done"];

export function CheckoutSteps() {
  return (
    <nav aria-label="Checkout steps">
      <ol className="flex flex-wrap items-center gap-2 text-[15px]">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true" className="h-px w-5 bg-[var(--border-strong)]" /> : null}
            <span aria-current={i === 0 ? "step" : undefined} className={`inline-flex items-center gap-1.5 ${i === 0 ? "font-semibold text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}>
              <span
                aria-hidden="true"
                className={`grid h-6 w-6 place-items-center rounded-full text-[13px] tabular-nums ${i === 0 ? "bg-[var(--ink)] text-[var(--on-ink)]" : "border border-[var(--border-strong)]"}`}
              >
                {i + 1}
              </span>
              {label}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
