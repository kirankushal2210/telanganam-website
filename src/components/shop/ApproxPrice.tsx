"use client";

import React from "react";
import { SITE_CONFIG } from "@/data/config";
import { setCurrency, useCurrency } from "@/lib/currency";
import { INR, approxAmount, currencyOptions, internationalEnabled } from "@/lib/international";

/* "≈ US$12" beside a rupee amount, in the currency the visitor chose with
   CurrencyPicker. Nothing is shown for rupees, so Indian visitors see no
   change. */

export function ApproxPrice({ amount, className }: { amount: number | null | undefined; className?: string }) {
  const currency = useCurrency();
  if (typeof amount !== "number" || currency === INR) return null;
  const text = approxAmount(amount, currency);
  if (!text) return null;
  return (
    <span
      className={className ?? "text-xs font-normal text-[var(--text-muted)] tabular-nums"}
      title="Approximate. You pay in Indian rupees; your bank sets the rate."
      data-approx-price
    >
      ≈ {text}
    </span>
  );
}

// Lets an overseas visitor pick the currency for the "≈" amounts
export function CurrencyPicker({ className, compact = false }: { className?: string; compact?: boolean }) {
  const currency = useCurrency();
  if (!internationalEnabled()) return null;
  const options = currencyOptions();
  const updated = SITE_CONFIG.international.ratesUpdated;
  return (
    <div className={className ?? "flex flex-wrap items-center gap-x-3 gap-y-1"}>
      <label className="inline-flex items-center gap-2">
        <span className={compact ? "sr-only" : ""}>Show prices in</span>
        <select
          aria-label="Show prices in"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="h-11 rounded-[var(--radius-button)] border border-current/40 bg-transparent px-2 text-base font-medium text-inherit cursor-pointer focus:border-current"
        >
          {options.map((c) => (
            <option key={c} value={c} className="text-[var(--text-primary)] bg-[var(--bg)]">
              {c === INR ? "₹ Indian rupee" : c}
            </option>
          ))}
        </select>
      </label>
      {currency !== INR ? (
        <span className="text-xs opacity-80">
          Approximate{updated ? `, rates of ${updated}` : ""}. You pay in rupees; your bank sets the rate.
        </span>
      ) : null}
    </div>
  );
}
