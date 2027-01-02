import { SITE_CONFIG } from "@/data/config";
import { PRODUCTS, type Product, type ProductVariant } from "@/data/catalog";

/* What to offer in the bag while it is short of free delivery: first the
   sizes that reach it in one tap, then small packs (only until delivery is
   free in Hyderabad city, so the bag doesn't keep asking). Things unlike what is
   already in the bag come first. Nothing sold out, hidden, unpriced or
   already in the bag is offered, and nothing far dearer than the gap. */

export interface BagSuggestion {
  product: Product;
  variant: ProductVariant;
  price: number;
  // Adding one takes the bag over the next free-delivery threshold
  reaches: boolean;
}

// The next free-delivery threshold still to reach, or null past the last one
export function nextFreeDelivery(subtotal: number): { gap: number; where: string } | null {
  const hyd = SITE_CONFIG.freeDeliveryThresholdHyderabad;
  const india = SITE_CONFIG.freeDeliveryThresholdIndia;
  if (subtotal < hyd) return { gap: hyd - subtotal, where: "in Hyderabad city" };
  if (subtotal < india) return { gap: india - subtotal, where: "across India" };
  return null;
}

// Most an offer may cost beyond the gap it fills
const MAX_OVER_GAP = 200;

// A gift box is not offered beside something it already contains
const BOX_HOLDS: Record<string, string[]> = {
  "telangana-masala-combo": ["mutton-masala", "chicken-masala", "boti-masala", "talakaya-masala"],
  "panduga-pindi-box": ["sakinalu", "chekkalu", "ariselu", "bellam-gavvalu", "sunnundalu"],
};

export function suggestForBag(input: {
  subtotal: number;
  productIds: string[];
  max: number;
  hidden: (productId: string) => boolean;
  // Stock left; null while it is still loading
  available: (variantId: string) => number | null;
  price: (variant: ProductVariant) => number | null;
}): BagSuggestion[] {
  const next = nextFreeDelivery(input.subtotal);
  if (!next || input.subtotal <= 0) return [];
  const inBag = new Set(input.productIds);
  const uses: Record<string, number> = {};
  for (const p of PRODUCTS) if (inBag.has(p.id)) uses[p.category] = (uses[p.category] ?? 0) + 1;

  const choices: BagSuggestion[] = [];
  for (const product of PRODUCTS) {
    if (product.category === "handlooms" || inBag.has(product.id) || input.hidden(product.id)) continue;
    const box = product.category === "combos";
    const sharesContents = Object.entries(BOX_HOLDS).some(
      ([boxId, holds]) =>
        (product.id === boxId && holds.some((id) => inBag.has(id))) || (inBag.has(boxId) && holds.includes(product.id)),
    );
    if (sharesContents) continue;
    // Kitchen packs up to 500 g: 1 kg is a size to choose, not an add-on
    const sizes = (box ? product.variants : product.variants.slice(0, 2)).flatMap((variant) => {
      const price = input.price(variant);
      return typeof price === "number" && price > 0 && (input.available(variant.id) ?? 0) > 0 ? [{ variant, price }] : [];
    });
    sizes.sort((a, b) => a.price - b.price);
    const filler = sizes.find((s) => s.price >= next.gap && s.price <= next.gap + MAX_OVER_GAP);
    if (filler) choices.push({ product, ...filler, reaches: true });
    else if (!box && input.subtotal < SITE_CONFIG.freeDeliveryThresholdHyderabad && sizes[0] && sizes[0].price < next.gap) choices.push({ product, ...sizes[0], reaches: false });
  }

  const picked: BagSuggestion[] = [];
  while (picked.length < input.max && choices.length > 0) {
    choices.sort(
      (a, b) =>
        Number(b.reaches) - Number(a.reaches) ||
        (uses[a.product.category] ?? 0) - (uses[b.product.category] ?? 0) ||
        a.price - b.price,
    );
    const best = choices.shift()!;
    uses[best.product.category] = (uses[best.product.category] ?? 0) + 1;
    picked.push(best);
  }
  return picked;
}
