import { PRODUCTS, type ProductCategory } from "@/data/catalog";
import type { SubIconName } from "@/components/brand/SubIcons";

/* How the site is grouped, in this order everywhere (top menu, home page,
   footer): 1 Events, 2 Telangaanam Kitchen, 3 Handlooms, 4 Gifts.
   Change a section's name here and it changes on every page. */

export interface EventPage {
  id: string;
  href: string;
  label: string;
  te: string;
  line: string;
  image: string;
  // Part of the photo to keep when it is cropped
  focus?: string;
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
    href: "/events/festivals",
    label: "Festivals",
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
    focus: "50% 0%",
  },
];

export const EVENTS_SECTION = {
  href: "/events",
  label: "Events",
  te: "వేడుకలు",
  line: "Catering, festivals and folk artists for your occasion, anywhere in Hyderabad and Telangana.",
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
    label: "Telangaanam Kitchen",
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

// Kitchen sub-collections, backed by the real catalog categories
export const KITCHEN_LINKS = [
  { href: "/food?category=masalas", label: "Masalas" },
  { href: "/food?category=pindi-vantalu", label: "Pindi Vantalu" },
];

/* THE category order (DESIGN.md, mandatory): Events → Telangaanam Kitchen →
   Handlooms → Gifts. The top menu, phone menu, footer and home page all
   read this list, so the order lives in one place. */
export interface CategoryGroup {
  id: "events" | ShopSection["id"];
  href: string;
  label: string;
  te: string;
  line: string;
  image: string;
  children: { href: string; label: string }[];
  // Desktop menu panel: a row of illustrated sub-collections + Shop all
  menu: {
    items: { href: string; label: string; icon: SubIconName }[];
    shopAll: { href: string; label: string };
  };
}

const giftIcon: Record<string, SubIconName> = {
  "telangana-masala-combo": "masala-box",
  "panduga-pindi-box": "pindi-box",
  "telanganam-utsav-hamper": "trunk",
};

// Real routes and catalog data only
const MENUS: Record<CategoryGroup["id"], CategoryGroup["menu"]> = {
  events: {
    items: [
      { href: "/events/catering", label: "Catering", icon: "catering" },
      { href: "/events/festivals", label: "Festivals", icon: "pandugas" },
      { href: "/events/artists", label: "Book an artist", icon: "artists" },
      { href: "/book", label: "Send an enquiry", icon: "enquiry" },
    ],
    shopAll: { href: "/events", label: "See all events" },
  },
  food: {
    items: [
      { href: "/food?category=masalas", label: "Masalas", icon: "masalas" },
      { href: "/food?category=pindi-vantalu&taste=savoury", label: "Savoury snacks", icon: "savoury" },
      { href: "/food?category=pindi-vantalu&taste=sweet", label: "Sweets", icon: "sweet" },
    ],
    shopAll: { href: "/food", label: "Shop all" },
  },
  handlooms: {
    items: [
      { href: "/handlooms?fabric=silk", label: "Silk sarees", icon: "silk" },
      { href: "/handlooms?fabric=cotton", label: "Cotton sarees & dupattas", icon: "cotton" },
      { href: "/handlooms?fabric=fabric", label: "Fabric by the metre", icon: "fabric" },
    ],
    shopAll: { href: "/handlooms", label: "Shop all" },
  },
  gifts: {
    items: PRODUCTS.filter((p) => p.category === "combos").map((p) => ({
      href: `/shop/${p.slug}`,
      label: p.name,
      icon: giftIcon[p.slug] ?? "trunk",
    })),
    shopAll: { href: "/gifts", label: "Shop all" },
  },
};

const shop = (id: ShopSection["id"]) => SHOP_SECTIONS.find((x) => x.id === id)!;

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "events",
    href: EVENTS_SECTION.href,
    label: EVENTS_SECTION.label,
    te: EVENTS_SECTION.te,
    line: "Catering, festivals & folk artists",
    image: EVENTS_SECTION.image,
    children: EVENT_PAGES.map((p) => ({ href: p.href, label: p.label })),
    menu: MENUS.events,
  },
  ...(["food", "handlooms", "gifts"] as const).map((id) => {
    const x = shop(id);
    return {
      id,
      href: x.href,
      label: x.label,
      te: x.te,
      line: x.tileLine,
      image: x.image,
      children: id === "food" ? KITCHEN_LINKS : [],
      menu: MENUS[id],
    };
  }),
];

// Top menu: the four groups in order, then Our Story
export const MAIN_NAV: NavLink[] = [
  ...CATEGORY_GROUPS.map((g) => ({
    href: g.href,
    label: g.label,
    children: g.children.length
      ? [{ href: g.href, label: g.id === "events" ? "All events" : `All ${g.label}` }, ...g.children]
      : undefined,
  })),
  { href: "/about", label: "Our Story" },
];
