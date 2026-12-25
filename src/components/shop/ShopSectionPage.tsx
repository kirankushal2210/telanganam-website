import React, { Suspense } from "react";
import { CatalogView, ShopCatalogView } from "@/components/shop/ShopCatalogView";
import type { ShopSection } from "@/data/sections";
import { StillBanner, type HeroBanner } from "@/components/home/HeroBanners";
import { SHOP_BANNERS } from "@/data/banners";

/* One shop section page: Telangaanam Kitchen, Handlooms or Gifts. The title
   and the products come first (audit #6). The view follows the URL (e.g.
   ?category=masalas); while that loads, the same view without filters is
   shown, so the page does not jump.
   Banner (owner decision 11, P21 default): one still picture below the
   products, no autoplay and so no pause button; /handlooms and /gifts have
   none. */

// Which of the section's pictures is shown still (the owner may change it)
const STILL_PICTURE: Partial<Record<ShopSection["id"], number>> = { food: 1 };

export function ShopSectionPage({ section }: { section: ShopSection }) {
  const banners = section.id === "gifts" ? [] : (SHOP_BANNERS[section.id] ?? []);
  const still = banners[STILL_PICTURE[section.id] ?? 0] ?? banners[0];
  return (
    <>
      <Suspense fallback={<CatalogView categories={section.categories} />}>
        <ShopCatalogView categories={section.categories} />
      </Suspense>
      {still ? <SectionBanner banner={still} label={`${section.label} highlights`} /> : null}
    </>
  );
}

// The still banner at container width, under the bulk row
export function SectionBanner({ banner, label }: { banner: HeroBanner; label: string }) {
  return (
    <div className="container-page pb-[var(--section-y)]">
      <StillBanner banner={banner} label={label} />
    </div>
  );
}
