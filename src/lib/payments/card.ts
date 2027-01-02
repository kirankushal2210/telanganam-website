/* The card a customer types at checkout. It lives in the page's memory only and
   goes from the browser straight to Razorpay: never to our server, never into
   storage, never into a log. */

export interface CardInput {
  number: string;
  name: string;
  // MM/YY
  expiry: string;
  cvv: string;
}
export type CardNetwork = "visa" | "mastercard" | "rupay" | "amex";
export type CardErrors = Partial<Record<keyof CardInput, string>>;

export const EMPTY_CARD: CardInput = { number: "", name: "", expiry: "", cvv: "" };

const digits = (v: string) => v.replace(/\D/g, "");

export function cardNetwork(number: string): CardNetwork | null {
  const n = digits(number);
  if (/^3[47]/.test(n)) return "amex";
  if (/^(60|65|81|82|508|353|356)/.test(n)) return "rupay";
  if (/^4/.test(n)) return "visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(n)) return "mastercard";
  return null;
}

// "4100 2800 0000 1007"; American Express is printed 4-6-5
export function formatCardNumber(v: string): string {
  const amex = cardNetwork(v) === "amex";
  const n = digits(v).slice(0, amex ? 15 : 19);
  return (amex ? [n.slice(0, 4), n.slice(4, 10), n.slice(10)] : (n.match(/.{1,4}/g) ?? [])).filter(Boolean).join(" ");
}

// "5" becomes "05/", "1228" and a pasted "12/2028" become "12/28"
export function formatExpiry(v: string, before = ""): string {
  let n = digits(v);
  if (/^[2-9]/.test(n)) n = `0${n}`;
  if (n.length === 6 && n.slice(2, 4) === "20") n = n.slice(0, 2) + n.slice(4);
  n = n.slice(0, 4);
  // Deleting the slash must not put it straight back
  if (n.length === 2 && before.length > v.length) return n;
  return n.length >= 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
}

// The check digit every card number carries: catches most typing mistakes
function passesLuhn(n: string): boolean {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2) d = d > 4 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
}

export const cvvLength = (number: string) => (cardNetwork(number) === "amex" ? 4 : 3);

export function cardErrors(c: CardInput, now = new Date()): CardErrors {
  const e: CardErrors = {};
  const n = digits(c.number);
  if (!n) e.number = "Enter your card number.";
  else if (n.length < 13 || !passesLuhn(n)) e.number = "Check the card number. It doesn't look right.";

  const [, mm, yy] = c.expiry.match(/^(\d{2})\/(\d{2})$/) ?? [];
  if (!c.expiry) e.expiry = "Enter the expiry date.";
  else if (!mm || Number(mm) < 1 || Number(mm) > 12) e.expiry = "Use the month and year on the card, like 08/29.";
  else if (Number(yy) * 12 + Number(mm) < (now.getFullYear() % 100) * 12 + now.getMonth() + 1) e.expiry = "This card has expired.";

  const len = cvvLength(c.number);
  if (!c.cvv) e.cvv = "Enter the CVV.";
  else if (c.cvv.length !== len) e.cvv = `The CVV is ${len} digits.`;

  if (!c.name.trim()) e.name = "Enter the name on the card.";
  return e;
}

// As Razorpay's createPayment takes it
export function cardForRazorpay(c: CardInput) {
  const [month, year] = c.expiry.split("/");
  return { "card[number]": digits(c.number), "card[name]": c.name.trim(), "card[expiry_month]": month, "card[expiry_year]": year, "card[cvv]": c.cvv };
}
