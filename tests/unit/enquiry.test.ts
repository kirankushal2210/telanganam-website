// Booking enquiry rules shared by the form and POST /api/enquiry
// (src/lib/enquiry-rules.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkEnquiry, enquiryRef } from "@/lib/enquiry-rules";
import { BOOKING_SERVICES, CATERING_DISHES } from "@/data/services";

const TODAY = "2026-12-01";
const good = {
  service: BOOKING_SERVICES[0],
  date: "2026-12-20",
  guests: "150",
  area: "Kompally, Hyderabad",
  servingStyle: "Buffet setup",
  dishes: [CATERING_DISHES[0].name],
  name: "  Ravi   Kumar ",
  phone: "+91 98765 43210",
  notes: "Veg and non-veg",
  marketingOptIn: false,
};

test("a complete enquiry passes and is tidied", () => {
  const r = checkEnquiry(good, TODAY);
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.value.name, "Ravi Kumar");
  assert.equal(r.value.phone, "9876543210");
  assert.equal(r.value.guests, "150");
});

test("only service, name and mobile are required", () => {
  const r = checkEnquiry({ service: BOOKING_SERVICES[1], name: "Asha", phone: "9876500000" }, TODAY);
  assert.equal(r.ok, true);
});

test("missing or wrong required fields are each named", () => {
  const r = checkEnquiry({ service: "", name: "", phone: "12345" }, TODAY);
  assert.equal(r.ok, false);
  if (r.ok) return;
  assert.ok(r.errors.service);
  assert.ok(r.errors.name);
  assert.match(r.errors.phone ?? "", /10-digit/);
});

test("a service that is not on the list is refused", () => {
  const r = checkEnquiry({ ...good, service: "Free car" }, TODAY);
  assert.equal(r.ok, false);
});

test("event date: not in the past, not more than two years ahead", () => {
  assert.equal(checkEnquiry({ ...good, date: "2026-11-30" }, TODAY).ok, false);
  assert.equal(checkEnquiry({ ...good, date: TODAY }, TODAY).ok, true);
  assert.equal(checkEnquiry({ ...good, date: "2029-01-01" }, TODAY).ok, false);
  assert.equal(checkEnquiry({ ...good, date: "not-a-date" }, TODAY).ok, false);
});

test("guests: whole number from 1 to 5,000", () => {
  assert.equal(checkEnquiry({ ...good, guests: "0" }, TODAY).ok, false);
  assert.equal(checkEnquiry({ ...good, guests: "12.5" }, TODAY).ok, false);
  assert.equal(checkEnquiry({ ...good, guests: "5001" }, TODAY).ok, false);
  assert.equal(checkEnquiry({ ...good, guests: "5000" }, TODAY).ok, true);
});

test("dishes must come from the menu; long notes are refused", () => {
  assert.equal(checkEnquiry({ ...good, dishes: ["Pizza"] }, TODAY).ok, false);
  assert.equal(checkEnquiry({ ...good, notes: "x".repeat(1001) }, TODAY).ok, false);
});

test("odd input (not an object, wrong types) is refused, not crashed on", () => {
  assert.equal(checkEnquiry(null, TODAY).ok, false);
  assert.equal(checkEnquiry({ service: 5, name: ["a"], phone: {} }, TODAY).ok, false);
});

test("reference looks like ENQ-YYMMDD-XXXXXX in India time", () => {
  const ref = enquiryRef(new Date("2026-11-30T20:00:00Z"), () => 0);
  assert.equal(ref, "ENQ-261201-AAAAAA");
});
