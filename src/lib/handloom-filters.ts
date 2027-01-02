import type { Product, ProductColour } from "@/data/catalog";

/* The colour and price choices on the Handlooms page. Colours come from the
   catalogue (`colours`), so a choice shows only when something has it. A
   product is in a price band when any of its sizes is. */

export const COLOURS: { value: ProductColour; label: string; swatch: string }[] = [
  { value: "red", label: "Red", swatch: "#9e1b34" },
  { value: "yellow", label: "Yellow", swatch: "#dd9a17" },
  { value: "green", label: "Green", swatch: "#1f4f38" },
  { value: "blue", label: "Blue", swatch: "#1f3160" },
  { value: "purple", label: "Purple", swatch: "#75195f" },
];

const PRICE_BANDS: { value: string; label: string; fits: (price: number) => boolean }[] = [
  { value: "under-2000", label: "Under ₹2,000", fits: (n) => n < 2000 },
  { value: "2000-5000", label: "₹2,000 to ₹5,000", fits: (n) => n >= 2000 && n <= 5000 },
  { value: "5000-10000", label: "₹5,000 to ₹10,000", fits: (n) => n >= 5000 && n <= 10000 },
  { value: "over-10000", label: "Over ₹10,000", fits: (n) => n > 10000 },
];

export const PRICE_OPTIONS = PRICE_BANDS.map(({ value, label }) => ({ value, label }));

export const coloursOf = (products: Product[]) =>
  COLOURS.filter((c) => products.some((p) => p.colours?.includes(c.value)));

export const inPriceBand = (prices: (number | null)[], band: string) => {
  const found = PRICE_BANDS.find((b) => b.value === band);
  return !found || prices.some((n) => n !== null && found.fits(n));
};
