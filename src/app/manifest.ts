import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/config";
import { CREAM, FOREST } from "@/lib/brand-image";

// Web app manifest: lets phones add the shop to the home screen with its
// own icon and name
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_CONFIG.brandName} · ${SITE_CONFIG.brandTelugu}`,
    short_name: SITE_CONFIG.brandName,
    description: SITE_CONFIG.tagline,
    start_url: "/",
    display: "standalone",
    background_color: CREAM,
    theme_color: FOREST,
    lang: "en-IN",
    icons: [
      { src: "/app-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
