import { ImageResponse } from "next/og";
import { BrandMark, fontOptions, loadTeluguFont } from "@/lib/brand-image";

/* Android home-screen icons for the web app manifest: /app-icon/192 and
   /app-icon/512. Drawn in code, so there is no icon file to keep in step
   with the brand colours. */

const SIZES = new Set([192, 512]);

export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = Number((await params).size);
  if (!SIZES.has(size)) return new Response("Not found", { status: 404 });
  const font = await loadTeluguFont();
  return new ImageResponse(<BrandMark size={size} telugu={font !== null} rounded={false} />, {
    width: size,
    height: size,
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
    ...fontOptions(font),
  });
}
