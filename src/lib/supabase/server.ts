import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { supabasePublicConfig } from "@/lib/supabase/env";

/* Supabase on the server, signed in as the customer whose session cookie
   came with the request. null when Supabase is not set up. */

export async function serverSupabase(): Promise<SupabaseClient | null> {
  const config = supabasePublicConfig();
  if (!config) return null;
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // A server component can't set cookies; the proxy refreshes them
        }
      },
    },
  });
}

// The signed-in customer, checked with Supabase (not just read from the cookie)
export async function currentUser(): Promise<User | null> {
  const supabase = await serverSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}
