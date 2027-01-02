import { SITE_CONFIG } from "@/data/config";
import { countryName } from "@/lib/international";
import { computeTax } from "@/lib/store/tax";
import { istDate } from "@/lib/store/dates";
import type { Order } from "@/lib/store/types";

/* The GST invoice for an order (page /invoice). Figures come from the order
   and the same GST arithmetic the order page uses (lib/store/tax.ts): unit
   prices include GST, the coupon is spread over the lines, and the delivery
   charge is taxed at the highest rate of the goods it carries.

   Until the payment is received the page is a proforma invoice; a tax
   invoice is issued on payment. GST rules want the serial number no longer
   than 16 characters, so it is the order number without "TLG-". */

export type InvoiceKind = "tax" | "proforma";

export interface InvoiceLine {
  description: string;
  hsn: string;
  qty: number;
  unitPrice: number; // incl. GST
  gross: number;
  discount: number;
  taxable: number;
  rate: number;
  cgst: number;
  sgst: number;
  igst: number;
  amount: number; // what was paid for the line, incl. GST
}

export interface Invoice {
  kind: InvoiceKind;
  number: string;
  orderNumber: string;
  date: string; // YYYY-MM-DD, India time
  paidOn: string | null; // YYYY-MM-DD
  placeOfSupply: string;
  intraState: boolean;
  // Delivered outside India: zero-rated export, no GST on the invoice
  exportOrder: boolean;
  lines: InvoiceLine[];
  shipping: InvoiceLine | null;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  total: number;
  totalInWords: string;
}

export function invoiceNumber(orderNumber: string): string {
  return orderNumber.replace(/^TLG-/, "");
}

// When staff recorded the payment, from the order's history
export function paidOn(order: Order): string | null {
  const paid = order.history.find((h) => /^(Payment|Cash) received/.test(h.text));
  return paid ? istDate(new Date(paid.at)) : null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function invoiceFor(order: Order): Invoice | null {
  if (order.status === "cancelled") return null;
  const exportOrder = order.customer.zone === "international";
  const tax = computeTax(
    order.items.map((i) => ({ amount: i.unitPrice * i.qty, gstRate: i.gstRate })),
    order.discount,
    order.shipping,
    order.customer.state,
    exportOrder,
  );
  const lines: InvoiceLine[] = order.items.map((item, i) => {
    const t = tax.lines[i];
    return {
      description: `${item.name}, ${item.variantLabel}`,
      hsn: item.hsn,
      qty: item.qty,
      unitPrice: item.unitPrice,
      gross: round2(item.unitPrice * item.qty),
      discount: t.discountShare,
      taxable: t.taxable,
      rate: item.gstRate,
      cgst: t.cgst,
      sgst: t.sgst,
      igst: t.igst,
      amount: t.amount,
    };
  });
  const s = tax.order.shipping;
  const shipping: InvoiceLine | null =
    order.shipping > 0
      ? {
          description: "Delivery charge",
          hsn: "9968",
          qty: 1,
          unitPrice: order.shipping,
          gross: order.shipping,
          discount: 0,
          taxable: s.taxable,
          rate: s.rate,
          cgst: s.cgst,
          sgst: s.sgst,
          igst: s.igst,
          amount: s.amount,
        }
      : null;
  const paid = paidOn(order);
  const paidNow = order.payment !== "pending";
  const totalTax = round2(tax.order.cgst + tax.order.sgst + tax.order.igst);
  return {
    kind: paidNow ? "tax" : "proforma",
    number: invoiceNumber(order.number),
    orderNumber: order.number,
    date: paidNow && paid ? paid : istDate(new Date(order.createdAt)),
    paidOn: paidNow ? paid : null,
    placeOfSupply: exportOrder
      ? `Outside India (${countryName(order.customer.country)})`
      : order.customer.state || (order.customer.zone === "hyderabad" ? SITE_CONFIG.sellerState : ""),
    intraState: tax.order.kind === "intra",
    exportOrder,
    lines,
    shipping,
    taxable: tax.order.taxable,
    cgst: tax.order.cgst,
    sgst: tax.order.sgst,
    igst: tax.order.igst,
    totalTax,
    total: order.total,
    totalInWords: rupeesInWords(order.total),
  };
}

/* ---------- Amount in words (Indian system: lakh, crore) ---------- */

const ONES = [
  "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

// 0–999 in words; "" for 0
function below1000(n: number): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (h) parts.push(`${ONES[h]} hundred`);
  if (rest < 20) {
    if (rest) parts.push(ONES[rest]);
  } else {
    parts.push(ONES[rest % 10] ? `${TENS[Math.floor(rest / 10)]}-${ONES[rest % 10]}` : TENS[Math.floor(rest / 10)]);
  }
  return parts.join(" and ");
}

export function numberInWords(n: number): string {
  if (n === 0) return "zero";
  const crore = Math.floor(n / 10_000_000);
  const lakh = Math.floor((n % 10_000_000) / 100_000);
  const thousand = Math.floor((n % 100_000) / 1000);
  const rest = n % 1000;
  const parts: string[] = [];
  if (crore) parts.push(`${numberInWords(crore)} crore`);
  if (lakh) parts.push(`${below1000(lakh)} lakh`);
  if (thousand) parts.push(`${below1000(thousand)} thousand`);
  if (rest) parts.push(below1000(rest));
  return parts.join(" ");
}

// ₹1,234.50 → "Rupees one thousand two hundred and thirty-four and fifty paise only"
export function rupeesInWords(amount: number): string {
  const paise = Math.round(amount * 100);
  const rupees = Math.floor(paise / 100);
  const p = paise % 100;
  const words = `Rupees ${numberInWords(rupees)}`;
  const tail = p ? ` and ${numberInWords(p)} paise` : "";
  const text = `${words}${tail} only`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
