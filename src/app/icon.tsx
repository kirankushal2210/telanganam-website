import { ImageResponse } from "next/og";
import { BrandMark, fontOptions, loadTeluguFont } from "@/lib/brand-image";

// Browser-tab icon (favicon.ico stays for old browsers)
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  const font = await loadTeluguFont();
  return new ImageResponse(<BrandMark size={64} telugu={font !== null} />, { ...size, ...fontOptions(font) });
}
