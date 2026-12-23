import { test, expect, discoverRoutes, productSlugs, PARAM_PAGES, evidence, guardProduction, localOnly, settle } from "./helpers";

/* Functional Agent: every page and product opens, navigation, search, the
   booking and tracking forms. */

const ROUTES = discoverRoutes();
const SLUGS = productSlugs();

test.describe("@functional Every page opens", () => {
  for (const route of ROUTES) {
    test(`page ${route}`, async ({ page, watch }) => {
      const res = await page.goto(route);
      await settle(page);
      expect(res?.status(), "HTTP status").toBeLessThan(400);
      // /account sends a visitor who is not signed in to the sign-in page
      if (route === "/account") await expect(page).toHaveURL(/\/account\/login/);
      await expect(page.locator("body")).not.toContainText(/Application error|Internal Server Error|Unhandled Runtime Error/);
      if (!PARAM_PAGES.includes(route)) await expect(page.locator("h1").first(), "page has a visible main heading").toBeVisible();
      expect(watch.pageErrors, "script errors").toEqual([]);
      expect(watch.consoleErrors, "console errors").toEqual([]);
      expect(watch.failedRequests, "failed requests").toEqual([]);
    });
  }
});

test.describe("@functional Every product page", () => {
  for (const slug of SLUGS) {
    test(`product ${slug}`, async ({ page, watch }) => {
      const res = await page.goto(`/shop/${slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator("main")).toContainText("₹");
      await expect(page.getByRole("button", { name: /^Add to bag · ₹/ }).first()).toBeVisible();
      await expect(page.locator("main img").first()).toBeVisible();
      expect(watch.pageErrors).toEqual([]);
      expect(watch.failedRequests).toEqual([]);
    });
  }
});

test.describe("@functional Navigation", () => {
  test("desktop menu reaches the four verticals and Our Story", async ({ page }) => {
    const nav = page.getByRole("navigation", { name: "Primary navigation" });
    // Each vertical is a button that opens a panel with a link to its section
    const verticals: [string, string][] = [["Events", "/events"], ["Telangaanam Kitchen", "/food"], ["Handlooms", "/handlooms"], ["Gifts", "/gifts"]];
    for (const [name, href] of verticals) {
      await page.goto("/");
      const btn = nav.getByRole("button", { name, exact: true });
      await btn.click();
      await expect(btn).toHaveAttribute("aria-expanded", "true");
      await nav.locator(`a[href="${href}"]`).first().click();
      await expect(page).toHaveURL(new RegExp(href + "($|[?])"));
    }
    await page.goto("/");
    await nav.getByRole("link", { name: "Our Story" }).click();
    await expect(page).toHaveURL(/[/]about/);
  });

  test("every footer link opens", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.locator("footer a[href^='/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
    expect(hrefs.length).toBeGreaterThan(8);
    const bad: string[] = [];
    for (const h of hrefs) { const r = await request.get(h); if (r.status() >= 400) bad.push(`${r.status()} ${h}`); }
    expect(bad).toEqual([]);
  });

  test("phone menu opens, lists the verticals and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.locator("#mobile-nav-drawer");
    await expect(drawer).toBeVisible();
    for (const t of ["Events", "Kitchen", "Handlooms", "Gifts"]) await expect(drawer).toContainText(t);
    await evidence(page, "functional", "phone-menu-open");
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });

  test("logo returns to the home page", async ({ page }) => {
    await page.goto("/about");
    await page.locator("header a[href='/']").first().click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("@functional Search", () => {
  test("header search finds Sakinalu and opens results", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Search products" }).click();
    const box = page.locator("#site-search");
    await box.fill("sakinalu");
    await box.press("Enter");
    await expect(page).toHaveURL(/\/shop\?q=sakinalu/);
    await expect(page.locator("main")).toContainText(/Sakinalu/);
  });

  test("Telugu search finds the same product", async ({ page }) => {
    await page.goto("/shop?q=" + encodeURIComponent("సకినాలు"));
    await expect(page.locator("main")).toContainText(/Sakinalu/);
  });

  test("a search with no match shows an empty state", async ({ page }) => {
    await page.goto("/shop?q=zzzznotathing");
    await expect(page.locator("main")).toContainText(/no (products|results|match)/i);
    await evidence(page, "functional", "search-empty-state");
  });
});

test.describe("@functional Event booking", () => {
  const SERVICES = ["Telangana catering", "Maisamma / Yellamma festival", "Folk performance"];
  for (const s of SERVICES) {
    test(`home link chooses "${s}" on the booking form`, async ({ page }) => {
      await page.goto("/book?service=" + encodeURIComponent(s));
      await expect(page.locator("select[name=service]")).toHaveValue(s);
    });
  }

  test("empty booking form is stopped with messages and sends nothing", async ({ page }) => {
    await guardProduction(page);
    const sent: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/api/enquiry")) sent.push(r.url()); });
    await page.goto("/book");
    await page.getByRole("button", { name: /send enquiry/i }).click();
    await expect(page.locator("main")).toContainText(/choose|enter|required/i);
    await evidence(page, "functional", "booking-empty-errors");
    expect(sent).toEqual([]);
  });

  test("a complete enquiry is accepted with a reference (local)", async ({ page }, testInfo) => {
    localOnly(testInfo);
    await page.goto("/book?service=" + encodeURIComponent("Telangana catering"));
    const d = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    await page.locator("input[name=date]").fill(d);
    await page.locator("input[name=guests]").fill("150");
    await page.locator("input[name=area]").fill("Gachibowli");
    await page.locator("input[name=name]").fill("QA Test Customer");
    await page.locator("input[name=phone]").fill("9876543210");
    await page.getByRole("button", { name: /send enquiry/i }).click();
    await expect(page.locator("main")).toContainText(/ENQ-\d{6}-[A-Z0-9]{4}/, { timeout: 15_000 });
    await evidence(page, "functional", "booking-success-local");
  });
});

test.describe("@functional Tracking and account", () => {
  test("tracking a made-up order says it was not found", async ({ page }) => {
    await page.goto("/track");
    await page.getByLabel(/order number/i).fill("TLG-000000-000");
    await page.getByLabel(/mobile number/i).fill("9876543210");
    await page.getByRole("button", { name: /^track order$/i }).click();
    await expect(page.locator("main")).toContainText(/No order with that number|couldn.t find/i);
    await evidence(page, "functional", "track-not-found");
  });

  test("account page sends a visitor to sign in", async ({ page }) => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/account\/login/);
    // Live site: the email-code form. Local copy without Supabase keys: an explanation
    await expect(page.getByRole("button", { name: /send me a code/i }).or(page.getByText(/not (on|switched on|set up)|Supabase/i).first())).toBeVisible();
  });
});
