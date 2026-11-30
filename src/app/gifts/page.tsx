import type { Metadata } from "next";
import { ShopSectionPage } from "@/components/shop/ShopSectionPage";
import { SHOP_SECTIONS } from "@/data/sections";

const section = SHOP_SECTIONS.find((s) => s.id === "gifts")!;

export const metadata: Metadata = {
  alternates: { canonical: section.href },
  title: "Gifts: Telangana gift boxes for weddings and festivals",
  description:
    "Gift boxes pairing stone-ground masalas, pindi vantalu and Pochampally ikat for weddings, festivals and corporate gifting.",
};

export default function GiftsPage() {
  return <ShopSectionPage section={section} />;
}
