// Sign-in return address (src/lib/safe-next.ts): only pages on this site
import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "@/lib/safe-next";

test("pages on this site are kept, with their query and hash", () => {
  assert.equal(safeNext("/account"), "/account");
  assert.equal(safeNext("/account/orders?id=TLG-1#top"), "/account/orders?id=TLG-1#top");
  assert.equal(safeNext("/shop/mutton-masala"), "/shop/mutton-masala");
});

test("other websites fall back to the account page", () => {
  for (const bad of [
    "//evil.example",
    String.raw`/\evil.example`,
    String.raw`/\/evil.example`,
    "/\t/evil.example",
    "/\n/evil.example",
    "https://evil.example",
    "javascript:alert(1)",
    "evil.example",
  ]) assert.equal(safeNext(bad), "/account", JSON.stringify(bad));
});

test("empty or missing uses the fallback", () => {
  assert.equal(safeNext(null), "/account");
  assert.equal(safeNext(undefined), "/account");
  assert.equal(safeNext(""), "/account");
  assert.equal(safeNext("//evil.example", "/"), "/");
});
