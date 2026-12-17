import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogView, ShopCatalogView } from "@/components/shop/ShopCatalogView";
import { SectionBanner } from "@/components/shop/ShopSectionPage";
import { SHOP_BANNERS } from "@/data/banners";

export const metadata: Metadata = {
  alternates: { canonical: "/shop" },
  title: "Shop Telangaanam masalas, pindi vantalu and Pochampally handlooms",
  description:
    "Buy authentic stone-ground Telangana masalas, handmade pindi vantalu (sakinalu, ariselu, chekkalu, sunnundalu), and Pochampally ikat silk & cotton handlooms online.",
};

// All products and search: title and products first, then one still banner
// picture below them (owner decision 11, P21 default: no autoplay)
export default function ShopPage() {
  const still = SHOP_BANNERS.all[0];
  return (
    <>
      <Suspense fallback={<CatalogView />}>
        <ShopCatalogView />
      </Suspense>
      {still ? <SectionBanner banner={still} label="All products highlights" /> : null}
    </>
  );
}
