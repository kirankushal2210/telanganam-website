import { SITE_CONFIG } from "@/data/config";

/* Orders from outside India. Shared by the browser and the server, so both
   agree on which countries are served, which products travel, and what an
   amount is roughly worth in another currency. Everything is priced and
   charged in rupees; conversions are only a guide. */

export const INDIA = "IN";

export interface Country {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  currency: string; // ISO 4217
}

export const COUNTRIES: readonly Country[] = SITE_CONFIG.international.countries;

export const internationalEnabled = () => SITE_CONFIG.international.enabled && COUNTRIES.length > 0;

export function countryByCode(code: string | null | undefined): Country | null {
  const c = (code ?? "").trim().toUpperCase();
  return COUNTRIES.find((x) => x.code === c) ?? null;
}

// true for a served country other than India
export function isInternational(code: string | null | undefined): boolean {
  const c = (code ?? "").trim().toUpperCase();
  return c !== "" && c !== INDIA && internationalEnabled() && countryByCode(c) !== null;
}

export function countryName(code: string | null | undefined): string {
  const c = (code ?? "").trim().toUpperCase();
  if (!c || c === INDIA) return "India";
  return countryByCode(c)?.name ?? c;
}

// The delivery charge outside India is confirmed on WhatsApp until a rate
// is set in config
export const internationalShippingSet = () => SITE_CONFIG.international.shipping !== null;

/* ---------- Currency guide ---------- */

export const INR = "INR";

// Currencies that have a rate, INR first, each once
export function currencyOptions(): string[] {
  const seen = new Set<string>([INR]);
  for (const c of COUNTRIES) if (SITE_CONFIG.international.rates[c.currency]) seen.add(c.currency);
  return [...seen];
}

export const isCurrency = (code: string) => code === INR || Boolean(SITE_CONFIG.international.rates[code]);

// A rupee amount in another currency, e.g. "≈ US$12" → "US$12" (the ≈ is
// added where it is shown). null for rupees or an unknown currency.
export function approxAmount(inr: number, currency: string): string | null {
  if (currency === INR) return null;
  const rate = SITE_CONFIG.international.rates[currency];
  if (!rate || !Number.isFinite(inr)) return null;
  const value = inr * rate;
  // Small units (dinar, rial) need the decimals; others read better whole
  const digits = value < 20 ? 2 : 0;
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(digits)}`;
  }
}
