// Online payment: Razorpay signatures and settings (src/lib/payments/razorpay.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { paymentSignature, razorpayKeys, verifyPaymentSignature, verifyWebhookSignature } from "@/lib/payments/razorpay";

const SECRET = "test_secret_0123456789abcdef";

test("payment signature: HMAC-SHA256 of order|payment with the key secret", () => {
  const expected = createHmac("sha256", SECRET).update("order_abc|pay_xyz").digest("hex");
  assert.equal(paymentSignature("order_abc", "pay_xyz", SECRET), expected);
  assert.equal(verifyPaymentSignature({ orderId: "order_abc", paymentId: "pay_xyz", signature: expected }, SECRET), true);
});

test("a changed order, payment or signature is refused", () => {
  const sig = paymentSignature("order_abc", "pay_xyz", SECRET);
  assert.equal(verifyPaymentSignature({ orderId: "order_abd", paymentId: "pay_xyz", signature: sig }, SECRET), false);
  assert.equal(verifyPaymentSignature({ orderId: "order_abc", paymentId: "pay_xyy", signature: sig }, SECRET), false);
  assert.equal(verifyPaymentSignature({ orderId: "order_abc", paymentId: "pay_xyz", signature: sig.replace(/^./, "0") }, SECRET) && sig[0] === "0", false);
  assert.equal(verifyPaymentSignature({ orderId: "order_abc", paymentId: "pay_xyz", signature: "not-hex" }, SECRET), false);
  assert.equal(verifyPaymentSignature({ orderId: "", paymentId: "pay_xyz", signature: sig }, SECRET), false);
});

test("webhook signature is over the raw body", () => {
  const body = '{"event":"payment.captured"}';
  const sig = createHmac("sha256", "whsec").update(body).digest("hex");
  assert.equal(verifyWebhookSignature(body, sig, "whsec"), true);
  assert.equal(verifyWebhookSignature(body + " ", sig, "whsec"), false);
});

test("online payment is off until real-looking keys are set", () => {
  const saved = { id: process.env.RAZORPAY_KEY_ID, secret: process.env.RAZORPAY_KEY_SECRET };
  try {
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    assert.equal(razorpayKeys(), null);
    process.env.RAZORPAY_KEY_ID = "rzp_test_AbC123xyz";
    process.env.RAZORPAY_KEY_SECRET = "short";
    assert.equal(razorpayKeys(), null);
    process.env.RAZORPAY_KEY_SECRET = SECRET;
    assert.deepEqual(razorpayKeys(), { keyId: "rzp_test_AbC123xyz", keySecret: SECRET });
  } finally {
    if (saved.id === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = saved.id;
    if (saved.secret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = saved.secret;
  }
});
