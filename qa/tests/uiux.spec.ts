import { test, expect, evidence, KEY_PAGES, settle } from "./helpers";

/* UI/UX Agent: a screenshot of every key page (evidence gallery), plus
   checks a designer would make: fonts, images, cut-off text, tap sizes and
   placeholder content. Runs on desktop and phone projects. */

for (const path of KEY_PAGES) {
  test(`@uiux design checks ${path}`, async ({ page }, testInfo) => {
    await page.goto(path);
    await settle(page);
    await page.waitForTimeout(500);
    await evidence(page, `uiux-${testInfo.project.name}`, path === "/" ? "home" : path.slice(1).replace(/\//g, "-"), true);
    const r = await page.evaluate(() => {
      const vis = (e: Element) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0"; };
      const imgs = [...document.querySelectorAll("img")];
      const brokenImages = imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== "lazy").map((i) => i.currentSrc || i.src);
      const noAlt = imgs.filter((i) => !i.hasAttribute("alt")).map((i) => i.src);
      const headingFonts = [...new Set([...document.querySelectorAll("h1,h2,h3")].filter(vis).map((h) => getComputedStyle(h).fontFamily.split(",")[0].replace(/["']/g, "").trim()))];
      const cut = [...document.querySelectorAll("button, a")].filter(vis).filter((e) => {
        const el = e as HTMLElement; const cs = getComputedStyle(el);
        return el.clientWidth > 4 && el.scrollWidth > el.clientWidth + 2 && cs.overflow !== "visible" && cs.whiteSpace === "nowrap" && el.innerText.trim().length > 0;
      }).map((e) => (e as HTMLElement).innerText.trim().slice(0, 40));
      const small = window.innerWidth < 600
        ? [...document.querySelectorAll("button, [role=button], nav a, header a")].filter(vis).filter((e) => { const b = e.getBoundingClientRect(); return b.width < 24 || b.height < 24; }).map((e) => (e.getAttribute("aria-label") || (e as HTMLElement).innerText || e.tagName).trim().slice(0, 40))
        : [];
      const placeholders = (document.body.innerText.match(/to be confirmed|lorem ipsum|TODO|TBD|xxxx/gi) ?? []).length;
      const telugu = [...document.querySelectorAll("[lang=te]")].filter(vis).map((e) => getComputedStyle(e).fontFamily);
      return { brokenImages, noAlt, headingFonts, cut, small, placeholders, telugu };
    });
    await testInfo.attach("design.json", { body: JSON.stringify(r, null, 2), contentType: "application/json" });
    expect.soft(r.brokenImages, "images that failed to load").toEqual([]);
    expect.soft(r.noAlt, "images without alt text").toEqual([]);
    expect.soft(r.headingFonts.every((f) => /DM Sans|DM_Sans/i.test(f)), `heading fonts: ${r.headingFonts.join(", ")}`).toBe(true);
    expect.soft(r.cut, "buttons or links with cut-off text").toEqual([]);
    expect.soft(r.small, "tap targets smaller than 24×24 px on a phone (WCAG 2.5.8)").toEqual([]);
    expect.soft(r.telugu.every((f) => /Telugu/i.test(f)), `Telugu text fonts: ${[...new Set(r.telugu)].join(" | ")}`).toBe(true);
    if (r.placeholders) testInfo.annotations.push({ type: "CONTENT", description: `${r.placeholders} placeholder(s) like "to be confirmed" on ${path}` });
  });
}

test("@uiux no page still shows 'to be confirmed' business details", async ({ page }) => {
  const hits: string[] = [];
  for (const path of ["/contact", "/about", "/shipping-policy", "/refund-policy", "/terms", "/privacy", "/faq", "/"]) {
    await page.goto(path);
    const text = await page.locator("body").innerText();
    const n = (text.match(/to be confirmed/gi) ?? []).length;
    if (n) hits.push(`${path}: ${n}`);
  }
  expect(hits, `placeholders still on: ${hits.join(", ")}`).toEqual([]);
});
