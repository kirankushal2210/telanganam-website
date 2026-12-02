import type { HeroBanner } from "@/components/home/HeroBanners";
import { EVENTS_SECTION } from "@/data/sections";

/* Banner pictures (public/images/hero-*.jpg, 1600 x 629) for the sliders on
   the home page and the shop pages. Each picture links to its section, and
   the alt text repeats the words printed on it. `focus` says which side the
   words are on, so phones show that side. */

// No words on this picture: it opens the home page and leads to the whole shop
const FESTIVE_SPREAD: HeroBanner = {
  src: "/images/hero-festive-spread.jpg",
  alt: "A festive Telangana spread: sakinalu, chekkalu, ariselu, sunnundalu and kajjikayalu in brass bowls, freshly ground masalas, gift boxes and a hamper basket, with Pochampally ikat and silk sarees.",
  href: "/shop",
};

const PINDI_VANTALU: HeroBanner = {
  src: "/images/hero-pindi-vantalu.jpg",
  alt: "Traditional flavours, in every bite. Authentic sweets and savouries from the heart of Telangana: sakinalu, chekkalu, ariselu, garijalu, sunnundalu and more on brass plates.",
  href: "/food?category=pindi-vantalu",
  focus: "right",
};

const FOLK_HERITAGE: HeroBanner = {
  src: "/images/hero-folk-heritage.jpg",
  alt: "A celebration of Telangana’s folk heritage: live performances and traditional beats from the heart of Telangana. Singers, drummers and dancers in traditional dress.",
  href: EVENTS_SECTION.href,
  focus: "right",
};

const HANDLOOMS: HeroBanner = {
  src: "/images/hero-handlooms-collection.jpg",
  alt: "Traditional handloom collection: Pochampally ikat, Gadwal sarees, ikat dupattas and ikat fabrics, folded in red, yellow, blue and green.",
  href: "/handlooms",
  focus: "right",
};

const MASALAS: HeroBanner = {
  src: "/images/hero-masalas.jpg",
  alt: "Authentic masalas from our heritage: Boti, Chicken, Mutton and Talakaya masala packs with bowls of freshly ground spice.",
  href: "/food?category=masalas",
  focus: "left",
};

// Made here from the ikat dupatta photo until a designed banner arrives:
// replace public/images/hero-gifts.jpg with it (same name, 1600 x 629 or larger)
const GIFTS: HeroBanner = {
  src: "/images/hero-gifts.jpg",
  alt: "Gifts and hampers for every panduga: masala boxes, pindi vantalu tins, ikat trunks and wedding favours. A folded Pochampally ikat dupatta by a window.",
  href: "/gifts",
  focus: "right",
};

// Home page, in the order they show
export const HOME_BANNERS: HeroBanner[] = [FESTIVE_SPREAD, PINDI_VANTALU, FOLK_HERITAGE, HANDLOOMS, MASALAS];

// Shop pages: the pictures for that part of the shop
export const SHOP_BANNERS: Record<string, HeroBanner[]> = {
  food: [PINDI_VANTALU, MASALAS],
  handlooms: [HANDLOOMS],
  gifts: [GIFTS],
  all: [PINDI_VANTALU, MASALAS, HANDLOOMS, GIFTS],
};
