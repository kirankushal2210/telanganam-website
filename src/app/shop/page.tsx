import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogView, ShopCatalogView } from "@/components/shop/ShopCatalogView";
import { HeroBanners } from "@/components/home/HeroBanners";
import { SHOP_BANNERS } from "@/data/banners";

export const metadata: Metadata = {
  alternates: { canonical: "/shop" },
  title: "Shop Telanganam masalas, pindi vantalu and Pochampally handlooms",
  description:
    "Buy authentic stone-ground Telangana masalas, handmade pindi vantalu (sakinalu, ariselu, chekkalu, sunnundalu), and Pochampally ikat silk & cotton handlooms online.",
};

export default function ShopPage() {
  return (
    <>
      <HeroBanners banners={SHOP_BANNERS.all} />
      <Suspense fallback={<CatalogView />}>
        <ShopCatalogView />
      </Suspense>
    </>
  );
}
