// The public address of the site, used for the sitemap, canonical links and
// search data. Set NEXT_PUBLIC_SITE_URL in Vercel when the own domain is live
// (e.g. https://www.telangaanam.com); until then the Vercel address is used.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://telanganam-website.vercel.app"
).replace(/\/$/, "");

export const absoluteUrl = (path: string) =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

// JSON-LD for a <script type="application/ld+json">, with "<" escaped so
// text in the data can never close the script tag
export const jsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
