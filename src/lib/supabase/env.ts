/* Where the Supabase project is, read on the server from whichever names
   the Vercel integration or .env.local used. The URL and the publishable
   (anon) key are safe to send to the browser: Row Level Security in the
   database decides what a signed-in customer may see. */

export interface SupabasePublicConfig {
  url: string;
  key: string;
}

export function supabasePublicConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    "";
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) && key.length > 20 ? { url, key } : null;
}
