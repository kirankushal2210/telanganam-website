import React, { Suspense } from "react";
import { CatalogView, ShopCatalogView } from "@/components/shop/ShopCatalogView";
import type { ShopSection } from "@/data/sections";
import { HeroBanners } from "@/components/home/HeroBanners";
import { SHOP_BANNERS } from "@/data/banners";

// One shop section page: Telanganam Kitchen, Handlooms or Gifts. The view
// follows the URL (e.g. ?category=masalas); while that loads, the same view
// without filters is shown, so the page does not jump.
export function ShopSectionPage({ section }: { section: ShopSection }) {
  // The section's banner pictures loop above the catalogue, as on the home page
  const banners = SHOP_BANNERS[section.id] ?? [];
  return (
    <>
      {banners.length > 0 ? <HeroBanners banners={banners} /> : null}
      <Suspense fallback={<CatalogView categories={section.categories} />}>
        <ShopCatalogView categories={section.categories} />
      </Suspense>
    </>
  );
}
