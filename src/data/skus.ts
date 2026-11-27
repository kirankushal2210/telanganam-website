import {
  PRODUCTS,
  type Product,
  type ProductSubType,
  type ProductVariant,
} from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";

// Stock-keeping details for every size: SKU code, shipping weight and the
// HSN code + GST rate used on invoices and in the GST report.
// HSN codes and rates are working values: confirm them with your CA
// before the first GST invoice goes out.

interface TaxClass {
  hsn: string;
  gstRate: number; // percent
  hsnLabel: string;
}

const TAX_BY_SUBTYPE: Record<ProductSubType, TaxClass> = {
  "spice-blend": { hsn: "0910", gstRate: 5, hsnLabel: "Mixed spices" },
  savoury: { hsn: "2106", gstRate: 5, hsnLabel: "Namkeen / savoury snacks" },
  sweet: { hsn: "2106", gstRate: 5, hsnLabel: "Sweets / mithai" },
  silk: { hsn: "5007", gstRate: 5, hsnLabel: "Woven silk fabric (sarees)" },
  cotton: { hsn: "5208", gstRate: 5, hsnLabel: "Woven cotton fabric" },
  fabric: { hsn: "5208", gstRate: 5, hsnLabel: "Woven cotton fabric" },
  "gift-box": { hsn: "2106", gstRate: 5, hsnLabel: "Food gift box" },
};

// Days a food batch keeps, from the day it is made
const SHELF_LIFE_DAYS: Partial<Record<ProductSubType, number>> = {
  "spice-blend": 180,
  savoury: 45,
  sweet: 30,
  "gift-box": 30,
};

export interface VariantMeta {
  sku: string;
  weightGrams: number; // packed shipping weight
  hsn: string;
  hsnLabel: string;
  gstRate: number;
  // Food is tracked in dated batches; everything else as a plain count
  isFood: boolean;
  shelfLifeDays: number | null;
  // Food: a batch with fewer days than this left is not sold
  minDaysLeft: number;
}

// "250 g" → 250, "1 kg" → 1000, "1.25 kg" → 1250; null for metres etc.
function parseGrams(measure: string): number | null {
  const m = measure.match(/([\d.]+)\s*(kg|g)\b/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2].toLowerCase() === "kg" ? Math.round(n * 1000) : Math.round(n);
}

function shippingWeight(product: Product, variant: ProductVariant): number {
  const grams = parseGrams(variant.weightOrMeasure);
  // Packaging adds about 10% (min 50 g) to food
  if (grams) return grams + Math.max(50, Math.round(grams * 0.1));
  if (product.id === "telanganam-utsav-hamper") return 2500;
  if (product.subType === "silk") return 900;
  if (product.subType === "fabric") {
    const metres = parseFloat(variant.weightOrMeasure) || 1;
    return Math.round(metres * 150) + 100;
  }
  return 600; // cotton sarees and dupattas
}

const META = new Map<string, VariantMeta>();
for (const product of PRODUCTS) {
  const tax = TAX_BY_SUBTYPE[product.subType];
  const isFood = product.category === "masalas" || product.category === "pindi-vantalu";
  for (const variant of product.variants) {
    META.set(variant.id, {
      sku: `TLG-${variant.id.toUpperCase()}`,
      weightGrams: shippingWeight(product, variant),
      hsn: tax.hsn,
      hsnLabel: tax.hsnLabel,
      gstRate: tax.gstRate,
      isFood,
      shelfLifeDays: isFood ? (SHELF_LIFE_DAYS[product.subType] ?? 30) : null,
      minDaysLeft: isFood
        ? ((SITE_CONFIG.minShelfDaysLeft as Partial<Record<ProductSubType, number>>)[product.subType] ?? 7)
        : 0,
    });
  }
}

export function getVariantMeta(variantId: string): VariantMeta | undefined {
  return META.get(variantId);
}

export interface CatalogVariantRef {
  product: Product;
  variant: ProductVariant;
  meta: VariantMeta;
}

// Every size of every product, in catalogue order
export const ALL_VARIANTS: CatalogVariantRef[] = PRODUCTS.flatMap((product) =>
  product.variants.map((variant) => ({
    product,
    variant,
    meta: META.get(variant.id)!,
  })),
);

export function findVariant(variantId: string): CatalogVariantRef | undefined {
  return ALL_VARIANTS.find((v) => v.variant.id === variantId);
}
