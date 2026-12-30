import { sharedAnswer } from "@/lib/shared-answer";
import type { NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { PRODUCTS } from "@/data/catalog";
import { findVariant } from "@/data/skus";
import { checkReview, displayName, toPublic, type Review } from "@/lib/reviews";
import { addReview, approvedReviews, reviewStoreConnected } from "@/lib/review-store";
import { receiptSecret, unseal } from "@/lib/receipt-server";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Product reviews.
   GET  /api/reviews?product=<id>  approved reviews for a product
   POST /api/reviews               a new review from a verified buyer: the
        order's sealed tracking link proves the purchase; it waits for staff
        approval (Admin > Reviews) before it is shown. */

const NO_STORE = { "Cache-Control": "no-store" };
const tooMany = rateLimiter(30, 10 * 60 * 1000);

export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("product") ?? "";
  if (!PRODUCTS.some((p) => p.id === productId)) {
    return Response.json({ ok: false, error: "Unknown product." }, { status: 404, headers: NO_STORE });
  }
  try {
    const reviews = (await approvedReviews(productId))
      .map(toPublic)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    // The same for every visitor, so shared for a minute: a newly approved
    // review can take that long to show
    return Response.json({ ok: true, connected: reviewStoreConnected(), reviews }, { headers: sharedAnswer(60, 300) });
  } catch (e) {
    console.error("[reviews] read failed", e);
    return Response.json({ ok: false, error: "Reviews could not be loaded." }, { status: 503, headers: NO_STORE });
  }
}

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > 12_000) {
    return Response.json({ ok: false, errors: {}, error: "The review is too long." }, { status: 413, headers: NO_STORE });
  }
  if (tooMany(clientKey(request))) {
    return Response.json({ ok: false, errors: {}, error: "Too many reviews from this connection. Please try again later." }, { status: 429, headers: NO_STORE });
  }
  let body: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, errors: {}, error: "Not valid JSON." }, { status: 400, headers: NO_STORE });
  }

  // The purchase: the order's sealed tracking link must include this product
  const secret = receiptSecret();
  const receipt = secret && typeof body.token === "string" ? unseal(body.token, secret) : null;
  if (!receipt) {
    return Response.json(
      { ok: false, errors: {}, error: "Reviews are written from your order's tracking link. Open the link from your confirmation page or WhatsApp message." },
      { status: 403, headers: NO_STORE },
    );
  }
  const product = PRODUCTS.find((p) => p.id === body.productId);
  const bought = product && receipt.items.some((i) => findVariant(i.variantId)?.product.id === product.id);
  if (!product || !bought) {
    return Response.json({ ok: false, errors: {}, error: "This product is not in that order." }, { status: 403, headers: NO_STORE });
  }

  const checked = checkReview(body, product.category);
  if (!checked.ok) {
    return Response.json({ ok: false, errors: checked.errors }, { status: 422, headers: NO_STORE });
  }
  const v = checked.value;
  const review: Review = {
    id: `rv_${Date.now().toString(36)}${randomBytes(4).toString("hex")}`,
    productId: product.id,
    orderNumber: receipt.number,
    rating: v.rating,
    aspects: v.aspects,
    title: v.title,
    body: v.body,
    recommend: v.recommend,
    displayName: displayName(v.name),
    city: v.city,
    createdAt: new Date().toISOString(),
    status: "pending",
    reply: null,
  };

  try {
    const saved = await addReview(review);
    if (saved === "duplicate") {
      return Response.json({ ok: false, errors: {}, error: "You have already reviewed this product for this order. Thank you!" }, { status: 409, headers: NO_STORE });
    }
    console.info("[review]", JSON.stringify({ ...review, stored: saved === "saved" }));
    return Response.json({ ok: true, status: saved === "saved" ? "pending" : "received" }, { headers: NO_STORE });
  } catch (e) {
    console.error("[reviews] save failed", e);
    return Response.json({ ok: false, errors: {}, error: "Your review could not be saved just now. Please try again." }, { status: 503, headers: NO_STORE });
  }
}
