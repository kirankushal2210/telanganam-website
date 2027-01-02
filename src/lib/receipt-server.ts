import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { SITE_CONFIG } from "@/data/config";
import { findVariant } from "@/data/skus";
import { INDIA, isInternational } from "@/lib/international";
import { quoteOrder, type Shelf } from "@/lib/pricing";
import type { ReceiptPayload } from "@/lib/receipt";
import { codOffered } from "@/lib/payments/methods";
import { isPin, isPostcode, normaliseIntlPhone, normalisePhone } from "@/lib/validate";

/* Server side of order tracking links: checks an order sent by the browser,
   prices it again from the catalogue, and seals it with AES-256-GCM using
   the ORDER_RECEIPT_SECRET setting. Only the server can open a sealed link,
   and any change to it makes it fail to open. */

const VERSION = 1;

function key(secret: string) {
  return createHash("sha256").update(secret).digest();
}

export function seal(payload: ReceiptPayload, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(secret), iv);
  const body = Buffer.concat([cipher.update(deflateRawSync(Buffer.from(JSON.stringify(payload)))), cipher.final()]);
  return Buffer.concat([Buffer.from([VERSION]), iv, cipher.getAuthTag(), body]).toString("base64url");
}

export function unseal(token: string, secret: string): ReceiptPayload | null {
  try {
    if (!/^[A-Za-z0-9_-]{40,6000}$/.test(token)) return null;
    const raw = Buffer.from(token, "base64url");
    if (raw[0] !== VERSION || raw.length < 1 + 12 + 16 + 1) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(secret), raw.subarray(1, 13));
    decipher.setAuthTag(raw.subarray(13, 29));
    const plain = Buffer.concat([decipher.update(raw.subarray(29)), decipher.final()]);
    const payload = JSON.parse(inflateRawSync(plain).toString("utf8")) as ReceiptPayload;
    return payload && payload.v === 1 ? payload : null;
  } catch {
    return null;
  }
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const money = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 10_000_000 ? Math.round(v * 100) / 100 : null;

export type CheckedReceipt = { ok: true; payload: ReceiptPayload } | { ok: false; error: string };

// Checks an order sent to be sealed and records whether its prices match
// the shop's; `now` is for tests. shelf: staff's price changes, or null when
// they could not be read, which leaves the prices unchecked
export function checkReceiptRequest(raw: unknown, now: Date = new Date(), shelf: Shelf | null = { prices: {}, hidden: [] }): CheckedReceipt {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const c = (b.customer && typeof b.customer === "object" ? b.customer : {}) as Record<string, unknown>;

  const number = str(b.number, 40).toUpperCase();
  if (!/^TLG-\d{6}-\d{3,}[A-Z0-9]{0,6}$/.test(number)) return { ok: false, error: "Not a Telangaanam order number." };

  const createdAt = str(b.createdAt, 40);
  const created = Date.parse(createdAt);
  if (Number.isNaN(created) || created > now.getTime() + 60 * 60 * 1000 || created < now.getTime() - 7 * 86_400_000) {
    return { ok: false, error: "The order time is not valid." };
  }

  // Outside India: a served country, a phone with its country code, and a
  // postcode instead of a PIN
  const country = str(c.country, 2).toUpperCase() || INDIA;
  const abroad = country !== INDIA;
  if (abroad && !isInternational(country)) return { ok: false, error: "We don't deliver to that country yet." };
  const phone = abroad ? normaliseIntlPhone(str(c.phone, 20)) : normalisePhone(str(c.phone, 20));
  const pincode = str(c.pincode, 10);
  const name = str(c.name, 80);
  const address = str(c.address, 300);
  const city = str(c.city, 80);
  if (!name || !phone || !(abroad ? isPostcode(pincode) : isPin(pincode)) || !address || !city) {
    return { ok: false, error: "The delivery details are incomplete." };
  }
  const zone: ReceiptPayload["customer"]["zone"] = abroad ? "international" : c.zone === "hyderabad" ? "hyderabad" : "india";
  const state = str(c.state, 60);

  if (!Array.isArray(b.items) || b.items.length === 0 || b.items.length > 60) {
    return { ok: false, error: "The order has no items." };
  }
  const items: ReceiptPayload["items"] = [];
  for (const line of b.items as Record<string, unknown>[]) {
    const variantId = str(line?.variantId, 80);
    const qty = Number(line?.qty);
    const unitPrice = money(line?.unitPrice);
    if (!findVariant(variantId) || !Number.isInteger(qty) || qty < 1 || qty > SITE_CONFIG.maxQtyPerLine || unitPrice === null) {
      return { ok: false, error: "An item in the order is not valid." };
    }
    items.push({ variantId, qty, unitPrice });
  }
  const discount = money(b.discount);
  const shipping = money(b.shipping);
  const total = money(b.total);
  if (discount === null || shipping === null || total === null) return { ok: false, error: "The order totals are not valid." };
  const couponCode = str(b.couponCode, 30).toUpperCase() || null;
  const payBy = b.payBy === "cod" || b.payBy === "online" ? b.payBy : undefined;
  if (payBy === "cod" && !codOffered(abroad, total)) return { ok: false, error: "Cash on delivery isn't available for this order." };

  // Price it again from the catalogue and staff's changes
  const quote = quoteOrder(
    {
    lines: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
    pincode,
    state: state || undefined,
    country: abroad ? country : undefined,
    couponCode: couponCode ?? undefined,
    },
    undefined,
    shelf ?? undefined,
  );
  const verified =
    shelf !== null &&
    quote.ok &&
    Math.abs(quote.total - total) < 0.01 &&
    items.every((i) => quote.lines.find((q) => q.variantId === i.variantId)?.unitPrice === i.unitPrice);

  return {
    ok: true,
    payload: {
      v: 1,
      number,
      createdAt: new Date(created).toISOString(),
      issuedAt: now.toISOString(),
      customer: { name, phone, email: str(c.email, 120), address, city, state, pincode, zone, ...(abroad ? { country } : {}) },
      giftNote: str(b.giftNote, 500),
      items,
      couponCode,
      discount,
      shipping,
      total,
      ...(payBy ? { payBy } : {}),
      check: verified ? "verified" : "not-checked",
      serverTotal: shelf && quote.ok ? quote.total : null,
    },
  };
}

export function receiptSecret(): string | null {
  const s = process.env.ORDER_RECEIPT_SECRET ?? "";
  return s.length >= 32 ? s : null;
}
