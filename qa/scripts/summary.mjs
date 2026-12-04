// Lead QA: turns the Playwright JSON results into one dashboard table.
//   node qa/scripts/summary.mjs   ->  qa/reports/summary.md (+ printed)
// Counts only what ran. Skipped tests whose annotation says BLOCKED are
// counted as blocked, not passed.
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const DIR = join("qa", "reports");
const files = readdirSync(DIR).filter((f) => /^results-.*\.json$/.test(f) && !f.includes("recheck"));
const area = (file) => (String(file ?? "").match(/(\w+)\.spec/) ?? [, "other"])[1];
const rows = new Map(); const failures = [];

for (const f of files) {
  const run = f.replace(/^results-|\.json$/g, "");
  const data = JSON.parse(readFileSync(join(DIR, f), "utf8"));
  const walk = (suite, file) => {
    for (const s of suite.suites ?? []) walk(s, s.file ?? file);
    for (const spec of suite.specs ?? []) for (const t of spec.tests ?? []) {
      // That early run also ran desktop-edge, which results-prod.json now covers
      if (run === "prod-a11y-uiux" && t.projectName === "desktop-edge") continue;
      const key = `${run} | ${area(spec.file ?? file)} | ${t.projectName}`;
      const r = rows.get(key) ?? { passed: 0, failed: 0, blocked: 0, skipped: 0, flaky: 0 };
      const last = t.results?.at(-1);
      const isBlocked = (t.annotations ?? []).some((a) => a.type === "BLOCKED");
      if (t.status === "skipped") { if (isBlocked) r.blocked++; else r.skipped++; }
      else if (t.status === "expected") r.passed++;
      else if (t.status === "flaky") { r.passed++; r.flaky++; }
      else { r.failed++; failures.push({ run, project: t.projectName, title: spec.title, file: spec.file, line: spec.line, error: (last?.error?.message ?? "").replace(/\u001b\[[0-9;]*m/g, "").split("\n")[0].slice(0, 160) }); }
      rows.set(key, r);
    }
  };
  for (const s of data.suites ?? []) walk(s, s.file);
}

const tot = { passed: 0, failed: 0, blocked: 0, skipped: 0 };
let md = `# QA summary\n\nGenerated ${new Date().toISOString()} from ${files.length} result files in qa/reports.\n\n| Run | Area | Browser | Passed | Failed | Blocked | Skipped |\n|---|---|---|---:|---:|---:|---:|\n`;
for (const [k, r] of [...rows].sort()) { md += `| ${k.split(" | ").join(" | ")} | ${r.passed} | ${r.failed} | ${r.blocked} | ${r.skipped} |\n`; for (const x in tot) tot[x] += r[x]; }
md += `| **Total** | | | **${tot.passed}** | **${tot.failed}** | **${tot.blocked}** | **${tot.skipped}** |\n\n## Failed checks\n\n`;
for (const f of failures) md += `- [${f.run} / ${f.project}] ${f.title} (${f.file}:${f.line}): ${f.error}\n`;
// Every Lighthouse run folder (qa/reports/lighthouse*, each with summary.json)
for (const dir of readdirSync(DIR).filter((d) => d.startsWith("lighthouse") && existsSync(join(DIR, d, "summary.json"))).sort()) {
  const { base, rows: L } = JSON.parse(readFileSync(join(DIR, dir, "summary.json"), "utf8"));
  md += `\n## Lighthouse: ${dir} (${base})\n\n| Page | Form | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |\n|---|---|---:|---:|---:|---:|---|---|---|\n`;
  for (const r of L) md += r.error ? `| ${r.page} | ${r.form} | ${r.error} |||||||\n` : `| ${r.page} | ${r.form} | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${r.LCP} | ${r.CLS} | ${r.TBT} |\n`;
}
const k6 = join(DIR, "k6-summary.json");
if (existsSync(k6)) {
  const m = JSON.parse(readFileSync(k6, "utf8")).metrics;
  const d = m.http_req_duration ?? {}, f = m.http_req_failed ?? {}, n = m.http_reqs ?? {};
  md += `\n## Load (k6, local copy)\n\nRequests ${n.count ?? "?"}, failed ${((f.value ?? f.rate ?? 0) * 100).toFixed(2)}%, median ${Math.round(d.med ?? 0)} ms, p95 ${Math.round(d["p(95)"] ?? 0)} ms, max ${Math.round(d.max ?? 0)} ms.\n`;
}
writeFileSync(join(DIR, "summary.md"), md);
console.log(md);
