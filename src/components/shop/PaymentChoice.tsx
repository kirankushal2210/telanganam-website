"use client";

import React, { useEffect, useRef } from "react";
import type { PayMethod, PayOption } from "@/lib/payments/methods";
import { MethodLogos } from "@/components/shop/PaymentFields";

/* Checkout's payment page: where it goes, and how the customer wants to pay.
   Nothing is ordered here until the payment is done or cash on delivery is
   confirmed. */
export function PaymentChoice({
  options,
  method,
  onMethod,
  busy,
  deliverTo,
  onBack,
  abroad,
  details,
  onSubmit,
  children,
}: {
  // null while the server is being asked which ways are switched on
  options: PayOption[] | null;
  method: PayMethod | null;
  onMethod: (m: PayMethod) => void;
  busy: boolean;
  deliverTo: string;
  onBack: () => void;
  abroad: boolean;
  // What opens under the way to pay that is picked
  details: React.ReactNode;
  onSubmit: () => void;
  // Messages and the button
  children: React.ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <form
      aria-labelledby="payment-heading"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="grid min-w-0 gap-6"
    >
      <div className="text-center">
        <h2 id="payment-heading" ref={heading} tabIndex={-1} style={{ outline: "none" }} className="type-panel text-[var(--text-primary)]">
          How do you want to pay?
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Your order is placed only after this step.</p>
      </div>

      <div className="flex items-start justify-between gap-4 border-y border-[var(--border-strong)] py-4 text-[15px]">
        <p className="min-w-0 [overflow-wrap:anywhere]">
          <span className="block text-sm text-[var(--text-muted)]">Deliver to</span>
          {deliverTo}
        </p>
        <button type="button" onClick={onBack} disabled={busy} className="text-link min-h-11 shrink-0 cursor-pointer px-1">
          Change
        </button>
      </div>

      {options === null ? (
        <p role="status" className="min-h-40 text-[15px] text-[var(--text-muted)]">Loading ways to pay…</p>
      ) : options.length === 0 ? null : (
        <fieldset disabled={busy} className="-mt-6 min-w-0 divide-y divide-[var(--border-strong)] border-b border-[var(--border-strong)]">
          <legend className="sr-only">Ways to pay</legend>
          {options.map((o) => (
            <div key={o.id} className="min-w-0">
              <label className="check-row min-h-16 py-3">
                <input type="radio" name="pay-method" value={o.id} checked={method === o.id} onChange={() => onMethod(o.id)} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-[var(--text-primary)]">{o.label}</span>
                  {o.hint ? <span className="block text-sm text-[var(--text-muted)]">{o.hint}</span> : null}
                </span>
                <MethodLogos method={o.id} abroad={abroad} />
              </label>
              {method === o.id && details ? <div className="pb-6 pt-1">{details}</div> : null}
            </div>
          ))}
        </fieldset>
      )}

      {children}
    </form>
  );
}
