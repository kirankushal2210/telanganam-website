import React, { Suspense } from "react";
import type { Metadata } from "next";
import { IkatBand } from "@/components/brand/IkatBand";
import { ShopCatalogView } from "@/components/shop/ShopCatalogView";

export const metadata: Metadata = {
  alternates: { canonical: "/shop" },
  title: "Shop Telanganam masalas, pindi vantalu and Pochampally handlooms",
  description:
    "Buy authentic stone-ground Telangana masalas, handmade pindi vantalu (sakinalu, ariselu, chekkalu, sunnundalu), and Pochampally ikat silk & cotton handlooms online.",
};

export default function ShopPage() {
  return (
    <>
      <IkatBand />
      <section>
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 pt-12 sm:pt-16">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
            Shop Telanganam
          </h1>
            <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
              మా షాప్, తెలంగాణ ఉత్పత్తులు
            </span>
          </div>
          <p className="mt-3 text-[var(--text-muted)]">
            We ship across India, or you can order on WhatsApp.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-16 text-sm text-[var(--text-muted)]">
            Loading catalog…
          </div>
        }
      >
        <ShopCatalogView />
      </Suspense>
    </>
  );
}
