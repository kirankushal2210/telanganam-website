import React, { Suspense } from "react";
import { CatalogView, ShopCatalogView } from "@/components/shop/ShopCatalogView";
import type { ShopSection } from "@/data/sections";

// One shop section page: Telanganam Kitchen, Handlooms or Gifts. The view
// follows the URL (e.g. ?category=masalas); while that loads, the same view
// without filters is shown, so the page does not jump.
export function ShopSectionPage({ section }: { section: ShopSection }) {
  return (
    <Suspense fallback={<CatalogView categories={section.categories} />}>
      <ShopCatalogView categories={section.categories} />
    </Suspense>
  );
}
