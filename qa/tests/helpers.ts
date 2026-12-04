import { test as base, expect, type Page, type TestInfo } from "@playwright/test";
import { readdirSync, readFileSync, statSync, mkdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

/* Shared by every spec: where the site is, which pages exist, a watcher for
   console errors and failed requests, and evidence screenshots. */

export const IS_LOCAL = process.env.QA_TARGET === "local";
export const QA_STAFF_KEY = "qa-staff-key-0123456789abcdef";
const ROOT = join(__dirname, "..", "..");

// Every page route in src/app (folders with a page.tsx), dynamic ones left out
export function discoverRoutes(): string[] {
  const app = join(ROOT, "src", "app");
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
        if (name === "api" || name.startsWith("[") || name.startsWith("_")) continue;
        walk(full);
      } else if (name === "page.tsx") {
        const r = "/" + relative(app, dir).split(sep).filter((s) => !s.startsWith("(")).join("/");
        out.push(r === "/" ? "/" : r.replace(/\/$/, ""));
      }
    }
  };
  walk(app);
  return out.sort();
}

// Product slugs from the catalogue file
export function productSlugs(): string[] {
  const src = readFileSync(join(ROOT, "src", "data", "catalog.ts"), "utf8");
  return [...src.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
}

// Pages that need an order number, a token or a sign-in to show content
export const PARAM_PAGES = ["/order", "/invoice", "/review", "/track"];
export const ADMIN_PAGES = (routes: string[]) => routes.filter((r) => r.startsWith("/admin"));
export const KEY_PAGES = ["/", "/events", "/food", "/handlooms", "/gifts", "/shop", "/shop/mutton-masala", "/book", "/cart", "/checkout", "/about", "/contact", "/faq", "/track", "/account/login", "/wishlist"];

// Ignore third-party noise; everything from the site itself counts
const IGNORED = [/google-analytics|googletagmanager/, /favicon\.ico$/, /\/__nextjs/];

export type Watch = { consoleErrors: string[]; failedRequests: string[]; pageErrors: string[] };

export const test = base.extend<{ watch: Watch }>({
  watch: [
    async ({ page }, use, testInfo) => {
      const w: Watch = { consoleErrors: [], failedRequests: [], pageErrors: [] };
      page.on("console", (m) => {
        if (m.type() === "error" && !IGNORED.some((r) => r.test(m.location().url ?? ""))) w.consoleErrors.push(`${m.text().slice(0, 300)} @ ${m.location().url ?? ""}`);
      });
      page.on("pageerror", (e) => w.pageErrors.push(String(e.message).slice(0, 300)));
      page.on("requestfailed", (r) => {
        const err = r.failure()?.errorText ?? "";
        // Navigations and prefetches that the browser itself cancels are not failures
        if (/ERR_ABORTED|NS_BINDING_ABORTED|cancelled|Load request cancelled/i.test(err)) return;
        if (!IGNORED.some((x) => x.test(r.url()))) w.failedRequests.push(`${err} ${r.method()} ${r.url()}`);
      });
      page.on("response", (r) => {
        const u = r.url();
        if (r.status() >= 500 && !IGNORED.some((x) => x.test(u))) w.failedRequests.push(`HTTP ${r.status()} ${r.request().method()} ${u}`);
      });
      await use(w);
      if (w.consoleErrors.length || w.failedRequests.length || w.pageErrors.length) {
        await testInfo.attach("browser-problems.json", { body: JSON.stringify(w, null, 2), contentType: "application/json" });
      }
    },
    { auto: true },
  ],
});
export { expect };

// Screenshot kept as evidence under qa/evidence/<category>/<name>.png
export async function evidence(page: Page, category: string, name: string, fullPage = false) {
  const dir = join(ROOT, "qa", "evidence", category);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${name.replace(/[^a-z0-9-]+/gi, "_")}.png`);
  await page.screenshot({ path: file, fullPage, animations: "disabled" });
  return file;
}

// Marks a test as BLOCKED (needs credentials or setup) in the results
export function blocked(testInfo: TestInfo, reason: string) {
  testInfo.annotations.push({ type: "BLOCKED", description: reason });
  test.skip(true, `BLOCKED: ${reason}`);
}

// Local-only guard for anything that submits data
export function localOnly(testInfo: TestInfo) {
  if (!IS_LOCAL) {
    testInfo.annotations.push({ type: "LOCAL-ONLY", description: "Submits data; runs only against the local copy (QA_TARGET=local)" });
    test.skip(true, "Local only: submits data");
  }
}

// On the live site, make sure no form or saving API can be reached by accident
export async function guardProduction(page: Page) {
  if (IS_LOCAL) return;
  await page.route(/\/api\/(enquiry|newsletter|reviews(?!\?)|payments\/razorpay$)/, (route) =>
    route.request().method() === "GET" ? route.continue() : route.abort("blockedbyclient"),
  );
}

// Waits for the client to be interactive enough to click
export async function settle(page: Page) {
  await page.waitForLoadState("domcontentloaded");
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
}
