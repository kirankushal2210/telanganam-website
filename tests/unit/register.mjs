// node --import ./tests/unit/register.mjs --test ...
// Lets Node's built-in test runner load the site's TypeScript: maps the
// "@/..." import paths to src/ and fills in the missing .ts extension.
// Node 26 strips the types itself, so no compiler or package is needed.
import { registerHooks } from "node:module";
import { statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// The tests place orders, so the shop is open unless a test closes it
process.env.SHOP_OPEN ??= "1";

const SRC = fileURLToPath(new URL("../../src/", import.meta.url));

const isFile = (p) => {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    // Next's own bundler finds this without the extension; plain Node does not
    if (specifier === "next/server") return nextResolve("next/server.js", context);
    let base = null;
    if (specifier.startsWith("@/")) {
      base = path.join(SRC, specifier.slice(2));
    } else if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:") &&
      !path.extname(specifier)
    ) {
      base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    }
    if (base) {
      for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")]) {
        if (isFile(candidate)) return nextResolve(pathToFileURL(candidate).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});
