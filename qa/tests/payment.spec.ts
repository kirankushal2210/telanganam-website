import { test, expect, blocked } from "./helpers";

/* Payment Agent: Razorpay on/off state, server-side amount and signature
   checks. A real payment needs Razorpay test keys (BLOCKED until added). */

test.describe("@payment Razorpay", () => {
  test("the server reports whether online payment is on", async ({ request }) => {
    const r = await request.get("/api/payments/razorpay");
    expect(r.status()).toBe(200);
    const b = await r.json();
    test.info().annotations.push({ type: "STATE", description: `Online payment enabled: ${b.enabled}` });
    expect(typeof b.enabled).toBe("boolean");
    if (b.enabled) expect(b.keyId).toMatch(/^rzp_(test|live)_/);
  });

  test("with payment off, a payment order is refused with 503", async ({ request }) => {
    const on = (await (await request.get("/api/payments/razorpay")).json()).enabled;
    test.skip(on, "Payment is switched on: this check is for the off state");
    const r = await request.post("/api/payments/razorpay", { data: { number: "TLG-261204-001", lines: [{ variantId: "mutton-masala-100g", qty: 1 }], pincode: "500038", expectedTotal: 1 } });
    expect(r.status()).toBe(503);
  });

  test("a forged payment signature is not accepted", async ({ request }) => {
    const r = await request.post("/api/payments/razorpay/verify", { data: { razorpay_order_id: "order_fake", razorpay_payment_id: "pay_fake", razorpay_signature: "0".repeat(64) } });
    expect(r.status()).toBeGreaterThanOrEqual(400);
    const b = await r.json().catch(() => ({}));
    expect(b.ok ?? false).toBe(false);
  });

  test("the bag tells customers online payment is not available yet", async ({ page, request }) => {
    const on = (await (await request.get("/api/payments/razorpay")).json()).enabled;
    test.skip(on, "Payment is on");
    await page.goto("/food");
    await page.getByRole("button", { name: "Add to bag: Mutton Masala, 100 g" }).click();
    await page.goto("/cart");
    await expect(page.locator("main")).toContainText(/online payment|UPI|WhatsApp/i);
  });

  test("a full test-mode payment (success, failure, cancel)", async ({}, testInfo) => {
    blocked(testInfo, "Needs Razorpay test keys (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) on a staging or local server");
  });

  test("payment webhooks (payment.captured, payment.failed)", async ({}, testInfo) => {
    blocked(testInfo, "Not implemented in the app: no webhook route exists yet");
  });

  test("refunds", async ({}, testInfo) => {
    blocked(testInfo, "Not implemented in the app: no refund flow exists yet");
  });
});
