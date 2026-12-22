import { test, expect, evidence, localOnly, settle } from "./helpers";
import type { Page } from "@playwright/test";

/* E-commerce Agent: catalogue, variants, prices, search, filters, sorting,
   bag, wishlist, coupons, GST, delivery and international checkout.
   The bag and wishlist live in the browser, so these are safe on the live
   site; placing an order runs only on the local copy. */

const money = (s: string) => Number((s.match(/₹\s?([\d,]+)/)?.[1] ?? "NaN").replace(/,/g, ""));
const bagLabel = (page: Page) => page.locator("header [aria-label^='Open shopping bag']").first();
const placeOrderTotal = async (page: Page) => money(await page.getByRole("button", { name: /Place order/ }).innerText());

async function addFromProduct(page: Page, slug: string, size: string, qty = 1) {
  await page.goto(`/shop/${slug}`);
  await settle(page);
  await page.getByRole("radiogroup", { name: "Pack size" }).getByRole("radio", { name: new RegExp(`^${size}`) }).click();
  for (let i = 1; i < qty; i++) await page.getByRole("button", { name: "Increase quantity" }).click();
  await page.getByRole("button", { name: /^Add to bag · ₹/ }).first().click();
  await page.keyboard.press("Escape").catch(() => {});
}

test.describe("@ecommerce Catalogue", () => {
  for (const [path, must, mustNot] of [
    ["/food", /Masala/, /Saree/],
    ["/handlooms", /Ikat|Saree/, /Masala\b/],
    ["/gifts", /Hamper|Box|Combo/i, null],
    ["/shop", /Masala/, null],
  ] as const) {
    test(`${path} lists its own products`, async ({ page }) => {
      await page.goto(path);
      await settle(page);
      const cards = page.locator("main button[aria-label^='Add to bag:']");
      // Buttons get their names once stock has loaded, so wait for the first
      await expect(cards.first()).toBeVisible();
      const names = (await cards.evaluateAll((b) => b.map((x) => x.getAttribute("aria-label")))).join(" | ");
      expect(names).toMatch(must);
      if (mustNot) expect(names).not.toMatch(mustNot);
    });
  }

  test("choosing a pack size changes the price", async ({ page }) => {
    await page.goto("/shop/mutton-masala");
    const sizes = page.getByRole("radiogroup", { name: "Pack size" }).getByRole("radio");
    expect(await sizes.count()).toBe(3);
    await page.getByRole("radiogroup", { name: "Pack size" }).getByRole("radio", { name: /^250 g/ }).click();
    await expect(page.getByRole("button", { name: /^Add to bag · ₹/ }).first()).toBeVisible();
    await expect(page.locator("main")).toContainText("₹330");
    await evidence(page, "ecommerce", "product-250g-selected");
  });

  test("sorting by price, low to high, is in order", async ({ page }) => {
    await page.goto("/food");
    await page.locator("#catalog-sort").selectOption("price-asc");
    await settle(page);
    const prices = await page.locator("main button[aria-label^='Add to bag:']").evaluateAll((btns) =>
      btns.map((b) => {
        let el: HTMLElement | null = b as HTMLElement;
        while (el && !/₹/.test(el.innerText)) el = el.parentElement;
        const m = el?.innerText.match(/₹\s?([\d,]+)/);
        return m ? Number(m[1].replace(/,/g, "")) : NaN;
      }),
    );
    expect(prices.length).toBeGreaterThan(3);
    expect(prices, `prices in order: ${prices.join(", ")}`).toEqual([...prices].sort((a, b) => a - b));
  });

  test("Veg filter keeps products and updates the address", async ({ page }) => {
    await page.goto("/food");
    await page.getByRole("button", { name: /^Veg$/ }).click();
    await expect(page).toHaveURL(/veg/);
    expect(await page.locator("main button[aria-label^='Add to bag:']").count()).toBeGreaterThan(0);
  });

  test("filter link /food?category=masalas shows masalas only", async ({ page }) => {
    await page.goto("/food?category=masalas");
    await expect(page.locator("main button[aria-label^='Add to bag:']").first()).toBeVisible();
    const names = (await page.locator("main button[aria-label^='Add to bag:']").evaluateAll((b) => b.map((x) => x.getAttribute("aria-label")))).join(" | ");
    expect(names).toMatch(/Masala/);
    expect(names).not.toMatch(/Sakinalu|Ariselu/);
  });
});

test.describe("@ecommerce Bag and wishlist", () => {
  test("add, change quantity and remove in the bag", async ({ page }) => {
    await page.goto("/food");
    await page.getByRole("button", { name: "Add to bag: Mutton Masala, 100 g" }).click();
    await expect(bagLabel(page)).toHaveAttribute("aria-label", /1 item/);
    await page.goto("/cart");
    await expect(page.locator("h1")).toContainText("Your bag (1)");
    await page.getByRole("button", { name: "Increase quantity of Mutton Masala" }).click();
    await expect(page.locator("main")).toContainText("₹290");
    await evidence(page, "ecommerce", "bag-two-packs");
    await page.getByRole("button", { name: /Remove Mutton Masala/ }).click();
    await expect(page.locator("main")).toContainText("Your bag is empty");
    await evidence(page, "ecommerce", "bag-empty-state");
  });

  test("the bag survives a reload", async ({ page }) => {
    await addFromProduct(page, "sakinalu", "250 g");
    await page.reload();
    await expect(bagLabel(page)).toHaveAttribute("aria-label", /1 item/);
  });

  test("wishlist saves, lists and removes a product", async ({ page }) => {
    await page.goto("/food");
    await page.getByRole("button", { name: "Save Mutton Masala to wishlist" }).click();
    await expect(page.locator("header [aria-label^='Wishlist']").first()).toHaveAttribute("aria-label", /1 item/);
    await page.goto("/wishlist");
    await expect(page.locator("main")).toContainText("Mutton Masala");
    // The heart keeps one name ("Save … to wishlist", WL-6); pressing it again removes
    await page.getByRole("button", { name: "Save Mutton Masala to wishlist" }).click();
    await expect(page.locator("main")).toContainText("Nothing saved yet");
  });

  test("Buy now goes straight to checkout", async ({ page }) => {
    await page.goto("/shop/mutton-masala");
    await page.getByRole("button", { name: /^Buy now$/ }).click();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.getByRole("button", { name: /Place order/ })).toBeVisible();
  });
});

test.describe("@ecommerce Checkout pricing (nothing is ordered)", () => {
  test("Hyderabad PIN, WELCOME10 takes 10% off, GST shown", async ({ page }) => {
    await addFromProduct(page, "mutton-masala", "500 g"); // ₹610
    await page.goto("/checkout");
    await page.getByLabel(/PIN code/).fill("500038");
    await expect(page.getByLabel(/City or town/)).toHaveValue(/Hyderabad/i, { timeout: 15_000 });
    const before = await placeOrderTotal(page);
    await page.locator("#coupon").fill("WELCOME10");
    await page.getByRole("button", { name: /^Apply$/ }).click();
    await expect(page.locator("main")).toContainText(/WELCOME10/);
    await expect.poll(() => placeOrderTotal(page)).toBe(before - 61);
    await expect(page.locator("main")).toContainText(/GST/);
    await evidence(page, "ecommerce", "checkout-welcome10-hyderabad", true);
  });

  test("an unknown coupon is refused", async ({ page }) => {
    await addFromProduct(page, "mutton-masala", "500 g");
    await page.goto("/checkout");
    const before = await placeOrderTotal(page);
    await page.locator("#coupon").fill("NOTACODE");
    await page.getByRole("button", { name: /^Apply$/ }).click();
    await expect(page.locator("main")).toContainText(/(not|isn.t).{0,20}(valid|recognised|found)|unknown/i);
    expect(await placeOrderTotal(page)).toBe(before);
  });

  test("WELCOME10 is refused below its ₹499 minimum", async ({ page }) => {
    await addFromProduct(page, "mutton-masala", "100 g"); // ₹145
    await page.goto("/checkout");
    const before = await placeOrderTotal(page);
    await page.locator("#coupon").fill("WELCOME10");
    await page.getByRole("button", { name: /^Apply$/ }).click();
    await expect(page.locator("main")).toContainText(/499|minimum|at least/i);
    expect(await placeOrderTotal(page)).toBe(before);
  });

  test("free delivery in Hyderabad from ₹999", async ({ page }) => {
    await addFromProduct(page, "mutton-masala", "500 g", 2); // ₹1,220
    await page.goto("/checkout");
    await page.getByLabel(/PIN code/).fill("500038");
    await expect(page.getByLabel(/City or town/)).toHaveValue(/Hyderabad/i, { timeout: 15_000 });
    await expect.poll(() => placeOrderTotal(page)).toBe(1220);
  });

  test("a Mumbai PIN pays the Rest of India delivery below ₹1,999", async ({ page }) => {
    await addFromProduct(page, "mutton-masala", "500 g", 2); // ₹1,220
    await page.goto("/checkout");
    await page.getByLabel(/PIN code/).fill("400001");
    await expect(page.getByLabel(/City or town/)).toHaveValue(/Mumbai/i, { timeout: 15_000 });
    await expect.poll(() => placeOrderTotal(page)).toBeGreaterThan(1220);
  });

  test("choosing the UAE shows a dirham guide and a postcode", async ({ page }) => {
    await addFromProduct(page, "mutton-masala", "500 g");
    await page.goto("/checkout");
    await page.getByLabel(/Country/).selectOption({ label: "United Arab Emirates" });
    await expect(page.locator("main")).toContainText(/AED/);
    await expect(page.getByLabel(/postcode|postal/i).first()).toBeVisible();
    await evidence(page, "ecommerce", "checkout-uae", true);
  });

  test("an empty checkout form is stopped", async ({ page }) => {
    await addFromProduct(page, "mutton-masala", "100 g");
    await page.goto("/checkout");
    await page.getByRole("button", { name: /Place order/ }).click();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.locator("main")).toContainText(/enter|required|choose/i);
    await evidence(page, "ecommerce", "checkout-empty-errors");
  });

  test("placing an order opens the confirmation (local)", async ({ page }, testInfo) => {
    localOnly(testInfo);
    await addFromProduct(page, "mutton-masala", "500 g");
    await page.goto("/checkout");
    await page.getByLabel(/Full name/).fill("QA Test Customer");
    await page.getByLabel(/Mobile/).first().fill("9876543210");
    await page.getByLabel(/PIN code/).fill("500038");
    await expect(page.getByLabel(/City or town/)).toHaveValue(/Hyderabad/i, { timeout: 15_000 });
    await page.getByLabel(/House or flat/).fill("Flat 1, QA Residency, Road 2");
    await page.getByRole("button", { name: /Place order/ }).click();
    await expect(page).toHaveURL(/\/order/, { timeout: 20_000 });
    await expect(page.locator("main")).toContainText(/TLG-\d{6}/);
    await evidence(page, "ecommerce", "order-confirmed-local", true);
  });
});
