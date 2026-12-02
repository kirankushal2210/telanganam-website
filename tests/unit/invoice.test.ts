// The GST invoice (src/lib/invoice.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { invoiceFor, invoiceNumber, numberInWords, rupeesInWords } from "@/lib/invoice";
import type { Order } from "@/lib/store/types";

function order(over: Partial<Order> = {}): Order {
  return {
    number: "TLG-251127-001ABC",
    createdAt: "2026-11-27T05:30:00.000Z",
    customer: {
      name: "Lakshmi",
      phone: "9876543210",
      email: "",
      address: "1-2-3 Street",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500001",
      zone: "hyderabad",
    },
    giftNote: "",
    items: [
      {
        productId: "mutton-masala",
        slug: "mutton-masala",
        variantId: "mutton-masala-250g",
        name: "Mutton Masala",
        te: "",
        image: "",
        variantLabel: "250 g pack",
        sku: "TLG-MM-250",
        hsn: "0910",
        gstRate: 5,
        qty: 2,
        unitPrice: 330,
        batches: [],
      },
    ],
    subtotal: 660,
    couponCode: null,
    discount: 0,
    shipping: 79,
    total: 739,
    status: "placed",
    payment: "pending",
    courier: "",
    awb: "",
    returnRequest: null,
    staffNotes: [],
    history: [{ at: "2026-11-27T05:30:00.000Z", text: "Order placed, awaiting payment", by: "customer" }],
    ...over,
  };
}

test("invoice number: the order number without TLG-, at most 16 characters", () => {
  assert.equal(invoiceNumber("TLG-251127-001ABC"), "251127-001ABC");
  assert.ok(invoiceNumber("TLG-251127-001ABC").length <= 16);
});

test("unpaid order: proforma invoice dated when the order was placed", () => {
  const inv = invoiceFor(order())!;
  assert.equal(inv.kind, "proforma");
  assert.equal(inv.date, "2026-11-27");
  assert.equal(inv.paidOn, null);
});

test("paid order: tax invoice dated when staff recorded the payment", () => {
  const inv = invoiceFor(
    order({
      payment: "paid",
      history: [
        { at: "2026-11-27T05:30:00.000Z", text: "Order placed, awaiting payment", by: "customer" },
        { at: "2026-11-28T10:00:00.000Z", text: "Payment received (UPI)", by: "staff" },
      ],
    }),
  )!;
  assert.equal(inv.kind, "tax");
  assert.equal(inv.date, "2026-11-28");
  assert.equal(inv.paidOn, "2026-11-28");
});

test("lines: GST worked back from the inclusive price, split CGST + SGST in Telangana", () => {
  const inv = invoiceFor(order())!;
  assert.equal(inv.intraState, true);
  assert.equal(inv.placeOfSupply, "Telangana");
  const [line] = inv.lines;
  assert.equal(line.gross, 660);
  assert.equal(line.taxable, 628.57);
  assert.equal(line.cgst + line.sgst, 31.43);
  assert.equal(line.igst, 0);
  assert.ok(inv.shipping);
  assert.equal(inv.shipping!.amount, 79);
  assert.equal(inv.shipping!.rate, 5);
  // Everything adds up to what the customer paid
  const paid = inv.taxable + inv.totalTax;
  assert.equal(Math.round(paid * 100) / 100, 739);
  assert.equal(inv.total, 739);
});

test("outside Telangana: IGST only", () => {
  const inv = invoiceFor(order({ customer: { ...order().customer, state: "Karnataka", zone: "india" } }))!;
  assert.equal(inv.intraState, false);
  assert.equal(inv.cgst, 0);
  assert.equal(inv.sgst, 0);
  assert.ok(inv.igst > 0);
});

test("cancelled orders have no invoice", () => {
  assert.equal(invoiceFor(order({ status: "cancelled" })), null);
});

test("amounts in words follow the Indian system", () => {
  assert.equal(numberInWords(0), "zero");
  assert.equal(numberInWords(45), "forty-five");
  assert.equal(numberInWords(739), "seven hundred and thirty-nine");
  assert.equal(numberInWords(1_000), "one thousand");
  assert.equal(numberInWords(123_456), "one lakh twenty-three thousand four hundred and fifty-six");
  assert.equal(numberInWords(12_345_678), "one crore twenty-three lakh forty-five thousand six hundred and seventy-eight");
  assert.equal(rupeesInWords(739), "Rupees seven hundred and thirty-nine only");
  assert.equal(rupeesInWords(1234.5), "Rupees one thousand two hundred and thirty-four and fifty paise only");
});
