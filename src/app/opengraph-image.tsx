import { ImageResponse } from "next/og";
import { BrandCard, fontOptions, loadTeluguFont } from "@/lib/brand-image";

// The picture shown when a link to the site is shared (WhatsApp, Instagram,
// search). Product pages set their own photo instead.
export const alt = "Telanganam: everything Telangana, in one place";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const font = await loadTeluguFont();
  return new ImageResponse(<BrandCard telugu={font !== null} />, { ...size, ...fontOptions(font) });
}
