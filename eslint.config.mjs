import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "_v1-legacy/**",
    // QA run output (generated report bundles) and downloaded tools
    "qa/reports/**",
    "qa/.tools/**",
    "qa/evidence/**",
    // Design mock-ups, not site code
    "docs/**",
  ]),
]);

export default eslintConfig;
