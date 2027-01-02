// The card fields at checkout (src/lib/payments/card.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { cardErrors, cardForRazorpay, cardNetwork, formatCardNumber, formatExpiry } from "@/lib/payments/card";

const good = { number: "4100 2800 0000 1007", name: "Asha Rao", expiry: "12/30", cvv: "123" };
const now = new Date(2027, 0, 2);

test("the card's network is known from its first digits", () => {
  assert.deepEqual(
    ["4100", "5500", "2221", "6070", "6521", "371449", "9999", ""].map(cardNetwork),
    ["visa", "mastercard", "mastercard", "rupay", "rupay", "amex", null, null],
  );
});

test("numbers and dates are spaced as they are on the card", () => {
  assert.equal(formatCardNumber("4100280000001007"), "4100 2800 0000 1007");
  assert.equal(formatCardNumber("371449635398431"), "3714 496353 98431");
  assert.deepEqual(["5", "12", "1230", "12/2030"].map((v) => formatExpiry(v)), ["05/", "12/", "12/30", "12/30"]);
  // Deleting works past the slash
  assert.equal(formatExpiry("12", "12/"), "12");
});

test("mistakes are caught before anything is sent", () => {
  assert.deepEqual(cardErrors(good, now), {});
  assert.deepEqual(Object.keys(cardErrors({ number: "", name: " ", expiry: "", cvv: "" }, now)).sort(), ["cvv", "expiry", "name", "number"]);
  assert.match(cardErrors({ ...good, number: "4100 2800 0000 1008" }, now).number!, /look right/);
  assert.match(cardErrors({ ...good, expiry: "12/26" }, now).expiry!, /expired/);
  assert.equal(cardErrors({ ...good, expiry: "01/27" }, now).expiry, undefined);
  assert.ok(cardErrors({ ...good, expiry: "13/30" }, now).expiry);
  assert.ok(cardErrors({ ...good, number: "371449635398431" }, now).cvv);
});

test("Razorpay gets the card in its own field names", () => {
  assert.deepEqual(cardForRazorpay(good), {
    "card[number]": "4100280000001007", "card[name]": "Asha Rao", "card[expiry_month]": "12", "card[expiry_year]": "30", "card[cvv]": "123",
  });
});
