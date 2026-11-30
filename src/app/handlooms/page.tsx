import type { Metadata } from "next";
import { ShopSectionPage } from "@/components/shop/ShopSectionPage";
import { SHOP_SECTIONS } from "@/data/sections";

const section = SHOP_SECTIONS.find((s) => s.id === "handlooms")!;

export const metadata: Metadata = {
  alternates: { canonical: section.href },
  title: "Handlooms: Pochampally ikat and Gadwal sarees",
  description:
    "Pochampally double-ikat silk and cotton sarees, dupattas and ikat fabric, and Gadwal sarees, handwoven by Telangana weavers.",
};

export default function HandloomsPage() {
  return <ShopSectionPage section={section} />;
}
