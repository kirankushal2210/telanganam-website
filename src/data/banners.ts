import type { HeroBanner } from "@/components/home/HeroBanners";
import { EVENTS_SECTION } from "@/data/sections";

/* Banner pictures (public/images/hero-*.jpg, 1600 x 629) for the sliders on
   the home page and the shop pages. Each picture links to its section, and
   the alt text repeats the words printed on it. `focus` says which side the
   words are on, so phones show that side. */

// Opens the home page and leads to the whole shop. Its words run across the
// middle, so phones show the centre of the picture
const ORIGINAL_TASTE: HeroBanner = {
  src: "/images/hero-main-banner.png",
  alt: "The original taste, celebrations and weaves of Telangana. Stone-ground masalas, handmade pindi vantalu, Pochampally ikat, gifts, catering, festivals and folk celebrations. A gift box, laddus, chakralu, turmeric and chilli powder in brass bowls, and folded ikat silk sarees.",
  href: "/shop",
  focus: "center",
};

// The four banners below are about 2:1, a little taller than the slider, so
// wide screens trim a strip from the top and bottom; the words stay clear
const PINDI_VANTALU: HeroBanner = {
  src: "/images/hero-telangana-sweets.png",
  alt: "Authentic Telangana sweets. Ariselu with sesame, chakralu and sunnundalu in brass plates and a bowl.",
  href: "/food?category=pindi-vantalu",
  focus: "left",
};

const FOLK_HERITAGE: HeroBanner = {
  src: "/images/hero-folk-heritage-celebration.png",
  alt: "A celebration of Telangana’s folk heritage. Live performances and traditional beats, thoughtfully curated from the heart of Telangana. Explore events. A singer and a drummer in traditional dress, seated on a mat.",
  href: EVENTS_SECTION.href,
  focus: "right",
};

const HANDLOOMS: HeroBanner = {
  src: "/images/hero-handloom-sarees.png",
  alt: "A celebration of handloom sarees. A maroon ikat saree and a mustard saree, folded, with gold zari borders.",
  href: "/handlooms",
  focus: "left",
};

const MASALAS: HeroBanner = {
  src: "/images/hero-telangana-flavours.png",
  alt: "A celebration of Telangana’s flavours. Authentic masalas from the heart of Telangana. Boti Masala and Chicken Masala packs with brass bowls of ground spice.",
  href: "/food?category=masalas",
  focus: "left",
};

// Made here from the ikat dupatta photo until a designed banner arrives:
// replace public/images/hero-gifts-festivals.jpg with it (same name, 1600 x 629 or larger)
const GIFTS: HeroBanner = {
  src: "/images/hero-gifts-festivals.jpg",
  alt: "Gifts and hampers for every festival: masala boxes, pindi vantalu tins, ikat trunks and wedding favours. A folded Pochampally ikat dupatta by a window.",
  href: "/gifts",
  focus: "right",
};

// Home page, in the order they show
export const HOME_BANNERS: HeroBanner[] = [ORIGINAL_TASTE, PINDI_VANTALU, FOLK_HERITAGE, HANDLOOMS, MASALAS];

// Shop pages: the pictures for that part of the shop
export const SHOP_BANNERS: Record<string, HeroBanner[]> = {
  food: [PINDI_VANTALU, MASALAS],
  handlooms: [HANDLOOMS],
  gifts: [GIFTS],
  all: [PINDI_VANTALU, MASALAS, HANDLOOMS, GIFTS],
};
