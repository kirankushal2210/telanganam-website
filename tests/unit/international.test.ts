// Orders from outside India: validation, exportable products, the currency
// guide (src/lib/international.ts, validate.ts, catalog.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { PRODUCTS, isExportable } from "@/data/catalog";
import { approxAmount, countryName, currencyOptions, isInternational } from "@/lib/international";
import { isPostcode, normaliseIntlPhone } from "@/lib/validate";

test("international phone: country code and 7 to 15 digits, returned as +digits", () => {
  assert.equal(normaliseIntlPhone("+971 50 123 4567"), "+971501234567");
  assert.equal(normaliseIntlPhone("00 44 7700 900123"), "+447700900123");
  assert.equal(normaliseIntlPhone("+1 (212) 555-0100"), "+12125550100");
  // No country-code prefix: not accepted as international
  assert.equal(normaliseIntlPhone("9876543210"), null);
  assert.equal(normaliseIntlPhone("+123"), null);
  assert.equal(normaliseIntlPhone("+0 123 456 789"), null);
  assert.equal(normaliseIntlPhone("1234567890123456"), null);
});

test("postcode: 3 to 10 letters, digits, spaces or hyphens", () => {
  for (const ok of ["00000", "SW1A 1AA", "10001", "2000", "M5V 3L9", "123-4567"]) assert.ok(isPostcode(ok), ok);
  for (const bad of ["", "12", "a".repeat(11), "12#45", " "]) assert.equal(isPostcode(bad), false, JSON.stringify(bad));
});

test("exportable: fresh sweets and their boxes stay in India, the rest travel", () => {
  const by = (id: string) => PRODUCTS.find((p) => p.id === id)!;
  assert.equal(isExportable(by("telangana-masala-combo")), true);
  assert.equal(isExportable(by("panduga-pindi-box")), false);
  assert.equal(isExportable(by("telanganam-utsav-hamper")), false);
  for (const p of PRODUCTS) {
    if (p.subType === "sweet") assert.equal(isExportable(p), false, p.id);
    if (p.subType === "spice-blend" || p.subType === "savoury" || p.category === "handlooms") assert.equal(isExportable(p), true, p.id);
  }
  assert.equal(isExportable({ ...by("ariselu"), exportable: true }), true);
});

test("countries: served codes only, India by name", () => {
  assert.equal(isInternational("AE"), true);
  assert.equal(isInternational("ae"), true);
  assert.equal(isInternational("IN"), false);
  assert.equal(isInternational(""), false);
  assert.equal(isInternational("ZZ"), false);
  assert.equal(countryName(undefined), "India");
  assert.equal(countryName("AE"), "United Arab Emirates");
});

test("currency guide: rupees stay blank, others convert with sensible decimals", () => {
  assert.equal(approxAmount(999, "INR"), null);
  assert.equal(approxAmount(999, "XXX"), null);
  // Small amounts keep two decimals, larger ones are whole
  assert.match(approxAmount(999, "USD")!, /^\$\d+\.\d{2}$/);
  assert.match(approxAmount(9999, "USD")!, /^\$\d+$/);
  assert.match(approxAmount(9999, "AED")!, /AED\s?\d+/);
  // Kuwaiti dinar: a few dinars, so decimals are kept
  assert.match(approxAmount(999, "KWD")!, /\d\.\d{2}/);
  assert.equal(currencyOptions()[0], "INR");
  assert.ok(currencyOptions().includes("USD"));
  assert.equal(new Set(currencyOptions()).size, currencyOptions().length);
});
