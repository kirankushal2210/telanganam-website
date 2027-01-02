"use client";

import React from "react";
import { Banknote, CreditCard, Landmark } from "lucide-react";
import { FloatField } from "@/components/shop/FloatField";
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

// The picture on a way-to-pay tile
export function MethodIcon({ method }: { method: PayMethod }) {
  if (method === "upi")
    return (
      <span className="flex gap-1">
        <Logo id="googlepay" />
        <Logo id="phonepe" />
      </span>
    );
  const Icon = method === "cod" ? Banknote : method === "netbanking" ? Landmark : CreditCard;
  return <Icon aria-hidden="true" strokeWidth={1.4} className="h-7 w-7 shrink-0 text-[var(--text-muted)]" />;
}

// The apps' own colours, dark enough for white words
export const UPI_APPS = [
  { id: "googlepay", name: "Google Pay", colour: "#000000" },
  { id: "phonepe", name: "PhonePe", colour: "#5f259f" },
  { id: "paytm", name: "Paytm", colour: "#002e6e" },
];
export function UpiAppIcon({ id }: { id: string }) {
  return (
    <span aria-hidden="true" className="grid h-5 w-5 shrink-0 place-items-center rounded-[4px] bg-white p-0.5 sm:h-7 sm:w-7">
      {/* eslint-disable-next-line @next/next/no-img-element -- a tiny SVG on Razorpay's site */}
      <img src={`${CDN}/${LOGOS[id].src}`} alt="" className="h-full w-full object-contain" onError={(e) => (e.currentTarget.parentElement!.style.display = "none")} />
    </span>
  );
}

export function CardFields({ card, onCard, tried, abroad }: { card: CardInput; onCard: (c: CardInput) => void; tried: boolean; abroad: boolean }) {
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
        placeholder: " ",
        required: true,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? `err-card-${k}` : undefined,
        onBlur: () => setLeft((l) => ({ ...l, [k]: true })),
      },
    };
  };
  const number = field("number"), expiry = field("expiry"), cvv = field("cvv"), name = field("name");
  const logos = network ? [network] : abroad ? ["visa", "mastercard"] : ["visa", "mastercard", "rupay"];
  return (
    <div className="grid grid-cols-2 gap-3">
      <FloatField
        id="card-number"
        label="Card number"
        className="col-span-2"
        error={number.error}
        end={logos.map((id) => (
          <Logo key={id} id={id} />
        ))}
      >
        <input
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          {...number.props}
          className="ui-field card-number tabular-nums"
          onChange={(e) => onCard({ ...card, number: formatCardNumber(e.target.value) })}
        />
      </FloatField>
      <FloatField id="card-expiry" label="Expiry (MM/YY)" error={expiry.error}>
        <input type="text" inputMode="numeric" autoComplete="cc-exp" {...expiry.props} onChange={(e) => onCard({ ...card, expiry: formatExpiry(e.target.value, card.expiry) })} />
      </FloatField>
      <FloatField id="card-cvv" label="CVV" error={cvv.error} help={network === "amex" ? "The 4 digits on the front of your card." : "The 3 digits on the back of your card."}>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
          {...cvv.props}
          onChange={(e) => onCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, cvvLength(card.number)) })}
        />
      </FloatField>
      <FloatField id="card-name" label="Name on card" className="col-span-2" error={name.error}>
        <input type="text" autoComplete="cc-name" {...name.props} onChange={(e) => onCard({ ...card, name: e.target.value })} />
      </FloatField>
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
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {popular.map((b) => (
          <label
            key={b.code}
            className={`check-row min-h-[52px] min-w-0 rounded-[6px] border px-3 ${bank === b.code ? "border-[var(--ink)]" : "border-[var(--border)]"}`}
          >
            <input id={`bank-${b.code}`} type="radio" name="pay-bank" value={b.code} checked={bank === b.code} onChange={() => onBank(b.code)} />
            {/* eslint-disable-next-line @next/next/no-img-element -- a tiny picture on Razorpay's site */}
            <img src={`${CDN}/bank/${b.code}.gif`} alt="" className="h-5 w-5 object-contain" onError={(e) => (e.currentTarget.style.display = "none")} />
            <span className="min-w-0 font-medium">{b.name}</span>
          </label>
        ))}
      </div>
      {others.length ? (
        <FloatField id="other-bank" label="Another bank">
          <select id="other-bank" className="ui-field" value={others.some(([c]) => c === bank) ? bank : ""} onChange={(e) => onBank(e.target.value)}>
            <option value="">Choose your bank</option>
            {others.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </FloatField>
      ) : null}
      <FieldError id="err-bank">{error}</FieldError>
    </div>
  );
}
