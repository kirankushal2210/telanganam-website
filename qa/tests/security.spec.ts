import { readFileSync } from "node:fs";
import { join } from "node:path";
import { safeNext } from "../../src/lib/safe-next";
import { test, expect, discoverRoutes, ADMIN_PAGES, evidence, blocked, localOnly, QA_STAFF_KEY, IS_LOCAL } from "./helpers";

/* Security Agent: passive checks only on the live site (headers, exposed
   files, access to admin, injection, redirects, CORS). No scanning floods. */

const ADMIN = ADMIN_PAGES(discoverRoutes());

test.describe("@security Headers", () => {
  for (const path of ["/", "/shop/mutton-masala", "/checkout"]) {
    test(`security headers on ${path}`, async ({ request }) => {
      const h = (await request.get(path)).headers();
      expect(h["content-security-policy"]).toMatch(/default-src 'self'/);
      expect(h["content-security-policy"]).toMatch(/frame-ancestors 'none'/);
      expect(h["content-security-policy"]).toMatch(/object-src 'none'/);
      if (!IS_LOCAL) expect(h["strict-transport-security"]).toMatch(/max-age=\d{7,}/);
      expect(h["x-frame-options"]).toBe("DENY");
      expect(h["x-content-type-options"]).toBe("nosniff");
      expect(h["referrer-policy"]).toBeTruthy();
      expect(h["permissions-policy"]).toMatch(/camera=\(\)/);
      expect(h["x-powered-by"]).toBeUndefined();
    });
  }

  test("CSP allows inline scripts ('unsafe-inline')", async ({ request }) => {
    const csp = (await request.get("/")).headers()["content-security-policy"] ?? "";
    // A finding, not a crash: inline scripts weaken protection against injected scripts
    expect.soft(/script-src[^;]*'unsafe-inline'/.test(csp), "script-src should avoid 'unsafe-inline' (use nonces or hashes)").toBe(false);
  });
});

test.describe("@security Files that must not be public", () => {
  for (const path of ["/.env", "/.env.local", "/.git/config", "/.git/HEAD", "/.vercel/project.json", "/package.json", "/next.config.ts", "/supabase/migrations/0001_shop.sql", "/_v1-legacy/index.html", "/src/lib/payments/razorpay.ts", "/tsconfig.json"]) {
    test(`${path} is not served`, async ({ request }) => {
      const r = await request.get(path);
      expect(r.status(), `${path} returned ${r.status()}`).toBeGreaterThanOrEqual(400);
    });
  }

  test("JavaScript source maps are not published", async ({ page, request }) => {
    const scripts: string[] = [];
    page.on("response", (r) => { if (r.url().includes("/_next/static/") && r.url().endsWith(".js")) scripts.push(r.url()); });
    await page.goto("/");
    expect(scripts.length).toBeGreaterThan(0);
    const exposed: string[] = [];
    for (const s of scripts.slice(0, 5)) if ((await request.get(s + ".map")).status() === 200) exposed.push(s + ".map");
    expect(exposed).toEqual([]);
  });
});

test.describe("@security Admin access", () => {
  for (const path of ADMIN) {
    test(`${path} needs a staff login`, async ({ page }) => {
      await page.goto(path);
      const url = page.url();
      // A real sign-in form (button or password/email field), not just the word "login" in a notice
      const showsLogin = (await page.getByRole("button", { name: /sign in|log in|send me a code/i }).count()) > 0
        || (await page.locator('input[type="password"]').count()) > 0;
      await evidence(page, "security", `admin-${path.replace(/\//g, "-")}`);
      // Expected: a visitor who is not staff is sent to a login, not shown the admin screen
      expect(/^\/(staff|account\/login)$/.test(new URL(url).pathname) || showsLogin, `opened ${path} without signing in (url ${url})`).toBe(true);
    });
  }

  test("admin pages tell search engines not to index them", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("staff APIs refuse a missing or wrong key", async ({ request }) => {
    for (const path of ["/api/reviews/admin", "/api/newsletter"]) {
      expect((await request.get(path)).status(), `${path} without key`).toBe(401);
      expect((await request.get(path, { headers: { "x-staff-key": "wrong-key-0000000000" } })).status(), `${path} wrong key`).toBe(401);
    }
  });

  test("staff APIs accept the right key (local)", async ({ request }) => {
    test.skip(!IS_LOCAL, "Needs the local test key");
    expect((await request.get("/api/reviews/admin", { headers: { "x-staff-key": QA_STAFF_KEY } })).status()).toBe(200);
  });
});

test.describe("@security Injection and redirects", () => {
  const XSS = `"><img src=x onerror="window.__xss=1"><script>window.__xss=1</script>`;

  test("search does not run an injected script", async ({ page }) => {
    let dialog = false;
    page.on("dialog", (d) => { dialog = true; d.dismiss(); });
    await page.goto("/shop?q=" + encodeURIComponent(XSS));
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
    expect(dialog).toBe(false);
    await expect(page.locator("main img[src='x']")).toHaveCount(0);
  });

  test("booking form fields do not run an injected script", async ({ page }) => {
    await page.goto("/book?service=" + encodeURIComponent(XSS));
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  });

  test("a failed sign-in link stays on this site", async ({ request, baseURL }) => {
    for (const next of ["https://evil.example", "//evil.example", String.raw`/\evil.example`]) {
      const r = await request.get(`/auth/confirm?token_hash=x&type=email&next=${encodeURIComponent(next)}`, { maxRedirects: 0 });
      const loc = new URL(r.headers()["location"] ?? "/", baseURL);
      expect(loc.host, `next=${next} redirected to ${loc.href}`).toBe(new URL(baseURL!).host);
    }
  });

  test("the 'next' address after sign-in can only be a page on this site", async ({ request, baseURL }) => {
    // All three sign-in paths share src/lib/safe-next.ts: the email-link
    // route, the code form and the proxy for signed-in visitors
    for (const file of ["src/app/auth/confirm/route.ts", "src/components/account/LoginClient.tsx", "src/proxy.ts"]) {
      expect(readFileSync(join(__dirname, "..", "..", file), "utf8"), `${file} must use safeNext`).toContain('from "@/lib/safe-next"');
    }
    // The helper, on addresses that browsers resolve to another site
    const own = new URL(baseURL!).host;
    const leaks: string[] = [];
    for (const next of [String.raw`/\evil.example`, "//evil.example", "/\t/evil.example", "https://evil.example", "/account"]) {
      const host = new URL(safeNext(next), baseURL).host;
      if (host !== own) leaks.push(`${JSON.stringify(next)} -> ${host}`);
    }
    expect(leaks, leaks.join("\n")).toEqual([]);
    // The failed-link route does not pass an outside address on to the sign-in page
    for (const next of ["//evil.example", String.raw`/\evil.example`]) {
      const r = await request.get(`/auth/confirm?token_hash=x&type=email&next=${encodeURIComponent(next)}`, { maxRedirects: 0 });
      const carried = new URL(r.headers()["location"] ?? "/", baseURL).searchParams.get("next");
      if (carried) expect(new URL(carried, baseURL).host, `carried next=${carried}`).toBe(own);
    }
  });

  test("APIs do not allow other websites to read them (CORS)", async ({ request }) => {
    const r = await request.get("/api/me", { headers: { origin: "https://evil.example" } });
    const acao = r.headers()["access-control-allow-origin"];
    expect(acao === undefined || acao === "https://telanganam-website.vercel.app").toBe(true);
  });

  test("plain http is sent to https", async ({ request }) => {
    test.skip(IS_LOCAL, "Live site only");
    const r = await request.get("http://telanganam-website.vercel.app/", { maxRedirects: 0 });
    expect([301, 302, 307, 308]).toContain(r.status());
    expect(r.headers()["location"]).toMatch(/^https:/);
  });
});

// Runs after the functional booking test (files run in name order), because
// it uses up this connection's enquiry allowance on the local server
test.describe("@security Rate limits (local copy only)", () => {
  test("enquiry: the 9th request in 10 minutes is refused (rate limit)", async ({ request }, testInfo) => {
    localOnly(testInfo);
    const date = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10);
    const codes: number[] = [];
    for (let i = 0; i < 10; i++) codes.push((await request.post("/api/enquiry", { data: { service: "Other enquiry", date, name: "QA Rate", phone: "9876543210", notes: `n${i}` } })).status());
    expect(codes, codes.join(",")).toContain(429);
  });

});

test.describe("@security Not testable yet", () => {
  test("Supabase row level security (RLS)", async ({}, testInfo) => {
    blocked(testInfo, "The app does not use the Supabase tables yet; RLS needs a staging project with the migrations applied and test users");
  });
  test("OWASP ZAP baseline scan", async ({}, testInfo) => {
    blocked(testInfo, "Needs about 1-2 GB of free memory (0.7 GB free); run `npm run qa:zap` with Docker when memory allows, against a local or staging copy");
  });
});
