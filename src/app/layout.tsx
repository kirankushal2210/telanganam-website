import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  Noto_Sans_Telugu,
} from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { WhatsAppPreviewModal } from "@/components/layout/WhatsAppPreviewModal";
import { ThemeSync } from "@/components/layout/ThemeSync";
import { BROWN_THEME_PATHS } from "@/lib/theme";
import { SITE_URL } from "@/lib/site";

// One family for the whole interface (variable weight + optical size)
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

// Mono only for spec-table labels
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const notoTelugu = Noto_Sans_Telugu({
  variable: "--font-noto-telugu",
  subsets: ["telugu", "latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  // Turns relative links (canonical, share images) into full addresses
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Telanganam: everything Telangana, in one place",
    template: "%s | Telanganam",
  },
  description:
    "Telanganam D2C store and celebrations desk: stone-ground Telangana masalas, handmade pindi vantalu, Pochampally ikat handlooms, Telangana catering, dawath at home, Maisamma and Yellamma pandugas, cultural events, and neera & padi stations.",
  // No fixed share title here: each page's own title and description are
  // used when its link is shared (the home page sets its own below)
  openGraph: {
    type: "website",
    siteName: "Telanganam",
    locale: "en_IN",
    // Preview picture when a link is shared on WhatsApp, Facebook or X
    images: [
      {
        url: "/images/hero-telanganam.jpg",
        alt: "Stone-ground masala, sakinalu and Pochampally ikat silk",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
};

// Runs before paint:
// 1. A browser refresh on any inner page lands back on the home page.
//    Links and typed URLs still open their page normally.
// 2. Pages listed in BROWN_THEME_PATHS get the dark brown theme on first
//    paint, with no light flash; ThemeSync keeps it right on navigation.
const BEFORE_PAINT = `try{var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload"&&location.pathname!=="/")location.replace("/")}catch(e){}try{if(${JSON.stringify(BROWN_THEME_PATHS)}.indexOf(location.pathname)>-1)document.documentElement.dataset.siteTheme="brown"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${plexMono.variable} ${notoTelugu.variable} h-full`}
      // The before-paint script sets data-site-theme, which the server
      // HTML doesn't have
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeSync />
        <MotionProvider>
          <CartProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <CartDrawer />
            <WhatsAppPreviewModal />
          </CartProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
