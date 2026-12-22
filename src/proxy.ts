import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { PRODUCTS } from "@/data/catalog";
import { supabasePublicConfig } from "@/lib/supabase/env";
import { safeNext } from "@/lib/safe-next";
import { STAFF_COOKIE, staffLocked, staffSessionValid } from "@/lib/staff";

// Product pages stream, so a missing product would otherwise show the
// not-found page with status 200. Catching unknown slugs here, before
// rendering, returns a real 404 to browsers and search engines.
// When products move to the database this check moves with them.
const KNOWN_SLUGS = new Set(PRODUCTS.map((p) => p.slug));

function productPage(request: NextRequest) {
  const slug = decodeURIComponent(
    request.nextUrl.pathname.slice("/shop/".length).replace(/\/$/, ""),
  );
  if (KNOWN_SLUGS.has(slug)) return NextResponse.next();
  // An address with no route renders the site's not-found page with a 404
  return NextResponse.rewrite(new URL("/__not-found", request.url));
}

// Customer account pages: keeps the Supabase session cookie fresh and sends
// visitors who are not signed in to the sign-in page
async function accountPage(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isLogin = pathname === "/account/login";
  const config = supabasePublicConfig();
  // Without Supabase the sign-in page explains that accounts are not on yet
  if (!config) return isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/account/login", request.url));

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isLogin) {
    const login = new URL("/account/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }
  if (user && isLogin) {
    return NextResponse.redirect(new URL(safeNext(request.nextUrl.searchParams.get("next")), request.url));
  }
  return response;
}

// Staff pages: only with the session cookie from /staff
function adminPage(request: NextRequest) {
  if (!staffLocked() || staffSessionValid(request.cookies.get(STAFF_COOKIE)?.value)) return NextResponse.next();
  const signIn = new URL("/staff", request.url);
  signIn.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(signIn);
}

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) return adminPage(request);
  if (request.nextUrl.pathname.startsWith("/account")) return accountPage(request);
  return productPage(request);
}

export const config = {
  matcher: ["/shop/:slug", "/account/:path*", "/admin/:path*"],
};
