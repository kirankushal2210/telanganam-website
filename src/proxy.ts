import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { PRODUCTS } from "@/data/catalog";

// Product pages stream, so a missing product would otherwise show the
// not-found page with status 200. Catching unknown slugs here, before
// rendering, returns a real 404 to browsers and search engines.
// When products move to the database this check moves with them.
const KNOWN_SLUGS = new Set(PRODUCTS.map((p) => p.slug));

export function proxy(request: NextRequest) {
  const slug = decodeURIComponent(
    request.nextUrl.pathname.slice("/shop/".length).replace(/\/$/, ""),
  );
  if (KNOWN_SLUGS.has(slug)) return NextResponse.next();
  // An address with no route renders the site's not-found page with a 404
  return NextResponse.rewrite(new URL("/__not-found", request.url));
}

export const config = {
  matcher: "/shop/:slug",
};
