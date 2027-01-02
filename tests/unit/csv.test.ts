// Spreadsheet downloads (src/lib/csv.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { toCsv } from "@/lib/csv";

test("text from customers can't run as a formula, and numbers and phones stay as they are", () => {
  assert.equal(
    toCsv([["=1+1@x.com", "+cmd@x.com", '@a "b"'], ["+91 98765 43210", -5, "asha@example.com"]]),
    `"'=1+1@x.com","'+cmd@x.com","'@a ""b"""\r\n"+91 98765 43210","-5","asha@example.com"`,
  );
});
