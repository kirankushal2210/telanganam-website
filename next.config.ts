import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Content Security Policy: the browser only loads scripts, styles, fonts and
// images from this site. Inline scripts stay allowed because the theme script
// and search data are inline; nonces would make every page render per request.
// Add Razorpay / analytics domains here when those are connected.
// Razorpay's checkout window (script, frames and calls) is allowed so online
// payment works; Supabase for customer sign-in and, later, orders.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://checkout.razorpay.com https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://*.razorpay.com https://*.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self'",
  // Google Analytics loads only after the visitor accepts cookies
  "connect-src 'self' https://*.supabase.co https://*.razorpay.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  "frame-src 'self' https://*.razorpay.com",
  "object-src 'none'",
  "base-uri 'self'",
  // The bank's page opens in a small window that starts out with these rules
  "form-action 'self' https://*.razorpay.com",
  "frame-ancestors 'none'",
  // No upgrade-insecure-requests: the HSTS header below already keeps the
  // live site on https, and Chrome applies the directive even on
  // http://localhost, which turned the /account → /account/login redirect
  // into an https request that a local `next start` cannot answer
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  // Always use HTTPS for two years, including subdomains
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // No other site may show this one inside a frame (clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  // Browsers must not guess file types
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only our domain, never the full page address
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Turn off device features the site never uses
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  // Next 16 serves only the qualities listed here; the home banners ask for 90
  // Resized photos are kept for 31 days, so customers don't wait for a photo
  // to be made again and the hosting plan's monthly image allowance lasts.
  // To replace a photo, give the new file a new name.
  images: { qualities: [75, 90], minimumCacheTTL: 2678400 },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    turbopackPluginRuntimeStrategy: "forceWorkerThreads",
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // Old addresses from before Events got its own section keep working
  async redirects() {
    return [
      { source: "/catering", destination: "/events/catering", permanent: true },
      // The festivals page was at /events/pandugas
      { source: "/events/pandugas", destination: "/events/festivals", permanent: true },
    ];
  },
};

export default nextConfig;
