import type { Metadata } from "next";
import { ShopSectionPage } from "@/components/shop/ShopSectionPage";
import { SHOP_SECTIONS } from "@/data/sections";

const section = SHOP_SECTIONS.find((s) => s.id === "food")!;

export const metadata: Metadata = {
  alternates: { canonical: section.href },
  title: `${section.label}: Telangana masalas and pindi vantalu`,
  description:
    "Buy stone-ground Telangana masalas and handmade pindi vantalu (sakinalu, ariselu, chekkalu, sunnundalu) online, shipped across India.",
};

export default function FoodPage() {
  return <ShopSectionPage section={section} />;
}
