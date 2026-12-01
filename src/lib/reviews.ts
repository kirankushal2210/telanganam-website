import type { ProductCategory } from "@/data/catalog";

/* Product reviews from verified buyers. A review can only be written from an
   order's sealed tracking link (lib/receipt.ts), so the server knows the
   person bought that product. Every review waits for staff approval before
   it is shown. These rules run in the browser (to show mistakes) and on the
   server (where they count). */

export type AspectKey =
  | "taste"
  | "freshness"
  | "packaging"
  | "weave"
  | "colour"
  | "finish"
  | "presentation"
  | "quality"
  | "value";

// The three things buyers rate besides the overall stars, by product type
export const ASPECTS: Record<ProductCategory, { key: AspectKey; label: string }[]> = {
  masalas: [
    { key: "taste", label: "Taste & aroma" },
    { key: "freshness", label: "Freshness" },
    { key: "packaging", label: "Packaging & delivery" },
  ],
  "pindi-vantalu": [
    { key: "taste", label: "Taste" },
    { key: "freshness", label: "Freshness & crunch" },
    { key: "packaging", label: "Packaging & delivery" },
  ],
  handlooms: [
    { key: "weave", label: "Weave & fabric quality" },
    { key: "colour", label: "Colour as pictured" },
    { key: "finish", label: "Finish & packaging" },
  ],
  combos: [
    { key: "presentation", label: "Presentation" },
    { key: "quality", label: "Quality of what's inside" },
    { key: "value", label: "Value for money" },
  ],
};

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Review {
  id: string;
  productId: string;
  orderNumber: string;
  rating: number; // 1–5
  aspects: Partial<Record<AspectKey, number>>;
  title: string;
  body: string;
  recommend: boolean;
  // Shown as first name and last initial, e.g. "Asha K."
  displayName: string;
  city: string;
  createdAt: string;
  status: ReviewStatus;
  reply: { text: string; at: string } | null;
}

// What the public sees: no order number
export type PublicReview = Omit<Review, "orderNumber" | "status">;

export interface ReviewDraft {
  rating: number;
  aspects: Partial<Record<AspectKey, number>>;
  title: string;
  body: string;
  recommend: boolean | null;
  name: string;
  city: string;
}

export type ReviewField = "rating" | "aspects" | "title" | "body" | "recommend" | "name" | "city";

export const REVIEW_LIMITS = { title: 80, bodyMin: 20, body: 2000, name: 60, city: 60 };

const str = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");
const stars = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
};

// "asha kumari" → "Asha K."; one word stays as it is
export function displayName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
  return parts.length === 1 ? cap(parts[0]) : `${cap(parts[0])} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}

export type ReviewCheck =
  | { ok: true; value: Omit<ReviewDraft, "recommend"> & { recommend: boolean } }
  | { ok: false; errors: Partial<Record<ReviewField, string>> };

export function checkReview(raw: unknown, category: ProductCategory): ReviewCheck {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: Partial<Record<ReviewField, string>> = {};

  const rating = stars(b.rating);
  if (!rating) errors.rating = "Choose a star rating.";

  const aspectsIn = (b.aspects && typeof b.aspects === "object" ? b.aspects : {}) as Record<string, unknown>;
  const aspects: Partial<Record<AspectKey, number>> = {};
  for (const { key } of ASPECTS[category]) {
    const v = aspectsIn[key];
    if (v === undefined || v === null || v === "" || v === 0) continue;
    const n = stars(v);
    if (!n) errors.aspects = "Ratings for each part go from 1 to 5 stars.";
    else aspects[key] = n;
  }

  const title = str(b.title);
  if (!title) errors.title = "Give your review a short title.";
  else if (title.length > REVIEW_LIMITS.title) errors.title = `Keep the title under ${REVIEW_LIMITS.title} characters.`;

  const body = typeof b.body === "string" ? b.body.trim() : "";
  if (body.length < REVIEW_LIMITS.bodyMin) errors.body = `Tell us a little more (at least ${REVIEW_LIMITS.bodyMin} characters).`;
  else if (body.length > REVIEW_LIMITS.body) errors.body = `Keep the review under ${REVIEW_LIMITS.body} characters.`;
  // Links are a sign of spam; reviews don't need them
  else if (/https?:\/\/|www\./i.test(body)) errors.body = "Please leave out web links.";

  if (b.recommend !== true && b.recommend !== false) errors.recommend = "Say whether you would recommend it.";

  const name = str(b.name);
  if (!name) errors.name = "Enter your name (we show your first name and last initial).";
  else if (name.length > REVIEW_LIMITS.name) errors.name = "Keep the name shorter.";

  const city = str(b.city);
  if (city.length > REVIEW_LIMITS.city) errors.city = "Keep the city shorter.";

  if (Object.keys(errors).length > 0 || !rating) return { ok: false, errors };
  return { ok: true, value: { rating, aspects, title, body, recommend: b.recommend === true, name, city } };
}

export interface ReviewSummary {
  count: number;
  average: number; // to one decimal
  byStars: [number, number, number, number, number]; // 5★ … 1★
  aspects: { key: AspectKey; label: string; average: number; count: number }[];
  recommendPercent: number;
}

export function summarize(reviews: PublicReview[], category: ProductCategory): ReviewSummary {
  const count = reviews.length;
  const byStars: ReviewSummary["byStars"] = [0, 0, 0, 0, 0];
  let total = 0;
  let recommend = 0;
  for (const r of reviews) {
    byStars[5 - r.rating]++;
    total += r.rating;
    if (r.recommend) recommend++;
  }
  const aspects = ASPECTS[category].map(({ key, label }) => {
    const vals = reviews.map((r) => r.aspects[key]).filter((n): n is number => typeof n === "number");
    return {
      key,
      label,
      count: vals.length,
      average: vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0,
    };
  });
  return {
    count,
    average: count ? Math.round((total / count) * 10) / 10 : 0,
    byStars,
    aspects,
    recommendPercent: count ? Math.round((recommend / count) * 100) : 0,
  };
}

export function toPublic(r: Review): PublicReview {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { orderNumber, status, ...rest } = r;
  return rest;
}
