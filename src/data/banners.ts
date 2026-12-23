import type { HeroBanner } from "@/components/home/HeroBanners";
import { EVENTS_SECTION } from "@/data/sections";

/* Banner pictures (public/images, 1774 x 887) for the sliders on the home
   page and the shop pages. Each picture links to its section, and the alt
   text repeats the words printed on it. `cta` draws a button on the picture:
   `at` is where it sits, in % of the picture (x = its left edge, or its
   centre with align "center"; y = its middle), chosen to fall in a clear
   part of that picture, under its words. `atPhone` moves it on phones, where
   the words are small and the button takes more room. `tall` is the 9:16
   picture the home page shows on a phone held upright: the same artwork,
   stacked, with no printed border. */

// Opens the home page and leads to the whole shop
const ORIGINAL_TASTE: HeroBanner = {
  src: "/images/Hero banner.png",
  alt: "The original taste, celebrations and weaves of Telangana. Stone-ground masalas, handmade pindi vantalu, Pochampally ikat, gifts, catering, festivals and folk celebrations. A gift box, laddus, chakralu, chilli powder in a brass bowl, and folded ikat silk sarees.",
  href: "/shop",
  cta: { label: "Shop all", at: { x: 50, y: 52.2, align: "center" }, atPhone: { x: 13, y: 76, align: "center" } },
  tall: { src: "/images/banner-phone-original-taste.jpg", ctaY: 46 },
  focus: "center",
};

const PINDI_VANTALU: HeroBanner = {
  src: "/images/Telangana Sweets and Savouries Tradition.png",
  alt: "Authentic Telangana sweets and savouries. Festive sweets and traditional savouries rooted in Telangana’s kitchens and celebrations. A chakli and a block of sweet on a brass plate, beside a clay pot and a stone grinder.",
  href: "/food?category=pindi-vantalu",
  cta: { label: "Shop sweets", at: { x: 7.1, y: 81, align: "left" }, atPhone: { x: 7.1, y: 85, align: "left" } },
  tall: { src: "/images/banner-phone-sweets.jpg", ctaY: 48.8 },
  focus: "center",
};

const MASALAS: HeroBanner = {
  src: "/images/Telangana Masalas_ Heritage Kitchen Flavours (1).png",
  alt: "Authentic Telangana masalas. Stone-ground flavours, inspired by the traditional kitchens of Telangana. Boti Masala and Chicken Masala packs with brass bowls of ground spice, beside a grinding stone.",
  href: "/food?category=masalas",
  cta: { label: "Shop masalas", at: { x: 23.1, y: 80, align: "center" }, atPhone: { x: 23.1, y: 85, align: "center" } },
  tall: { src: "/images/banner-phone-masalas.jpg", ctaY: 47.4 },
  focus: "center",
};

const FOLK_HERITAGE: HeroBanner = {
  src: "/images/Telangana’s Folk Heritage Celebration.png",
  alt: "A celebration of Telangana’s folk heritage. Live performances, traditional crafts and age-old festivities from the heart of Telangana. A singer and a drummer in traditional dress, seated on a mat, beside a bathukamma and a drum.",
  href: EVENTS_SECTION.href,
  cta: { label: "Plan an event", at: { x: 62.8, y: 62.5, align: "center" }, atPhone: { x: 62.8, y: 66, align: "center" } },
  tall: { src: "/images/banner-phone-folk-heritage.jpg", ctaY: 46.4 },
  focus: "center",
};

const HANDLOOMS: HeroBanner = {
  src: "/images/Telangana Handloom Sarees Heritage.png",
  alt: "Authentic Telangana handloom sarees. Handwoven traditions, unique motifs and the timeless craftsmanship of Telangana. A wooden loom beside a stack of folded silk sarees.",
  href: "/handlooms",
  cta: { label: "Shop sarees", at: { x: 57.6, y: 69, align: "center" }, atPhone: { x: 57.6, y: 71.5, align: "center" } },
  tall: { src: "/images/banner-phone-sarees.jpg", ctaY: 47.4 },
  focus: "center",
};

// Home page, in the order they show
export const HOME_BANNERS: HeroBanner[] = [ORIGINAL_TASTE, PINDI_VANTALU, FOLK_HERITAGE, HANDLOOMS, MASALAS];

// Shop pages: the pictures for that part of the shop. Each page shows one
// still picture below its products; /gifts shows none (owner decision 11)
export const SHOP_BANNERS: Record<string, HeroBanner[]> = {
  food: [PINDI_VANTALU, MASALAS],
  handlooms: [HANDLOOMS],
  gifts: [ORIGINAL_TASTE],
  all: [ORIGINAL_TASTE, PINDI_VANTALU, MASALAS, HANDLOOMS],
};
