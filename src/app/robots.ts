import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Personal pages with nothing to rank; the admin goes here when built
      disallow: ["/cart", "/checkout"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
