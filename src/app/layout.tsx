import type { Metadata, Viewport } from "next";
import { Cinzel, DM_Sans, Hanken_Grotesk, Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BackToTop } from "@/components/layout/BackToTop";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { WelcomeOffer } from "@/components/layout/WelcomeOffer";
import { ConsentBanner } from "@/components/layout/ConsentBanner";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { WhatsAppPreviewModal } from "@/components/layout/WhatsAppPreviewModal";
import { ThemeSync } from "@/components/layout/ThemeSync";
import { BROWN_THEME_PATHS } from "@/lib/theme";
import { SITE_URL } from "@/lib/site";
import { supabasePublicConfig } from "@/lib/supabase/env";

// DESIGN.md: Newsreader for headings and names, Hanken Grotesk for all
// functional UI. next/font self-hosts the subsets at build time and uses
// font-display: swap.
// Cinzel: inscription-style capitals, used only for the home hero brand line
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  // Not preloaded: on a slow phone it would download ahead of the banner
  // picture. Swap shows the line at once in the fallback face.
  preload: false,
});

// Inter: stand-in for Apple's SF Pro (not licensed for web embedding) on
// the home hero About line. Apple devices show the real SF Pro; Android
// and Windows show Inter, which is drawn to match it closely.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Headings and product names: the closest free match to the serif on
// flamingoestate.com (owner, 23 December 2026)
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

// Everything else
const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

// Only a fallback in Admin (admin.css); the storefront does not use it
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: "600",
  display: "swap",
  preload: false,
});

// Browser chrome colour on phones, matching the canvas in each theme
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1f1411" },
  ],
};

export const metadata: Metadata = {
  // Turns relative links (canonical, share images) into full addresses
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Telangaanam: everything Telangana, in one place",
    template: "%s | Telangaanam",
  },
  description:
    "Stone-ground Telangana masalas, handmade pindi vantalu, Pochampally ikat handlooms and gift boxes, plus catering, festivals and folk artists for your event.",
  // No fixed share title here: each page's own title and description are
  // used when its link is shared (the home page sets its own below)
  openGraph: {
    type: "website",
    siteName: "Telangaanam",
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
      className={`${cinzel.variable} ${inter.variable} ${hanken.variable} ${newsreader.variable} ${dmSans.variable} h-full`}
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
            {/* The account icon shows only while customer accounts are on */}
            <SiteChrome>
              <SiteHeader accountsOn={supabasePublicConfig() !== null} />
            </SiteChrome>
            <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
            <SiteChrome>
              <SiteFooter />
              <BackToTop />
            </SiteChrome>
            <CartDrawer />
            <WhatsAppPreviewModal />
            <ConsentBanner />
            <WelcomeOffer />
          </CartProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
