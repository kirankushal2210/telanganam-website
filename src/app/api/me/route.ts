import { supabasePublicConfig } from "@/lib/supabase/env";
import { currentUser } from "@/lib/supabase/server";

/* Who is signed in, for pages that run in the browser (checkout fills in
   the email). Nothing more than the email is shared,
   and whether customer accounts are switched on. */

export async function GET() {
  const user = await currentUser();
  return Response.json({ email: user?.email ?? null, accounts: supabasePublicConfig() !== null }, { headers: { "Cache-Control": "no-store, private" } });
}
