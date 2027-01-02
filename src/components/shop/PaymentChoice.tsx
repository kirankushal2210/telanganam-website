"use client";

import React from "react";
import type { PayMethod, PayOption } from "@/lib/payments/methods";
import { MethodIcon, UPI_APPS, UpiAppIcon } from "@/components/shop/PaymentFields";

/* The ways to pay as a row of tiles; what the picked one needs opens below */
export function PaymentTiles({ options, method, onMethod }: { options: PayOption[]; method: PayMethod | null; onMethod: (m: PayMethod) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Ways to pay</legend>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))]">
        {options.map((o) => (
          <label key={o.id} className="pay-tile">
            <input type="radio" name="pay-method" value={o.id} checked={method === o.id} onChange={() => onMethod(o.id)} className="sr-only" />
            <MethodIcon method={o.id} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* One tap for UPI at the top of checkout */
export function UpiButtons({ onPick, disabled }: { onPick: () => void; disabled: boolean }) {
  return (
    <section aria-labelledby="quick-pay-heading" className="grid gap-4">
      <h2 id="quick-pay-heading" className="text-center font-sans text-[15px] text-[var(--text-muted)]">
        Pay with UPI
      </h2>
      <div className="grid grid-cols-3 gap-2.5">
        {UPI_APPS.map((a) => (
          <button
            key={a.id}
            type="button"
            disabled={disabled}
            onClick={onPick}
            style={{ backgroundColor: a.colour }}
            className="flex min-h-[52px] min-w-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] px-1 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-60 sm:min-h-[58px] sm:gap-2.5 sm:text-[17px]"
          >
            <UpiAppIcon id={a.id} />
            {a.name}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-4 text-[15px] text-[var(--text-muted)]">
        <span aria-hidden="true" className="h-px flex-1 bg-[var(--border)]" />
        OR
        <span aria-hidden="true" className="h-px flex-1 bg-[var(--border)]" />
      </div>
    </section>
  );
}
