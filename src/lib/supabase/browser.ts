import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SupabasePublicConfig } from "@/lib/supabase/env";

// One Supabase client per browser tab; the session lives in cookies so the
// server sees it too
let client: SupabaseClient | null = null;

export function browserSupabase(config: SupabasePublicConfig): SupabaseClient {
  if (!client) client = createBrowserClient(config.url, config.key);
  return client;
}
