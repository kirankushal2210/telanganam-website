"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { FieldError } from "@/components/ui/FieldError";
import { SITE_CONFIG } from "@/data/config";
import { formatInr } from "@/lib/format";
import { lookupPincode, stateFromPin, type PincodeResult } from "@/lib/pincode";
import { deliveryFee, zoneForPin } from "@/lib/pricing";
import { isPin } from "@/lib/validate";

/* "Delivery to your PIN code" on the product page: the place and the charge,
   from the same rules checkout uses (lib/pricing.ts). It answers as soon as
   six digits are in. No arrival date: that depends on the courier, and the
   shop does not promise one. */

type Answer = { pin: string; result: PincodeResult | "loading" };

// Kept while the site is open, so the next product already knows the PIN
let last: { pin: string; answer: Answer | null } = { pin: "", answer: null };

function placeFor({ pin, result }: Answer): string {
  if (result !== "loading" && result.status === "found") return [...new Set([result.city, result.state])].filter(Boolean).join(", ");
  return stateFromPin(pin) ?? pin;
}

// amount: the price of what is chosen on this page; null when it has no price
export function DeliveryCheck({ amount }: { amount: number | null }) {
  const id = useId();
  const [pin, setPin] = useState(last.pin);
  const [answer, setAnswer] = useState<Answer | null>(last.answer);
  const [left, setLeft] = useState(false);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const change = (raw: string) => {
    const next = raw.replace(/\D/g, "").slice(0, 6);
    setPin(next);
    setLeft(false);
    if (next === answer?.pin) return;
    abort.current?.abort();
    setAnswer(null);
    last = { pin: "", answer: null };
    if (!isPin(next)) return;
    const ctrl = new AbortController();
    abort.current = ctrl;
    setAnswer({ pin: next, result: "loading" });
    lookupPincode(next, ctrl.signal)
      .then((result) => {
        const done = { pin: next, result };
        last = { pin: next, answer: done };
        setAnswer(done);
      })
      .catch(() => {});
  };

  const zone = zoneForPin(pin);
  const free = zone === "hyderabad" ? SITE_CONFIG.freeDeliveryThresholdHyderabad : SITE_CONFIG.freeDeliveryThresholdIndia;
  const fee = deliveryFee(amount ?? 1, zone);
  const loading = answer?.result === "loading";
  const unknown = answer !== null && answer.result !== "loading" && answer.result.status === "not-found";
  const error = unknown
    ? "We can't find that PIN code. Check it and try again."
    : left && pin && !isPin(pin)
      ? "Enter a 6-digit PIN code."
      : "";

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--text-primary)]">
        Delivery to your PIN code
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={6}
        value={pin}
        onChange={(e) => change(e.target.value)}
        onBlur={() => setLeft(true)}
        placeholder="6-digit PIN"
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-answer`}
        className="ui-field max-w-[220px]"
      />
      <div id={`${id}-answer`} aria-live="polite" className="min-h-[1.375rem] text-sm leading-snug text-[var(--text-muted)]">
        {error ? (
          <FieldError>{error}</FieldError>
        ) : loading ? (
          "Checking…"
        ) : answer ? (
          <p>
            <span className="font-medium text-[var(--text-primary)]">
              {placeFor(answer)}: {fee === 0 ? "free delivery" : `${formatInr(fee)} delivery`}
            </span>
            {fee === 0 ? null : <>. Free on orders of {formatInr(free)} or more.</>}
            {SITE_CONFIG.policies.dispatchTime ? ` Dispatched ${SITE_CONFIG.policies.dispatchTime}.` : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}
