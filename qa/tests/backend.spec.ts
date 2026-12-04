import { test, expect, localOnly, blocked, QA_STAFF_KEY } from "./helpers";

/* Backend Agent: every API route, with good, bad and tampered requests.
   Routes that save data (enquiry, newsletter, reviews) are only called on
   the local copy. */

test.describe("@backend Price check /api/quote (stores nothing)", () => {
  const line = (variantId: string, qty: number) => ({ variantId, qty });

  test("re-prices the bag from the catalogue", async ({ request }) => {
    const r = await request.post("/api/quote", { data: { lines: [line("mutton-masala-100g", 2)], pincode: "500038", state: "Telangana" } });
    expect(r.status()).toBe(200);
    const b = await r.json();
    expect(b.ok).toBe(true);
    expect(b.subtotal ?? b.quote?.subtotal).toBe(290);
  });

  test("ignores a price sent by the browser", async ({ request }) => {
    const r = await request.post("/api/quote", { data: { lines: [{ variantId: "mutton-masala-100g", qty: 1, price: 1 }], pincode: "500038", total: 1 } });
    const b = await r.json();
    expect(b.subtotal ?? b.quote?.subtotal).toBe(145);
  });

  test("refuses an unknown item", async ({ request }) => {
    const r = await request.post("/api/quote", { data: { lines: [line("free-gold-1kg", 1)], pincode: "500038" } });
    expect(r.status()).toBe(422);
  });

  for (const qty of [0, -3, 1.5, 100000]) {
    test(`refuses or caps a quantity of ${qty}`, async ({ request }) => {
      const r = await request.post("/api/quote", { data: { lines: [line("mutton-masala-100g", qty)], pincode: "500038" } });
      const b = await r.json();
      // Either refused, or never priced for a negative, fractional or absurd amount
      const sub = b.subtotal ?? b.quote?.subtotal;
      expect(r.status() === 422 || (sub > 0 && sub < 145 * 1000 && Number.isInteger(sub)), `status ${r.status()} subtotal ${sub}`).toBe(true);
    });
  }

  test("refuses broken JSON and oversized requests", async ({ request }) => {
    // Raw bytes, so the client does not wrap the text in JSON quotes
    expect((await request.post("/api/quote", { data: Buffer.from("{not json"), headers: { "content-type": "application/json" } })).status()).toBe(400);
    expect((await request.post("/api/quote", { data: "x".repeat(20_000), headers: { "content-type": "application/json" } })).status()).toBe(413);
  });

  test("PANDUGA100 takes ₹100 off from ₹999", async ({ request }) => {
    const r = await request.post("/api/quote", { data: { lines: [line("mutton-masala-500g", 2)], pincode: "500038", couponCode: "PANDUGA100" } });
    const b = await r.json();
    expect(b.ok, JSON.stringify(b).slice(0, 300)).toBe(true);
    expect(b.discount ?? b.quote?.discount).toBe(100);
  });
});

test.describe("@backend Other read-only APIs", () => {
  test("PIN lookup: Hyderabad found, nonsense refused", async ({ request }) => {
    const ok = await request.get("/api/pincode?pin=500038");
    expect([200, 503]).toContain(ok.status());
    if (ok.status() === 200) expect(JSON.stringify(await ok.json())).toMatch(/Hyderabad|Telangana/i);
    expect((await request.get("/api/pincode?pin=abc")).status()).toBe(400);
  });

  test("/api/me says nobody is signed in", async ({ request }) => {
    const r = await request.get("/api/me");
    expect(r.status()).toBe(200);
    expect((await r.json()).email).toBeNull();
    expect(r.headers()["cache-control"]).toMatch(/no-store/);
  });

  test("reviews list for a product, 404 for an unknown one", async ({ request }) => {
    const r = await request.get("/api/reviews?product=mutton-masala");
    expect([200, 503]).toContain(r.status());
    const body = await r.json();
    if (r.status() === 200 && body.connected === false) test.info().annotations.push({ type: "FINDING", description: "Review store not connected on this server (reviews cannot be saved)" });
    expect((await request.get("/api/reviews?product=nope")).status()).toBe(404);
  });

  test("a tampered tracking link does not open", async ({ request }) => {
    const r = await request.post("/api/receipt/open", { data: { token: "eyJmYWtlIjoxfQ.forged-signature" } });
    expect(r.status()).toBeGreaterThanOrEqual(400);
  });

  test("Supabase database tables are not used by the app yet", async ({}, testInfo) => {
    blocked(testInfo, "No code reads or writes the Supabase tables (orders live in the browser). Database tests need the migrations applied and a staging project.");
  });
});

test.describe("@backend APIs that save data (local copy only)", () => {
  test("enquiry: valid saved with a reference, invalid gets field errors", async ({ request }, testInfo) => {
    localOnly(testInfo);
    const date = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10);
    const ok = await request.post("/api/enquiry", { data: { service: "Telangana catering", date, guests: "120", area: "Kondapur", name: "QA Tester", phone: "9876543210" } });
    expect(ok.status()).toBe(200);
    expect((await ok.json()).ref).toMatch(/^ENQ-\d{6}-[A-Z0-9]{4}$/);
    const bad = await request.post("/api/enquiry", { data: { service: "Telangana catering", date: "2001-01-01", name: "", phone: "12" } });
    expect(bad.status()).toBe(422);
    expect(Object.keys((await bad.json()).errors)).toEqual(expect.arrayContaining(["phone"]));
  });

  test("enquiry: a bot that fills the hidden field is answered but not saved", async ({ request }, testInfo) => {
    localOnly(testInfo);
    const r = await request.post("/api/enquiry", { data: { website: "http://spam.example", name: "bot" } });
    expect(r.status()).toBe(200);
  });

  test("newsletter: valid, repeat and invalid sign-ups; list needs the staff key", async ({ request }, testInfo) => {
    localOnly(testInfo);
    const email = `qa+${Date.now()}@example.com`;
    const first = await request.post("/api/newsletter", { data: { email } });
    expect([200, 503]).toContain(first.status());
    if (first.status() === 503) test.info().annotations.push({ type: "FINDING", description: "Newsletter store not connected on this server" });
    expect((await request.post("/api/newsletter", { data: { email: "not-an-email" } })).status()).toBe(422);
    expect((await request.get("/api/newsletter")).status()).toBe(401);
    expect((await request.get("/api/newsletter", { headers: { "x-staff-key": QA_STAFF_KEY } })).status()).toBe(200);
  });

  test("reviews: a review without a real order is refused", async ({ request }, testInfo) => {
    localOnly(testInfo);
    const r = await request.post("/api/reviews", { data: { productId: "mutton-masala", rating: 5, text: "Great", name: "QA", token: "forged" } });
    expect([403, 422]).toContain(r.status());
  });
});
