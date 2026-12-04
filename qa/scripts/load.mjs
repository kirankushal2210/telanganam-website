// Load smoke test on the LOCAL production build only.
// Starts `next start` on port 3199 (needs `npm run build` first), runs k6,
// then stops the server.   node qa/scripts/load.mjs
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
const PORT = 3199, BASE = `http://localhost:${PORT}`;
const k6 = ["qa/.tools/k6.exe", "qa/.tools/k6"].find(existsSync) ?? "k6";
mkdirSync("qa/reports", { recursive: true });
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { stdio: "ignore", env: { ...process.env, REVIEWS_STORE: "memory", REVIEWS_ALLOW_MEMORY: "1" } });
let up = false;
for (let i = 0; i < 60 && !up; i++) { try { up = (await fetch(BASE)).ok; } catch { await new Promise((r) => setTimeout(r, 1000)); } }
if (!up) { server.kill(); console.error("Local server did not start. Run `npm run build` first."); process.exit(1); }
const r = spawnSync(k6, ["run", "-e", `BASE=${BASE}`, "--summary-export", "qa/reports/k6-summary.json", "qa/load/k6-smoke.js"], { stdio: "inherit" });
server.kill();
process.exit(r.status ?? 1);
