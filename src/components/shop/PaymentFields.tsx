"use client";

import React from "react";
import { Banknote, Landmark } from "lucide-react";
import { FieldError } from "@/components/ui/FieldError";
import { cardErrors, cardNetwork, cvvLength, formatCardNumber, formatExpiry, type CardInput, type CardNetwork } from "@/lib/payments/card";
import { POPULAR_BANKS, type PayMethod } from "@/lib/payments/methods";

/* Logos, and what opens under each way to pay. The logos are Razorpay's own
   copies, served from its site (allowed in next.config.ts). */

const CDN = "https://cdn.razorpay.com";
const LOGOS: Record<string, { src: string; name: string; className: string }> = {
  visa: { src: "card-networks/visa.svg", name: "Visa", className: "w-9" },
  mastercard: { src: "card-networks/mastercard.svg", name: "Mastercard", className: "w-8" },
  rupay: { src: "card-networks/rupay.svg", name: "RuPay", className: "w-11" },
  amex: { src: "card-networks/amex.svg", name: "American Express", className: "w-6" },
  upi: { src: "app/upi.svg", name: "UPI", className: "w-5" },
  googlepay: { src: "app/googlepay.svg", name: "Google Pay", className: "w-6" },
  phonepe: { src: "app/phonepe.svg", name: "PhonePe", className: "w-6" },
  paytm: { src: "app/paytm.svg", name: "Paytm", className: "w-7" },
};

function Logo({ id, className }: { id: string; className?: string }) {
  const l = LOGOS[id];
  return (
    // White behind it in both themes: the marks are drawn for white
    <span className="grid h-7 place-items-center rounded-[4px] border border-[var(--border)] bg-white px-1">
      {/* eslint-disable-next-line @next/next/no-img-element -- a tiny SVG on Razorpay's site, nothing to resize */}
      <img src={`${CDN}/${l.src}`} alt={l.name} className={`h-5 object-contain ${className ?? l.className}`} onError={(e) => (e.currentTarget.parentElement!.style.display = "none")} />
    </span>
  );
}

export function MethodLogos({ method, abroad }: { method: PayMethod; abroad: boolean }) {
  if (method === "cod" || method === "netbanking") {
    const Icon = method === "cod" ? Banknote : Landmark;
    return <Icon aria-hidden="true" strokeWidth={1.5} className="h-7 w-7 shrink-0 text-[var(--text-muted)]" />;
  }
  const ids = method === "upi" ? ["googlepay", "phonepe", "paytm"] : abroad ? ["visa", "mastercard"] : ["visa", "mastercard", "rupay"];
  return (
    <span className="flex shrink-0 items-center gap-1">
      {ids.map((id) => (
        <Logo key={id} id={id} />
      ))}
    </span>
  );
}

const LABEL = "grid min-w-0 content-start gap-2 text-[15px] font-medium text-[var(--text-primary)]";

export function CardFields({ card, onCard, tried }: { card: CardInput; onCard: (c: CardInput) => void; tried: boolean }) {
  const [left, setLeft] = React.useState<Partial<Record<keyof CardInput, boolean>>>({});
  const errors = cardErrors(card);
  const network: CardNetwork | null = cardNetwork(card.number);
  const field = (k: keyof CardInput) => {
    const error = tried || (left[k] && card[k]) ? errors[k] : undefined;
    return {
      error: <FieldError id={`err-card-${k}`}>{error}</FieldError>,
      props: {
        id: `card-${k}`,
        value: card[k],
        className: "ui-field",
        required: true,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? `err-card-${k}` : undefined,
        onBlur: () => setLeft((l) => ({ ...l, [k]: true })),
      },
    };
  };
  const number = field("number"), expiry = field("expiry"), cvv = field("cvv"), name = field("name");
  return (
    <div className="grid grid-cols-2 gap-4">
      <label className={`${LABEL} col-span-2`}>
        Card number
        <span className="relative block">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
            {...number.props}
            className="ui-field card-number tabular-nums"
            onChange={(e) => onCard({ ...card, number: formatCardNumber(e.target.value) })}
          />
          {network ? (
            <span className="pointer-events-none absolute inset-y-0 right-0 grid place-items-center">
              <Logo id={network} />
            </span>
          ) : null}
        </span>
        {number.error}
      </label>
      <label className={LABEL}>
        Expiry date
        <input
          type="text"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          {...expiry.props}
          onChange={(e) => onCard({ ...card, expiry: formatExpiry(e.target.value, card.expiry) })}
        />
        {expiry.error}
      </label>
      <label className={LABEL}>
        CVV
        <input
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder={"•".repeat(cvvLength(card.number))}
          {...cvv.props}
          onChange={(e) => onCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, cvvLength(card.number)) })}
        />
        <span className="font-normal text-[var(--text-muted)]">{network === "amex" ? "4 digits on the front" : "3 digits on the back"}</span>
        {cvv.error}
      </label>
      <label className={`${LABEL} col-span-2`}>
        Name on card
        <input type="text" autoComplete="cc-name" {...name.props} onChange={(e) => onCard({ ...card, name: e.target.value })} />
        {name.error}
      </label>
    </div>
  );
}

export function BankFields({ bank, onBank, banks, tried }: { bank: string; onBank: (b: string) => void; banks: Record<string, string> | null; tried: boolean }) {
  // Until Razorpay has said which banks are open, the big ones
  const popular = POPULAR_BANKS.filter((b) => !banks || banks[b.code]);
  const others = Object.entries(banks ?? {})
    .filter(([code]) => !popular.some((b) => b.code === code))
    .sort((a, b) => a[1].localeCompare(b[1]));
  const error = tried && !bank ? "Choose your bank." : undefined;
  return (
    <div role="group" aria-label="Your bank" aria-describedby={error ? "err-bank" : undefined} className="grid gap-4">
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {popular.map((b) => (
          <label
            key={b.code}
            className={`check-row min-w-0 border-b ${bank === b.code ? "border-[var(--ink)]" : "border-[var(--border-strong)]"}`}
          >
            <input id={`bank-${b.code}`} type="radio" name="pay-bank" value={b.code} checked={bank === b.code} onChange={() => onBank(b.code)} />
            {/* eslint-disable-next-line @next/next/no-img-element -- a tiny picture on Razorpay's site */}
            <img src={`${CDN}/bank/${b.code}.gif`} alt="" className="h-5 w-5 object-contain" onError={(e) => (e.currentTarget.style.display = "none")} />
            <span className="min-w-0 font-medium">{b.name}</span>
          </label>
        ))}
      </div>
      {others.length ? (
        <label className={LABEL}>
          Another bank
          <select className="ui-field" value={others.some(([c]) => c === bank) ? bank : ""} onChange={(e) => onBank(e.target.value)}>
            <option value="">Choose your bank</option>
            {others.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <FieldError id="err-bank">{error}</FieldError>
    </div>
  );
}

export function UpiNote() {
  return <p className="text-sm text-[var(--text-muted)]">On your phone, your UPI app opens. On a computer, you scan a QR code with your phone.</p>;
}
