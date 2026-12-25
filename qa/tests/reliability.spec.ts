import { test, expect, evidence, settle, localOnly } from "./helpers";

/* Reliability Agent: error pages, empty states, broken browser data, failed
   services, slow networks and no JavaScript. */

test.describe("@reliability Error and empty states", () => {
  test("an unknown address shows a helpful 404 page", async ({ page }) => {
    const r = await page.goto("/this-page-does-not-exist");
    expect(r?.status()).toBe(404);
    await expect(page.locator("main a[href='/']").first()).toBeVisible();
    await evidence(page, "reliability", "404-page");
  });

  test("an unknown product shows the 404 page", async ({ page }) => {
    const r = await page.goto("/shop/no-such-product");
    expect(r?.status()).toBe(404);
  });

  test("empty bag and empty wishlist explain themselves and link to the shop", async ({ page }) => {
    await page.goto("/cart");
    await expect(page.locator("main")).toContainText("Your bag is empty");
    await expect(page.locator("main a[href^='/shop'], main a[href^='/food']").first()).toBeVisible();
    await page.goto("/wishlist");
    await expect(page.locator("main")).toContainText("Nothing saved yet");
  });

  test("checkout with an empty bag does not offer to place an order", async ({ page }) => {
    await page.goto("/checkout");
    await settle(page);
    const btn = page.getByRole("button", { name: /Place order/ });
    const usable = (await btn.count()) > 0 && (await btn.isEnabled());
    await evidence(page, "reliability", "checkout-empty-bag");
    expect(usable, "Place order is usable with an empty bag").toBe(false);
  });

  test("order and invoice pages without an order say so", async ({ page }) => {
    await page.goto("/order");
    await expect(page.locator("main")).toContainText(/couldn.t find|no order|not found/i);
    await page.goto("/invoice");
    await expect(page.locator("main")).toContainText(/couldn.t find|no order|not found/i);
  });
});

test.describe("@reliability Broken data and failed services", () => {
  test("a corrupted saved bag does not break the site", async ({ page, watch }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem("telanganam_cart_v1", "{not json");
      localStorage.setItem("telanganam_store_v1", '{"orders":"oops"}');
    });
    await page.goto("/cart");
    await expect(page.locator("h1")).toBeVisible();
    await page.goto("/");
    await expect(page.locator("h1, [data-hero-banners]").first()).toBeVisible();
    expect(watch.pageErrors).toEqual([]);
  });

  test("a bag line for a product that no longer exists is handled", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("telanganam_cart_v1", JSON.stringify([{ variantId: "ghost-1kg", productId: "ghost", qty: 2 }])));
    await page.goto("/cart");
    await expect(page.locator("main")).not.toContainText(/NaN|undefined/);
    await evidence(page, "reliability", "cart-ghost-line");
  });

  test("India Post down: checkout still lets the customer type city and state", async ({ page }) => {
    await page.route("**/api/pincode**", (r) => r.abort("failed"));
    await page.goto("/shop/mutton-masala");
    await page.getByRole("button", { name: /^Add to bag · ₹/ }).first().click();
    await page.goto("/checkout");
    await page.getByLabel(/PIN code/).fill("400001");
    await page.getByLabel(/City or town/).fill("Mumbai");
    await expect(page.getByLabel(/City or town/)).toHaveValue("Mumbai");
    await expect(page.locator("main")).not.toContainText(/Application error/);
  });

  test("price check down: placing an order explains the problem (local)", async ({ page }, testInfo) => {
    localOnly(testInfo);
    await page.route("**/api/quote", (r) => r.abort("failed"));
    await page.goto("/shop/mutton-masala");
    await page.getByRole("button", { name: /^Add to bag · ₹/ }).first().click();
    await page.goto("/checkout");
    await page.getByLabel(/Full name/).fill("QA Test");
    await page.getByLabel(/Mobile/).first().fill("9876543210");
    await page.getByLabel(/PIN code/).fill("500038");
    await page.getByLabel(/House or flat/).fill("1 QA Road");
    await page.getByRole("button", { name: /Place order/ }).click();
    await page.waitForTimeout(3000);
    await evidence(page, "reliability", "quote-down-local");
    await expect(page.locator("body")).not.toContainText(/Application error/);
  });

  test("server down at Place order: the customer is told, keeps the bag, and can send it again (local)", async ({ page }, testInfo) => {
    localOnly(testInfo);
    const sent: string[] = [];
    let down = true;
    await page.route("**/api/receipt", (r) => {
      sent.push(r.request().postDataJSON().number);
      return down ? r.abort("failed") : r.continue();
    });
    await page.goto("/shop/mutton-masala");
    await page.getByRole("button", { name: /^Add to bag · ₹/ }).first().click();
    await page.goto("/checkout");
    await page.getByLabel(/Full name/).fill("QA Test");
    await page.getByLabel(/Mobile/).first().fill("9876543210");
    await page.getByLabel(/PIN code/).fill("500038");
    await page.getByLabel(/House or flat/).fill("1 QA Road");
    await page.getByLabel(/City or town/).fill("Hyderabad");
    await page.getByLabel(/^State/).selectOption("Telangana");
    await page.getByRole("button", { name: /Place order/ }).click();
    await expect(page.locator("main")).toContainText("Your order isn't placed yet");
    await expect(page).toHaveURL(/\/checkout/);
    const saved = () =>
      page.evaluate(() => ({
        bag: JSON.parse(localStorage.getItem("telanganam_cart_v1") ?? "[]").length as number,
        unsent: Object.values(localStorage).some((v) => v.includes('"TLG-')),
      }));
    expect(await saved()).toEqual({ bag: 1, unsent: false });
    down = false;
    await page.getByRole("button", { name: /Place order/ }).click();
    await expect(page.locator("main")).toContainText("your order is placed");
    // The same number both times, so the shop can't get the order twice
    expect(sent).toHaveLength(2);
    expect(sent[0]).toBe(sent[1]);
  });

  test("Apply with no coupon code typed says what to do", async ({ page }) => {
    await page.goto("/shop/mutton-masala");
    await page.getByRole("button", { name: /^Add to bag · ₹/ }).first().click();
    await page.goto("/checkout");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.locator("#coupon-message")).toContainText("Enter a coupon code");
    await page.getByLabel("Coupon code").fill("W");
    await expect(page.locator("#coupon-message")).toBeEmpty();
  });

  test("phone: the pinned buy bar leaves the footer's last links clear", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/shop/sakinalu");
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(800);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(400);
    const clear = await page.evaluate(() => {
      const a = [...document.querySelectorAll<HTMLElement>(".site-footer a")].find((x) => x.textContent === "Terms of Service")!;
      const b = a.getBoundingClientRect();
      return a.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
    });
    expect(clear).toBe(true);
  });

  test("going offline after the page loads keeps the bag working", async ({ page, context }) => {
    await page.goto("/food");
    await settle(page);
    await context.setOffline(true);
    await page.getByRole("button", { name: "Add to bag: Chicken Masala, 100 g" }).click();
    await expect(page.locator("header [aria-label^='Open shopping bag']").first()).toHaveAttribute("aria-label", /1 item/);
    await context.setOffline(false);
  });
});

test.describe("@reliability Network and browser conditions", () => {
  test("home page on a slow 3G phone shows content within 20 s", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Network throttling is Chromium-only");
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: (500 * 1024) / 8, uploadThroughput: (500 * 1024) / 8 });
    const t0 = Date.now();
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
    await expect(page.locator("header a[href='/']").first()).toBeVisible({ timeout: 20_000 });
    test.info().annotations.push({ type: "TIMING", description: `Header visible on slow 3G after ${Date.now() - t0} ms` });
  });

  test("with JavaScript off, pages still show products and links", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/food");
    await expect(page.locator("h1")).toContainText("Telangaanam Kitchen");
    await expect(page.locator("main")).toContainText("Mutton Masala");
    await ctx.close();
  });

  test("a very long search does not break the page", async ({ page, watch }) => {
    await page.goto("/shop?q=" + "masala".repeat(200));
    await expect(page.locator("h1")).toBeVisible();
    expect(watch.pageErrors).toEqual([]);
  });

  test("Back after filtering returns to the filtered list", async ({ page }) => {
    await page.goto("/food?category=masalas");
    await page.getByRole("button", { name: "Add to bag: Mutton Masala, 100 g" }).isVisible();
    await page.goto("/shop/mutton-masala");
    await page.goBack();
    await expect(page).toHaveURL(/category=masalas/);
  });
});
