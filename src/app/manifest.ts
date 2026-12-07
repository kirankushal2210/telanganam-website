import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/config";

// Web app manifest: lets phones add the shop to the home screen with its
// own icon and name
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_CONFIG.brandName,
    short_name: SITE_CONFIG.brandName,
    description: SITE_CONFIG.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#354b35",
    lang: "en-IN",
    icons: [
      { src: "/images/app-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/images/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/images/app-icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
