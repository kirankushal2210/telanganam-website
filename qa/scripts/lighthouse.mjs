// Performance Agent: Lighthouse on key pages, phone and desktop, one at a
// time (8 GB laptop). Uses Edge or Chrome already installed.
//   node qa/scripts/lighthouse.mjs [baseUrl]
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const BASE = process.argv[2] ?? process.env.QA_BASE_URL ?? "https://telanganam-website.vercel.app";
// Optional filters: QA_LH_PAGES="/,/shop" QA_LH_FORMS=mobile QA_LH_OUT=qa/reports/lh-before
const PAGES = process.env.QA_LH_PAGES?.split(",") ?? ["/", "/food", "/handlooms", "/gifts", "/events", "/shop/mutton-masala", "/book", "/checkout"];
const FORMS = process.env.QA_LH_FORMS?.split(",") ?? ["mobile", "desktop"];
const OUT = process.env.QA_LH_OUT ?? join("qa", "reports", "lighthouse");
mkdirSync(OUT, { recursive: true });
const browser = [process.env.CHROME_PATH, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome"].find((p) => p && existsSync(p));
const env = { ...process.env, ...(browser ? { CHROME_PATH: browser } : {}) };
const rows = [];
for (const p of PAGES) for (const form of FORMS) {
  const name = `${form}${p.replace(/\//g, "_") || "_"}`;
  const args = ["-y", "lighthouse@12", BASE + p, "--quiet", "--output=json", "--output=html", `--output-path=${join(OUT, name)}`, "--chrome-flags=--headless=new --no-first-run", "--only-categories=performance,accessibility,best-practices,seo"];
  if (form === "desktop") args.push("--preset=desktop");
  if (process.env.QA_LH_THROTTLE) args.push(`--throttling-method=${process.env.QA_LH_THROTTLE}`);
  try { execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", args, { stdio: "ignore", env, shell: process.platform === "win32" }); } catch { rows.push({ page: p, form, error: "lighthouse failed" }); continue; }
  const r = JSON.parse(readFileSync(join(OUT, `${name}.report.json`), "utf8"));
  const c = r.categories, a = r.audits, s = (k) => Math.round(c[k].score * 100);
  rows.push({ page: p, form, performance: s("performance"), accessibility: s("accessibility"), bestPractices: s("best-practices"), seo: s("seo"), LCP: a["largest-contentful-paint"].displayValue, CLS: a["cumulative-layout-shift"].displayValue, TBT: a["total-blocking-time"].displayValue, FCP: a["first-contentful-paint"].displayValue, weight: a["total-byte-weight"].displayValue });
  console.log(form.padEnd(8), p.padEnd(22), JSON.stringify(rows.at(-1)));
}
writeFileSync(join(OUT, "summary.json"), JSON.stringify({ base: BASE, at: new Date().toISOString(), rows }, null, 2));
