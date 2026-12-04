// Broken link check: every page in the sitemap, every internal link and
// image on them, and the external links (one request each, gently).
//   node qa/scripts/links.mjs [baseUrl]
import { writeFileSync, mkdirSync } from "node:fs";
const BASE = (process.argv[2] ?? process.env.QA_BASE_URL ?? "https://telanganam-website.vercel.app").replace(/\/$/, "");
const UA = { "user-agent": "telanganam-qa-link-check" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u, tries = 3) => { for (let i = 0; i < tries; i++) { try { return (await fetch(u, { headers: UA, redirect: "manual" })).status; } catch (e) { if (i === tries - 1) return "ERR " + e.cause?.code; await sleep(800); } } };
const xml = await (await fetch(BASE + "/sitemap.xml", { headers: UA })).text();
const seeds = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, BASE));
const pages = new Set(seeds), queue = [...seeds], checked = new Map(), from = new Map(), external = new Map();
while (queue.length) {
  const page = queue.shift();
  const res = await fetch(page, { headers: UA }).catch(() => null);
  checked.set(page, res?.status ?? "ERR");
  if (!res || res.status !== 200) continue;
  const html = await res.text();
  const refs = [...html.matchAll(/(?:href|src)="([^"#]+)/g)].map((m) => m[1].replace(/&amp;/g, "&"))
    .concat([...html.matchAll(/srcSet="([^"]+)"/g)].flatMap((m) => m[1].split(",").map((s) => s.trim().split(" ")[0].replace(/&amp;/g, "&"))));
  for (const ref of refs) {
    if (/^(mailto|tel|javascript|data|whatsapp):/.test(ref)) continue;
    let u; try { u = new URL(ref, page); } catch { continue; }
    if (u.origin !== new URL(BASE).origin) { if (/^https?:$/.test(u.protocol) && !external.has(u.href)) external.set(u.href, page); continue; }
    if (!from.has(u.href)) from.set(u.href, page);
    const isPage = !/\.\w{2,5}$/.test(u.pathname) && !u.pathname.startsWith("/_next/") && !u.pathname.startsWith("/api/") && !u.search;
    if (isPage && !pages.has(u.href)) { pages.add(u.href); queue.push(u.href); } else if (!checked.has(u.href)) checked.set(u.href, null);
  }
  await sleep(120);
}
for (const [u, s] of checked) if (s === null) { checked.set(u, await get(u)); await sleep(50); }
const ok = (s) => [200, 301, 302, 307, 308].includes(s);
const broken = [...checked].filter(([, s]) => !ok(s)).map(([u, s]) => ({ status: s, url: u.replace(BASE, ""), on: (from.get(u) ?? "sitemap").replace(BASE, "") }));
const ext = [];
for (const [u, p] of external) { ext.push({ status: await get(u, 2), url: u, on: p.replace(BASE, "") }); }
const out = { base: BASE, at: new Date().toISOString(), pagesCrawled: [...checked.keys()].filter((u) => pages.has(u)).length, linksChecked: checked.size, broken, external: ext };
mkdirSync("qa/reports", { recursive: true });
writeFileSync("qa/reports/links.json", JSON.stringify(out, null, 2));
console.log(`Pages ${out.pagesCrawled}, links/assets ${out.linksChecked}, broken ${broken.length}, external ${ext.length}`);
for (const b of broken) console.log("BROKEN", b.status, b.url, "<- on", b.on);
for (const e of ext) console.log("EXTERNAL", e.status, e.url.slice(0, 100), "<- on", e.on);
process.exitCode = broken.length ? 1 : 0;
