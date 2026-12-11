import { test, expect, evidence, settle } from "./helpers";

/* Cross-browser: the key journeys in Firefox, Safari (desktop, iPhone,
   iPad) and Chrome on Android. Read-only: nothing is ordered or sent.

   WebKit reports "Fetch API cannot load …?_rsc=… due to access control
   checks" when a test jumps to another page while Next.js is still
   prefetching. A shopper never sees it (checked: no errors after loading,
   after link clicks, or after a settled jump), so those lines are noted,
   not counted as script errors. */
const realErrors = (errs: string[]) => {
  const noise = errs.filter((e) => /_rsc=.*access control checks/.test(e));
  if (noise.length) test.info().annotations.push({ type: "WEBKIT-PREFETCH-NOISE", description: `${noise.length} cancelled prefetch message(s) ignored` });
  return errs.filter((e) => !noise.includes(e));
};

test("@crossbrowser home, banner and menu", async ({ page, watch }, testInfo) => {
  await page.goto("/");
  await settle(page);
  await expect(page.locator("[data-hero-banners] img").first()).toBeVisible();
  expect(await page.locator("[data-hero-banners] img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  const wide = (page.viewportSize()?.width ?? 0) >= 1024;
  if (wide) await expect(page.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();
  else {
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#mobile-nav-drawer")).toBeVisible();
    await page.getByRole("button", { name: "Close menu" }).first().click();
  }
  await evidence(page, "crossbrowser", `${testInfo.project.name}-home`);
  expect(realErrors(watch.pageErrors)).toEqual([]);
});

// Phone LCP fix (HeroBanners): only the first picture loads with the page;
// the others are added after load, and the loop must still move on to them
test("@crossbrowser banner loop: other pictures load after the first and the slides advance", async ({ page }) => {
  await page.goto("/");
  const slides = page.locator("[data-banner-slide]");
  const count = await slides.count();
  test.skip(count < 2, "only one banner");
  await expect(slides.first()).toHaveAttribute("aria-hidden", "false");
  // Every slide gets its picture, and each one decodes
  await expect(page.locator("[data-hero-banners] img")).toHaveCount(count, { timeout: 15_000 });
  await expect.poll(() => page.locator("[data-hero-banners] img").evaluateAll((imgs) => imgs.every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0)), { timeout: 20_000 }).toBe(true);
  // The second slide becomes the visible one within one interval (5 s) plus margin
  await expect(slides.nth(1)).toHaveAttribute("aria-hidden", "false", { timeout: 12_000 });
});

test("@crossbrowser product to bag", async ({ page, watch }, testInfo) => {
  await page.goto("/shop/mutton-masala");
  await page.getByRole("radiogroup", { name: "Pack size" }).getByRole("radio", { name: /^250 g/ }).click();
  await page.getByRole("button", { name: /^Add to bag · ₹/ }).first().click();
  await expect(page.locator("header [aria-label^='Open shopping bag']").first()).toHaveAttribute("aria-label", /1 item/);
  await page.goto("/cart");
  await expect(page.locator("main")).toContainText("₹330");
  await evidence(page, "crossbrowser", `${testInfo.project.name}-bag`);
  expect(realErrors(watch.pageErrors)).toEqual([]);
});

test("@crossbrowser checkout form and booking form render", async ({ page, watch }, testInfo) => {
  await page.goto("/shop/mutton-masala");
  await page.getByRole("button", { name: /^Add to bag · ₹/ }).first().click();
  await page.goto("/checkout");
  await expect(page.getByLabel(/Full name/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Place order/ })).toBeVisible();
  await page.goto("/book");
  await expect(page.locator("select[name=service]")).toBeVisible();
  await evidence(page, "crossbrowser", `${testInfo.project.name}-book`);
  expect(realErrors(watch.pageErrors)).toEqual([]);
});

test("@crossbrowser no sideways scrolling on key pages", async ({ page }) => {
  const bad: string[] = [];
  for (const p of ["/", "/food", "/shop/mutton-masala", "/checkout", "/book"]) {
    await page.goto(p);
    await settle(page);
    const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (d > 1) bad.push(`${p}: ${d}px`);
  }
  expect(bad).toEqual([]);
});
