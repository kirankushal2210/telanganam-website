import { SITE_CONFIG } from "@/data/config";

export function formatPrice(
  price: number | null,
  unitLabel?: string,
): string {
  if (typeof price !== "number" || !SITE_CONFIG.showStarterPrices) {
    return "Price on WhatsApp";
  }
  const formatted = `₹${price.toLocaleString("en-IN")}`;
  return unitLabel ? `${formatted} / ${unitLabel}` : formatted;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

// GST and other amounts shown to the paisa: ₹27.62
export function formatInrPaise(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
