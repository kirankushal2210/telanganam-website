import { SITE_CONFIG } from "@/data/config";

/* The ways to pay that checkout offers. All but cash on delivery are paid
   through Razorpay before the order is placed. */

export type PayMethod = "upi" | "debit" | "credit" | "netbanking" | "cod";

export interface PayOption {
  id: PayMethod;
  label: string;
  hint: string;
}

const ONLINE: PayOption[] = [
  { id: "upi", label: "UPI", hint: "Any UPI app" },
  { id: "debit", label: "Debit card", hint: "" },
  { id: "credit", label: "Credit card", hint: "" },
  { id: "netbanking", label: "Net banking", hint: "All major banks" },
];
const COD: PayOption = { id: "cod", label: "Cash on delivery", hint: "Pay in cash when your parcel arrives" };

export function codOffered(abroad: boolean, total: number): boolean {
  const { enabled, maxOrder } = SITE_CONFIG.cashOnDelivery;
  return enabled && !abroad && (maxOrder === null || total <= maxOrder);
}

// UPI and net banking need an Indian bank account
export function payOptions({ online, abroad, total }: { online: boolean; abroad: boolean; total: number }): PayOption[] {
  const cards = ONLINE.filter((o) => o.id === "debit" || o.id === "credit");
  return [...(online ? (abroad ? cards : ONLINE) : []), ...(codOffered(abroad, total) ? [COD] : [])];
}

// Razorpay's codes for the banks shown first
export const POPULAR_BANKS = [
  { code: "SBIN", name: "SBI" },
  { code: "HDFC", name: "HDFC Bank" },
  { code: "ICIC", name: "ICICI Bank" },
  { code: "UTIB", name: "Axis Bank" },
  { code: "KKBK", name: "Kotak" },
  { code: "PUNB_R", name: "PNB" },
];

// One line for the bag, product and help pages
export const payText = (online: boolean) =>
  online
    ? `UPI, debit card, credit card${SITE_CONFIG.cashOnDelivery.enabled ? ", net banking or cash on delivery" : " or net banking"}`
    : SITE_CONFIG.cashOnDelivery.enabled
      ? "cash on delivery within India"
      : "";
