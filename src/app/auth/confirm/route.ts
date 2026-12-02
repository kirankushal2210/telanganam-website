import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { serverSupabase } from "@/lib/supabase/server";

/* The link in the sign-in email lands here: Supabase checks the token in
   the link and the customer is signed in, then sent on to their account.
   (The 6-digit code in the same email is checked on the sign-in page.) */

const TYPES: EmailOtpType[] = ["email", "magiclink", "signup", "recovery", "email_change"];

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash") ?? "";
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/account";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  const supabase = await serverSupabase();
  if (supabase && tokenHash && type && TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(new URL(safeNext, request.url));
  }
  const login = new URL("/account/login", request.url);
  login.searchParams.set("error", "link");
  if (safeNext !== "/account") login.searchParams.set("next", safeNext);
  return NextResponse.redirect(login);
}
