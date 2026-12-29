import { defineConfig, devices } from "@playwright/test";

/* Telanganam QA suite (Playwright).

   QA_TARGET=prod  (default) tests the live site, read-only: no orders,
                   enquiries, reviews or sign-ups are sent to it.
   QA_TARGET=local builds nothing; it starts the already-built site
                   (`npm run build` first) on QA_PORT with in-memory stores
                   and runs the tests that submit forms or call APIs that
                   save data.

   Workers stay at 1 by default: the laptop has 8 GB of memory. */

const TARGET = process.env.QA_TARGET === "local" ? "local" : "prod";
const PORT = Number(process.env.QA_PORT ?? 3199);
const BASE_URL =
  TARGET === "local"
    ? `http://localhost:${PORT}`
    : (process.env.QA_BASE_URL ?? "https://telanganam-website.vercel.app");

// Test-only keys for the local server; never the real ones
export const QA_STAFF_KEY = "qa-staff-key-0123456789abcdef";

const edge = { channel: "msedge" as const };

export default defineConfig({
  testDir: "./tests",
  outputDir: `./reports/artifacts-${TARGET}`,
  workers: Number(process.env.QA_WORKERS ?? 1),
  fullyParallel: false,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [
    ["list"],
    ["html", { outputFolder: process.env.QA_HTML ?? `reports/html-${TARGET}`, open: "never" }],
    ["json", { outputFile: process.env.QA_JSON ?? `reports/results-${TARGET}.json` }],
  ],
  use: {
    baseURL: BASE_URL,
    headless: true,
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
  },
  webServer:
    TARGET === "local"
      ? {
          command: `node node_modules/next/dist/bin/next start -p ${PORT}`,
          cwd: "..",
          url: BASE_URL,
          reuseExistingServer: false,
          timeout: 120_000,
          env: {
            REVIEWS_STORE: "memory",
            REVIEWS_ALLOW_MEMORY: "1",
            SHOP_OPEN: "1",
            REVIEWS_ADMIN_KEY: QA_STAFF_KEY,
            STAFF_ADMIN_KEY: QA_STAFF_KEY,
          },
        }
      : undefined,
  projects: [
    // Every category suite, on a laptop-sized Edge window
    {
      name: "desktop-edge",
      testIgnore: [/responsive\.spec/, /crossbrowser\.spec/],
      use: { ...devices["Desktop Edge"], ...edge, viewport: { width: 1366, height: 768 } },
    },
    // Phone checks for accessibility and design (Pixel 7 in Edge)
    {
      name: "mobile-edge",
      testMatch: [/a11y\.spec/, /uiux\.spec/],
      use: { ...devices["Pixel 7"], ...edge },
    },
    // Layouts from 320 px phones to 1920 px screens
    { name: "responsive", testMatch: /responsive\.spec/, use: { ...edge } },
    // The same key journeys in the other browser engines
    { name: "firefox-desktop", testMatch: /crossbrowser\.spec/, use: { ...devices["Desktop Firefox"] } },
    { name: "safari-desktop", testMatch: /crossbrowser\.spec/, use: { ...devices["Desktop Safari"] } },
    { name: "safari-iphone", testMatch: /crossbrowser\.spec/, use: { ...devices["iPhone 13"] } },
    { name: "safari-ipad", testMatch: /crossbrowser\.spec/, use: { ...devices["iPad (gen 7)"] } },
    { name: "chrome-android", testMatch: /crossbrowser\.spec/, use: { ...devices["Pixel 7"], ...edge } },
  ],
});
