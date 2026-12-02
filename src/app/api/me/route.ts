import { currentUser } from "@/lib/supabase/server";

/* Who is signed in, for pages that run in the browser (checkout fills in
   the email). Nothing more than the email is shared. */

export async function GET() {
  const user = await currentUser();
  return Response.json({ email: user?.email ?? null }, { headers: { "Cache-Control": "no-store, private" } });
}
