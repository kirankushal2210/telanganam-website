/* Spreadsheet files. Customers type some of what goes in them, and Excel runs
   a cell that starts like a formula, so those get an apostrophe in front.
   Phone numbers such as +91 98765 43210 stay as they are. */
const FORMULA = /^[=@\t\r]|^[+-](?![\d\s-]*$)/;

export function toCsv(rows: (string | number)[][]): string {
  const cell = (c: string | number) => `"${(typeof c === "string" && FORMULA.test(c) ? `'${c}` : String(c)).replace(/"/g, '""')}"`;
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  // The mark at the start tells Excel the file is UTF-8
  const url = URL.createObjectURL(new Blob([`\uFEFF${toCsv(rows)}`], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
