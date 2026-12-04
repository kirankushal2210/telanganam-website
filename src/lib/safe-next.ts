/* Where to send a visitor after sign-in. The `next` address comes from the
   page address, so anyone can put any text in it. Only a page on this site
   is allowed; anything else falls back to the account page.

   A plain `startsWith("/")` check is not enough: browsers read `//host`,
   `/\host` and `/<tab>/host` as another website. So the address is resolved
   against a dummy origin, and kept only if it stays on that origin. */

const ORIGIN = "https://this-site.invalid";

export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  if (!next || !next.startsWith("/")) return fallback;
  try {
    const url = new URL(next, ORIGIN);
    if (url.origin !== ORIGIN) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
