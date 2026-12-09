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

// Price per 100 g for a pack sold by weight ("250 g", "1 kg"), so sizes and
// products compare at a glance. Null for anything else (metres, boxes, mixed
// "400 g total" gift boxes) or when there is no price.
export function pricePer100g(price: number | null, weightOrMeasure: string): string | null {
  if (typeof price !== "number" || !SITE_CONFIG.showStarterPrices) return null;
  const m = /^(\d+(?:\.\d+)?)\s*(g|kg)$/.exec(weightOrMeasure.trim());
  if (!m) return null;
  const grams = Number(m[1]) * (m[2] === "kg" ? 1000 : 1);
  // A 100 g pack's price already is its price per 100 g
  if (!grams || grams === 100) return null;
  const per = (price / grams) * 100;
  return `₹${per.toLocaleString("en-IN", { maximumFractionDigits: 2 })} / 100 g`;
}

// GST and other amounts shown to the paisa: ₹27.62
export function formatInrPaise(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
