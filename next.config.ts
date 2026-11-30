import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Content Security Policy: the browser only loads scripts, styles, fonts and
// images from this site. Inline scripts stay allowed because the theme script
// and search data are inline; nonces would make every page render per request.
// Add Razorpay / analytics domains here when those are connected.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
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
    return [{ source: "/catering", destination: "/events/catering", permanent: true }];
  },
};

export default nextConfig;
