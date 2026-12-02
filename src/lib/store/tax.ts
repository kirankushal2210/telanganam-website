import { SITE_CONFIG } from "@/data/config";
import type { LineTax, OrderTax } from "@/lib/store/types";

/* GST inside an order. Prices include GST, so the tax is worked backwards
   from what the customer pays:
     taxable value = amount ÷ (1 + rate)     GST = amount − taxable value
   The coupon is spread over the lines in proportion to their value, so each
   line's GST is on what was actually paid. Delivered in the seller's state:
   half CGST + half SGST; anywhere else: all IGST. Worked in paise so the
   parts always add up to the total exactly. Rates and the delivery-charge
   rule are working values for the CA to confirm. */

export interface TaxLineInput {
  amount: number; // unit price × qty, in rupees
  gstRate: number; // percent
}

const toPaise = (rupees: number) => Math.round(rupees * 100);
const toRupees = (paise: number) => paise / 100;

// Splits `total` paise over `weights` in proportion, largest remainder first,
// so the shares add up to exactly `total`
function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((n, w) => n + w, 0);
  if (sum <= 0 || total <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const shares = raw.map(Math.floor);
  let left = total - shares.reduce((n, s) => n + s, 0);
  const order = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac);
  for (const { i } of order) {
    if (left <= 0) break;
    shares[i] += 1;
    left -= 1;
  }
  return shares;
}

function lineTax(amountPaise: number, discountPaise: number, rate: number, intra: boolean): LineTax {
  const taxablePaise = Math.round(amountPaise / (1 + rate / 100));
  const gstPaise = amountPaise - taxablePaise;
  const cgstPaise = intra ? Math.round(gstPaise / 2) : 0;
  return {
    amount: toRupees(amountPaise),
    discountShare: toRupees(discountPaise),
    taxable: toRupees(taxablePaise),
    cgst: toRupees(cgstPaise),
    sgst: intra ? toRupees(gstPaise - cgstPaise) : 0,
    igst: intra ? 0 : toRupees(gstPaise),
  };
}

export function isIntraState(deliveryState: string | undefined) {
  return (deliveryState ?? "").trim().toLowerCase() === SITE_CONFIG.sellerState.toLowerCase();
}

// exportOrder: delivered outside India. Export of goods is zero-rated, so
// no GST is inside the price and the whole amount is the taxable value.
// (Working rule for the CA to confirm: it assumes supply under LUT/bond.)
export function computeTax(
  lines: TaxLineInput[],
  discount: number,
  shipping: number,
  deliveryState: string | undefined,
  exportOrder = false,
): { lines: LineTax[]; order: OrderTax } {
  const intra = !exportOrder && isIntraState(deliveryState);
  const rateOf = (rate: number) => (exportOrder ? 0 : rate);
  const gross = lines.map((l) => toPaise(l.amount));
  const shares = allocate(toPaise(discount), gross);
  const lineTaxes = lines.map((l, i) => lineTax(gross[i] - shares[i], shares[i], rateOf(l.gstRate), intra));
  const shippingRate = rateOf(lines.reduce((m, l) => Math.max(m, l.gstRate), 0));
  const shippingTax = { ...lineTax(toPaise(shipping), 0, shippingRate, intra), rate: shippingRate };
  const all = [...lineTaxes, shippingTax];
  const add = (k: "taxable" | "cgst" | "sgst" | "igst") =>
    toRupees(all.reduce((n, t) => n + toPaise(t[k]), 0));
  return {
    lines: lineTaxes,
    order: {
      kind: exportOrder ? "export" : intra ? "intra" : "inter",
      taxable: add("taxable"),
      cgst: add("cgst"),
      sgst: add("sgst"),
      igst: add("igst"),
      shipping: shippingTax,
    },
  };
}
