import type { HeroBanner } from "@/components/home/HeroBanners";
import { EVENTS_SECTION } from "@/data/sections";

/* Banner pictures (public/images, 1774 x 887) for the sliders on the home
   page and the shop pages. Each picture links to its section, and the alt
   text repeats the words printed on it. */

// Opens the home page and leads to the whole shop
const ORIGINAL_TASTE: HeroBanner = {
  src: "/images/Hero banner.png",
  alt: "The original taste, celebrations and weaves of Telangana. Stone-ground masalas, handmade pindi vantalu, Pochampally ikat, gifts, catering, festivals and folk celebrations. A gift box, laddus, chakralu, chilli powder in a brass bowl, and folded ikat silk sarees.",
  href: "/shop",
  focus: "center",
};

const PINDI_VANTALU: HeroBanner = {
  src: "/images/Telangana Sweets and Savouries Tradition.png",
  alt: "Authentic Telangana sweets and savouries. Festive sweets and traditional savouries rooted in Telangana’s kitchens and celebrations. A chakli and a block of sweet on a brass plate, beside a clay pot and a stone grinder.",
  href: "/food?category=pindi-vantalu",
  focus: "center",
};

const MASALAS: HeroBanner = {
  src: "/images/Telangana Masalas_ Heritage Kitchen Flavours (1).png",
  alt: "Authentic Telangana masalas. Stone-ground flavours, inspired by the traditional kitchens of Telangana. Boti Masala and Chicken Masala packs with brass bowls of ground spice, beside a grinding stone.",
  href: "/food?category=masalas",
  focus: "center",
};

const FOLK_HERITAGE: HeroBanner = {
  src: "/images/Telangana’s Folk Heritage Celebration.png",
  alt: "A celebration of Telangana’s folk heritage. Live performances, traditional crafts and age-old festivities from the heart of Telangana. A singer and a drummer in traditional dress, seated on a mat, beside a bathukamma and a drum.",
  href: EVENTS_SECTION.href,
  focus: "center",
};

const HANDLOOMS: HeroBanner = {
  src: "/images/Telangana Handloom Sarees Heritage.png",
  alt: "Authentic Telangana handloom sarees. Handwoven traditions, unique motifs and the timeless craftsmanship of Telangana. A wooden loom beside a stack of folded silk sarees.",
  href: "/handlooms",
  focus: "center",
};

// Home page, in the order they show
export const HOME_BANNERS: HeroBanner[] = [ORIGINAL_TASTE, PINDI_VANTALU, FOLK_HERITAGE, HANDLOOMS, MASALAS];

// Shop pages: the pictures for that part of the shop. Gifts has no banner of
// its own yet, so it shows the main one
export const SHOP_BANNERS: Record<string, HeroBanner[]> = {
  food: [PINDI_VANTALU, MASALAS],
  handlooms: [HANDLOOMS],
  gifts: [ORIGINAL_TASTE],
  all: [ORIGINAL_TASTE, PINDI_VANTALU, MASALAS, HANDLOOMS],
};
