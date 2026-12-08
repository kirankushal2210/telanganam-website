import type { MetadataRoute } from "next";
import { PRODUCTS, productPhotos } from "@/data/catalog";
import { absoluteUrl } from "@/lib/site";

// Every public page. The bag and checkout are left out on purpose: they are
// different for every visitor and are blocked in robots.ts.
const PAGES: {
  path: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
}[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/events", changeFrequency: "monthly", priority: 0.9 },
  { path: "/events/catering", changeFrequency: "monthly", priority: 0.8 },
  { path: "/events/festivals", changeFrequency: "monthly", priority: 0.8 },
  { path: "/events/artists", changeFrequency: "monthly", priority: 0.8 },
  { path: "/food", changeFrequency: "weekly", priority: 0.9 },
  { path: "/handlooms", changeFrequency: "weekly", priority: 0.9 },
  { path: "/gifts", changeFrequency: "weekly", priority: 0.9 },
  { path: "/shop", changeFrequency: "weekly", priority: 0.7 },
  { path: "/book", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.3 },
  { path: "/shipping-policy", changeFrequency: "monthly", priority: 0.3 },
  { path: "/refund-policy", changeFrequency: "monthly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((p) => ({
      url: absoluteUrl(p.path),
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...PRODUCTS.map((p) => ({
      url: absoluteUrl(`/shop/${p.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: productPhotos(p).map((src) => absoluteUrl(src)),
    })),
  ];
}
