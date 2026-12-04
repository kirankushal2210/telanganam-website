import { test, expect, evidence, settle } from "./helpers";

/* Responsive Agent: each key page at ten widths, from a 320 px phone to a
   1920 px screen. No sideways scrolling, header and heading visible, the
   right menu for the size, and screenshots at phone, tablet and desktop. */

const WIDTHS = [320, 360, 390, 414, 768, 820, 1024, 1280, 1440, 1920];
const SHOTS = new Set([360, 768, 1440]);
const PAGES = ["/", "/events", "/food", "/handlooms", "/gifts", "/shop/mutton-masala", "/book", "/cart", "/checkout", "/about", "/contact", "/track"];

for (const path of PAGES) {
  test(`@responsive ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await settle(page);
    const problems: string[] = [];
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
      await page.waitForTimeout(250);
      const s = await page.evaluate(() => {
        const doc = document.documentElement;
        const vis = (sel: string) => [...document.querySelectorAll(sel)].some((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== "hidden"; });
        // Elements that stick out past the right edge (the cause of sideways scrolling)
        const wide = [...document.querySelectorAll("body *")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.right > window.innerWidth + 1 && getComputedStyle(e).position !== "fixed"; })
          .filter((e) => !e.closest("[class*=overflow-x-auto],[class*=snap-x],[data-hero-banners]")).slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(" ").slice(0, 2).join(".")}`);
        return { scroll: doc.scrollWidth - doc.clientWidth, wide, logo: vis("header a[href='/']"), h1: vis("h1"), desktopNav: vis("nav[aria-label='Primary navigation']"), menuBtn: vis("button[aria-label='Open menu']") };
      });
      if (s.scroll > 1) problems.push(`${w}px: page scrolls sideways by ${s.scroll}px (${s.wide.join(", ")})`);
      if (!s.logo) problems.push(`${w}px: logo not visible`);
      if (!s.h1 && path !== "/track") problems.push(`${w}px: main heading not visible`);
      if (w >= 1024 && !s.desktopNav) problems.push(`${w}px: desktop menu missing`);
      if (w < 1024 && !s.menuBtn) problems.push(`${w}px: phone menu button missing`);
      if (SHOTS.has(w)) await evidence(page, "responsive", `${path === "/" ? "home" : path.slice(1).replace(/\//g, "-")}-${w}`);
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });
}
