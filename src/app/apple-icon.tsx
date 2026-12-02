import { ImageResponse } from "next/og";
import { BrandMark, fontOptions, loadTeluguFont } from "@/lib/brand-image";

// iPhone and iPad home-screen icon ("Add to Home Screen")
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const font = await loadTeluguFont();
  return new ImageResponse(<BrandMark size={180} telugu={font !== null} rounded={false} />, { ...size, ...fontOptions(font) });
}
