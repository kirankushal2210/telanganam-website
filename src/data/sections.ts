import type { ProductCategory } from "@/data/catalog";

/* How the site is grouped, in this order everywhere (top menu, home page,
   footer): 1 Events, 2 Telangana Kitchen, 3 Handlooms, 4 Gifts.
   Change a section's name here and it changes on every page. */

export interface EventPage {
  id: string;
  href: string;
  label: string;
  te: string;
  line: string;
  image: string;
}

export const EVENT_PAGES: EventPage[] = [
  {
    id: "catering",
    href: "/events/catering",
    label: "Catering",
    te: "క్యాటరింగ్",
    line: "Home dawaths, weddings, functions & office lunches",
    image: "/images/service-catering-thali.jpg",
  },
  {
    id: "pandugas",
    href: "/events/pandugas",
    label: "Pandugas",
    te: "పండుగలు",
    line: "Maisamma, Yellamma, Bonalu & live stations",
    image: "/images/service-pandugas-bonalu.jpg",
  },
  {
    id: "artists",
    href: "/events/artists",
    label: "Book an artist",
    te: "కళాకారులు",
    line: "Dappu, folk singers & storytellers",
    image: "/images/service-folk.jpg",
  },
];

export const EVENTS_SECTION = {
  href: "/events",
  label: "Events",
  te: "వేడుకలు",
  line: "Catering, pandugas and folk artists for your occasion, anywhere in Hyderabad and Telangana.",
  image: "/images/events.jpg",
};

export interface ShopSection {
  id: "food" | "handlooms" | "gifts";
  href: string;
  label: string;
  te: string;
  line: string;
  categories: ProductCategory[];
  // Photo and short caption for the home-page section tile
  image: string;
  tileLine: string;
}

export const SHOP_SECTIONS: ShopSection[] = [
  {
    id: "food",
    href: "/food",
    label: "Telangana Kitchen",
    te: "తెలంగాణ వంటిల్లు",
    line: "Stone-ground masalas and handmade pindi vantalu from our Hyderabad kitchens.",
    categories: ["masalas", "pindi-vantalu"],
    image: "/images/mutton-masala.jpg",
    tileLine: "Masalas & pindi vantalu",
  },
  {
    id: "handlooms",
    href: "/handlooms",
    label: "Handlooms",
    te: "తెలంగాణ చేనేత",
    line: "Pochampally ikat and Gadwal sarees, dupattas and fabric from Telangana weavers.",
    categories: ["handlooms"],
    image: "/images/ikat-silk-saree.jpg",
    tileLine: "Pochampally & Gadwal sarees",
  },
  {
    id: "gifts",
    href: "/gifts",
    label: "Gifts",
    te: "బహుమతులు",
    line: "Gift boxes pairing our masalas, pindi vantalu and ikat for weddings and festivals.",
    categories: ["combos"],
    image: "/images/ikat-dupatta.jpg",
    tileLine: "Boxes for weddings & festivals",
  },
];

// The section a product category belongs to (for links and breadcrumbs)
export function sectionForCategory(category: ProductCategory): ShopSection {
  return SHOP_SECTIONS.find((s) => s.categories.includes(category)) ?? SHOP_SECTIONS[0];
}

export interface NavLink {
  href: string;
  label: string;
  children?: { href: string; label: string }[];
}

// Top menu, in the agreed order
export const MAIN_NAV: NavLink[] = [
  {
    href: EVENTS_SECTION.href,
    label: EVENTS_SECTION.label,
    children: EVENT_PAGES.map((p) => ({ href: p.href, label: p.label })),
  },
  ...SHOP_SECTIONS.map((s) => ({ href: s.href, label: s.label })),
];
