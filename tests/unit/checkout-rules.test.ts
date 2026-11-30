// Phone and PIN checks, and the PIN-to-state backup (src/lib/validate.ts,
// src/lib/pincode.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { isHyderabadPin, isPin, normalisePhone } from "@/lib/validate";
import { INDIAN_STATES, stateFromPin } from "@/lib/pincode";

test("mobile numbers: 10 digits starting 6–9, with or without +91 / 0", () => {
  assert.equal(normalisePhone("9876543210"), "9876543210");
  assert.equal(normalisePhone("+91 98765 43210"), "9876543210");
  assert.equal(normalisePhone("09876543210"), "9876543210");
  assert.equal(normalisePhone("5876543210"), null);
  assert.equal(normalisePhone("98765"), null);
});

test("PIN codes", () => {
  assert.ok(isPin("500038"));
  assert.ok(!isPin("050038"));
  assert.ok(!isPin("50003"));
  assert.ok(isHyderabadPin("500100"));
  assert.ok(!isHyderabadPin("500101"));
});

test("PIN backup: the state from the PIN when India Post is down", () => {
  const cases: [string, string | null][] = [
    ["500038", "Telangana"],
    ["509001", "Telangana"],
    ["520001", "Andhra Pradesh"],
    ["400001", "Maharashtra"],
    ["403001", "Goa"],
    ["560001", "Karnataka"],
    ["600001", "Tamil Nadu"],
    ["682001", "Kerala"],
    ["110001", "Delhi"],
    ["700001", "West Bengal"],
    ["737101", "Sikkim"],
    ["781001", "Assam"],
    ["834001", "Jharkhand"],
    ["800001", "Bihar"],
    // Shared prefixes are left for the shopper to choose
    ["160055", null],
    ["396210", null],
    ["605001", null],
    ["813210", null],
    ["12345", null],
  ];
  for (const [pin, state] of cases) assert.equal(stateFromPin(pin), state, pin);
});

test("PIN backup only ever names a state from the checkout list", () => {
  for (let p = 100; p <= 999; p++) {
    const s = stateFromPin(`${p}001`);
    if (s) assert.ok((INDIAN_STATES as readonly string[]).includes(s), `${p} → ${s}`);
  }
});
