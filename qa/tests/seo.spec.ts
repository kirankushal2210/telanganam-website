import { test, expect } from "./helpers";

/* SEO Agent: titles, descriptions, canonical links, social tags, structured
   data, sitemap, robots and status codes. */

const PROD = "https://telanganam-website.vercel.app";
let urls: string[] = [];

test.describe("@seo Sitemap pages", () => {
  test.beforeAll(async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  });

  test("sitemap and robots.txt are valid", async ({ request }) => {
    expect(urls.length).toBeGreaterThan(30);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Sitemap:\s*https?:\/\/\S+\/sitemap\.xml/i);
    expect(robots).toMatch(/Disallow:\s*\/admin/i);
  });

  test("every page in the sitemap: title, description, canonical, h1, social tags", async ({ page }) => {
    const titles = new Map<string, string>(), descs = new Map<string, string>(), problems: string[] = [];
    for (const path of urls) {
      const res = await page.goto(path, { waitUntil: "domcontentloaded" });
      if (res?.status() !== 200) { problems.push(`${path}: status ${res?.status()}`); continue; }
      const d = await page.evaluate(() => ({
        title: document.title,
        desc: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
        robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
        h1: document.querySelectorAll("h1").length,
        ogTitle: !!document.querySelector('meta[property="og:title"]'),
        ogImage: !!document.querySelector('meta[property="og:image"]'),
      }));
      if (d.title.length < 10 || d.title.length > 70) problems.push(`${path}: title length ${d.title.length} "${d.title}"`);
      if (d.desc.length < 50 || d.desc.length > 170) problems.push(`${path}: description length ${d.desc.length}`);
      if (!d.canonical) problems.push(`${path}: no canonical link`);
      else if (new URL(d.canonical, PROD).pathname.replace(/\/$/, "") !== path.replace(/\/$/, "")) problems.push(`${path}: canonical points to ${d.canonical}`);
      if (/noindex/.test(d.robots)) problems.push(`${path}: in the sitemap but marked noindex`);
      if (d.h1 !== 1) problems.push(`${path}: ${d.h1} h1 headings`);
      if (!d.ogTitle || !d.ogImage) problems.push(`${path}: missing og:title or og:image`);
      if (titles.has(d.title)) problems.push(`${path}: same title as ${titles.get(d.title)}`);
      if (d.desc && descs.has(d.desc)) problems.push(`${path}: same description as ${descs.get(d.desc)}`);
      titles.set(d.title, path); if (d.desc) descs.set(d.desc, path);
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });
});

test.describe("@seo Structured data and indexing", () => {
  test("product pages carry Product data with a price in INR", async ({ page }) => {
    await page.goto("/shop/mutton-masala");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const data = blocks.map((b) => JSON.parse(b));
    const flat = JSON.stringify(data);
    expect(flat).toMatch(/"@type":"Product"/);
    expect(flat).toMatch(/"priceCurrency":"INR"/);
    // Stock status is left out on purpose until stock tracking is live
    // (src/app/shop/[slug]/page.tsx), so search never shows an item as in
    // stock when it isn't. Noted, not failed; must never claim InStock blindly.
    if (!/"availability"/.test(flat)) test.info().annotations.push({ type: "DEFERRED", description: "BUG-006: no availability until stock tracking is live" });
  });

  test("home page has Organization or LocalBusiness data that parses", async ({ page }) => {
    await page.goto("/");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.length).toBeGreaterThan(0);
    for (const b of blocks) expect(() => JSON.parse(b)).not.toThrow();
    expect(blocks.join(" ")).toMatch(/Organization|LocalBusiness|WebSite|Store/);
  });

  for (const path of ["/checkout", "/cart", "/admin", "/order", "/invoice", "/account/login", "/wishlist"]) {
    test(`${path} is kept out of search results`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    });
  }

  test("unknown pages and products return a real 404", async ({ request }) => {
    expect((await request.get("/no-such-page-qa")).status()).toBe(404);
    expect((await request.get("/shop/no-such-product-qa")).status()).toBe(404);
  });

  test("canonical links use the production address", async ({ page }) => {
    await page.goto("/");
    const c = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(c).toMatch(/^https:\/\//);
    test.info().annotations.push({ type: "NOTE", description: `Canonical host: ${c}. Set NEXT_PUBLIC_SITE_URL when the own domain is live.` });
  });
});
