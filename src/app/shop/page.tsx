import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogView, ShopCatalogView } from "@/components/shop/ShopCatalogView";

export const metadata: Metadata = {
  alternates: { canonical: "/shop" },
  title: "Shop Telanganam masalas, pindi vantalu and Pochampally handlooms",
  description:
    "Buy authentic stone-ground Telangana masalas, handmade pindi vantalu (sakinalu, ariselu, chekkalu, sunnundalu), and Pochampally ikat silk & cotton handlooms online.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<CatalogView />}>
      <ShopCatalogView />
    </Suspense>
  );
}
