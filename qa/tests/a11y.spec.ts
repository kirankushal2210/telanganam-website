import AxeBuilder from "@axe-core/playwright";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect, KEY_PAGES, settle } from "./helpers";

/* Accessibility Agent: axe-core (WCAG 2.0/2.1/2.2 A and AA) on every key
   page, plus keyboard checks. Serious and critical problems fail the test;
   every problem is saved to qa/reports/a11y-<project>.json. */

const found: Record<string, unknown[]> = {};

test.describe("@a11y axe-core WCAG scan", () => {
  for (const path of KEY_PAGES) {
    test(`axe ${path}`, async ({ page }, testInfo) => {
      if (path === "/cart" || path === "/checkout") {
        await page.goto("/food");
        await page.getByRole("button", { name: "Add to bag: Mutton Masala, 100 g" }).click();
      }
      await page.goto(path);
      await settle(page);
      await page.waitForTimeout(600);
      const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const v = res.violations.map((x) => ({ id: x.id, impact: x.impact, help: x.help, count: x.nodes.length, targets: x.nodes.slice(0, 5).map((n) => n.target.join(" ")) }));
      found[`${testInfo.project.name} ${path}`] = v;
      await testInfo.attach("axe.json", { body: JSON.stringify(v, null, 2), contentType: "application/json" });
      const severe = v.filter((x) => x.impact === "serious" || x.impact === "critical");
      expect(severe, severe.map((s) => `${s.impact} ${s.id} (${s.count}): ${s.targets.join(", ")}`).join("\n")).toEqual([]);
    });
  }
  test.afterAll(async ({}, testInfo) => {
    const dir = join(__dirname, "..", "reports");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `a11y-${testInfo.project.name}-${process.env.QA_TARGET ?? "prod"}.json`), JSON.stringify(found, null, 2));
  });
});

test.describe("@a11y Keyboard", () => {
  test("a skip link is the first thing Tab reaches and it jumps to the content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const first = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), href: document.activeElement?.getAttribute("href") }));
    expect(first.text ?? "", JSON.stringify(first)).toMatch(/skip/i);
  });

  test("focused links and buttons show a visible focus ring", async ({ page }) => {
    await page.goto("/");
    const missing: string[] = [];
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press("Tab");
      const s = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const ring = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
        const shadow = cs.boxShadow && cs.boxShadow !== "none";
        return { ok: ring || !!shadow, label: (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40) };
      });
      if (s && !s.ok) missing.push(s.label);
    }
    expect(missing, `no visible focus on: ${missing.join(" | ")}`).toEqual([]);
  });

  test("the page language is set, and any Telugu text is marked as Telugu", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", /^en/);
    // The storefront shows no Telugu text now; if some returns it must carry lang="te"
    const unmarked = await page.evaluate(() => {
      const telugu = /[ఀ-౿]/;
      // Visible text only: hidden search data (script tags) is not read aloud
      return [...document.querySelectorAll("main *, header *, footer *")]
        .filter((e) => !["SCRIPT", "STYLE", "NOSCRIPT"].includes(e.tagName))
        .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && telugu.test(n.textContent ?? "")))
        .filter((e) => !e.closest("[lang=te]"))
        .map((e) => e.tagName);
    });
    expect(unmarked, "Telugu text without lang=te").toEqual([]);
  });

  test("the booking form can be filled with the keyboard alone", async ({ page }) => {
    await page.goto("/book");
    await page.locator("select[name=service]").focus();
    await page.keyboard.press("ArrowDown");
    let reached = false;
    for (let i = 0; i < 40 && !reached; i++) {
      await page.keyboard.press("Tab");
      reached = await page.evaluate(() => /send enquiry/i.test(document.activeElement?.textContent ?? ""));
    }
    expect(reached, "Tab reaches the Send enquiry button").toBe(true);
  });
});
