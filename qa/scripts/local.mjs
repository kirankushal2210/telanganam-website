// Runs Playwright against a local production build (forms, orders, rate
// limits). Works the same in cmd, PowerShell and bash.
//   node qa/scripts/local.mjs [extra playwright args]
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["playwright", "test", "--config", "qa/playwright.config.ts", "--project", "desktop-edge", ...process.argv.slice(2)],
  { stdio: "inherit", shell: true, env: { ...process.env, QA_TARGET: "local" } });
process.exit(r.status ?? 1);
