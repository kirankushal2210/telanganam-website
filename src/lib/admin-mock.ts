import { PRODUCTS, type Product, type ProductCategory } from "@/data/catalog";
import { findVariant } from "@/data/skus";
import { BOOKING_SERVICES, CATERING_TIERS, EVENT_PACKAGES } from "@/data/services";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  const hasPaise = Math.abs(paise % 100) !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: hasPaise ? 2 : 0,
  }).format(rupees);
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* -------------------------------------------------------------------------- */
/* Shared Types                                                               */
/* -------------------------------------------------------------------------- */

export type AdminVertical = "Kitchen" | "Handlooms" | "Gift Boxes";
export type AdminProductType = "Perishable" | "Non-Perishable" | "Handloom" | "Gift Box";
export type OrderStatus = "Pending" | "Packed" | "Shipped" | "Delivered" | "Cancelled";
export type PaymentMethod = "PREPAID" | "COD";
export type PaymentStatus = "Paid" | "Pending" | "Refunded";
export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock" | "1-of-1";
export type BookingStatus = "New" | "Quoted" | "Confirmed" | "Cancelled";
export type DateRangeKey = "7D" | "30D" | "90D";
export type AdminRole = "OWNER" | "OPS" | "SUPPORT";

export interface AdminVariant {
  id: string;
  sku: string;
  label: string;
  pricePaise: number;
  compareAtPaise?: number;
  stock: number;
  isOneOfOne: boolean;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  te: string;
  vertical: AdminVertical;
  category: ProductCategory;
  productType: AdminProductType;
  description: string;
  images: string[];
  active: boolean;
  hsnCode: string;
  gstRate: 0 | 5 | 12 | 18;
  shelfLifeNote: string;
  variants: AdminVariant[];
}

export interface EventBooking {
  id: string;
  inquiryCode: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  eventType: string;
  serviceOption: string;
  eventDate: string;
  location: string;
  guestCount: number;
  estimatedQuotePaise: number;
  status: BookingStatus;
  internalNotes: string;
  createdAt: string;
}

export interface AdminCoupon {
  id: string;
  code: string;
  discountType: "percent" | "flat";
  discountValue: number; // % integer or rupees
  minOrderPaise: number;
  usedCount: number;
  maxUses: number;
  expiresAt: string;
  active: boolean;
  note?: string;
}

export interface AnnouncementBar {
  text: string;
  linkUrl: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface HeroBanner {
  id: string;
  headline: string;
  subline: string;
  image: string;
  ctaLabel: string;
  ctaUrl: string;
  sortOrder: number;
  active: boolean;
}

export type FaqGroup = "Kitchen" | "Handlooms" | "Shipping" | "Events";

export interface CmsFaq {
  id: string;
  group: FaqGroup;
  question: string;
  answer: string;
}

export interface StoreSettings {
  whatsappNumber: string;
  freeShippingThresholdPaise: number;
  codEnabled: boolean;
  prepaidDiscountPaise: number;
  dispatchNotice: string;
}

export interface CmsContent {
  announcement: AnnouncementBar;
  banners: HeroBanner[];
  faqs: CmsFaq[];
  settings: StoreSettings;
}

export interface AdminTeamMember {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastActiveAt: string;
}

export interface InventoryAlert {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  sku: string;
  image: string;
  stock: number;
  status: StockStatus;
  vertical: AdminVertical;
}

/* -------------------------------------------------------------------------- */
/* Real Catalog Enrichment                                                    */
/* -------------------------------------------------------------------------- */

function verticalFor(category: ProductCategory): AdminVertical {
  if (category === "handlooms") return "Handlooms";
  if (category === "combos") return "Gift Boxes";
  return "Kitchen";
}

function productTypeFor(product: Product): AdminProductType {
  if (product.category === "combos") return "Gift Box";
  if (product.category === "handlooms") return "Handloom";
  if (product.category === "pindi-vantalu") return "Perishable";
  return "Non-Perishable";
}

// Deterministic realistic stock counts (including intentional low stock, OOS, and 1-of-1 sarees)
const MOCK_STOCK_BY_VARIANT: Record<string, { stock: number; isOneOfOne?: boolean; compareAtPaise?: number }> = {
  "mutton-masala-100g": { stock: 42 },
  "mutton-masala-250g": { stock: 7 }, // Low stock alert
  "mutton-masala-500g": { stock: 19, compareAtPaise: 65000 },
  "chicken-masala-100g": { stock: 54 },
  "chicken-masala-250g": { stock: 28 },
  "chicken-masala-500g": { stock: 11 },
  "boti-masala-100g": { stock: 31 },
  "boti-masala-250g": { stock: 5 }, // Low stock alert
  "boti-masala-500g": { stock: 14 },
  "talakaya-masala-100g": { stock: 22 },
  "talakaya-masala-250g": { stock: 0 }, // Out of stock
  "talakaya-masala-500g": { stock: 8 },
  "sakinalu-250g": { stock: 26 },
  "sakinalu-500g": { stock: 4 }, // Low stock alert
  "sakinalu-1kg": { stock: 12 },
  "chekkalu-250g": { stock: 33 },
  "chekkalu-500g": { stock: 16 },
  "chekkalu-1kg": { stock: 9 },
  "murukulu-250g": { stock: 24 },
  "murukulu-500g": { stock: 15 },
  "murukulu-1kg": { stock: 6 },
  "ariselu-250g": { stock: 6 }, // Low stock alert
  "ariselu-500g": { stock: 10 },
  "ariselu-1kg": { stock: 5 },
  "garijalu-250g": { stock: 18 },
  "garijalu-500g": { stock: 11 },
  "garijalu-1kg": { stock: 4 },
  "bellam-gavvalu-250g": { stock: 29 },
  "bellam-gavvalu-500g": { stock: 14 },
  "bellam-gavvalu-1kg": { stock: 7 },
  "nuvvula-undalu-250g": { stock: 20 },
  "nuvvula-undalu-500g": { stock: 12 },
  "nuvvula-undalu-1kg": { stock: 6 },
  "sunnundalu-250g": { stock: 23 },
  "sunnundalu-500g": { stock: 3 }, // Low stock alert
  "sunnundalu-1kg": { stock: 8 },
  "ikat-silk-saree-std": { stock: 1, isOneOfOne: true, compareAtPaise: 1420000 },
  "ikat-silk-saree-gift": { stock: 1, isOneOfOne: true, compareAtPaise: 1480000 },
  "ikat-cotton-saree-55": { stock: 9 },
  "ikat-cotton-saree-62": { stock: 6 },
  "gadwal-saree-sico": { stock: 4 },
  "gadwal-saree-silk": { stock: 1, isOneOfOne: true, compareAtPaise: 1950000 },
  "ikat-dupatta-cotton": { stock: 14 },
  "ikat-dupatta-silkcotton": { stock: 7 },
  "ikat-fabric-1m": { stock: 36 },
  "ikat-fabric-25m": { stock: 18 },
  "ikat-fabric-5m": { stock: 9 },
  "masala-combo-4x100": { stock: 22, compareAtPaise: 59000 },
  "masala-combo-4x250": { stock: 12, compareAtPaise: 133500 },
  "pindi-box-125": { stock: 16, compareAtPaise: 109000 },
  "pindi-box-25": { stock: 7, compareAtPaise: 210000 },
  "utsav-hamper-std": { stock: 5, compareAtPaise: 325000 },
};

export const MOCK_PRODUCTS: AdminProduct[] = PRODUCTS.map((product) => {
  const firstMeta = findVariant(product.variants[0]?.id ?? "")?.meta;
  const gst = firstMeta?.gstRate ?? 5;
  const safeGst: 0 | 5 | 12 | 18 =
    gst === 0 || gst === 5 || gst === 12 || gst === 18 ? gst : 5;
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    te: product.te,
    vertical: verticalFor(product.category),
    category: product.category,
    productType: productTypeFor(product),
    description: product.shortDesc,
    images: [...new Set([product.image, ...(product.gallery ?? [])])],
    active: true,
    hsnCode: firstMeta?.hsn ?? "2106",
    gstRate: safeGst,
    shelfLifeNote: product.shelfLifeOrOrigin,
    variants: product.variants.map((v) => {
      const meta = findVariant(v.id)?.meta;
      const preset = MOCK_STOCK_BY_VARIANT[v.id] ?? { stock: 10 };
      return {
        id: v.id,
        sku: meta?.sku ?? `TLG-${v.id.toUpperCase()}`,
        label: v.label,
        pricePaise: (v.price ?? 0) * 100,
        compareAtPaise: preset.compareAtPaise,
        stock: preset.stock,
        isOneOfOne: Boolean(preset.isOneOfOne),
      };
    }),
  };
});

export function getStockStatus(product: AdminProduct): StockStatus {
  const hasOneOfOne = product.variants.some((v) => v.isOneOfOne && v.stock === 1);
  if (hasOneOfOne) return "1-of-1";
  const total = product.variants.reduce((sum, v) => sum + v.stock, 0);
  if (total === 0) return "Out of Stock";
  if (product.variants.some((v) => v.stock === 0 || v.stock <= 7)) return "Low Stock";
  return "In Stock";
}

export function getVariantStockStatus(v: AdminVariant): StockStatus {
  if (v.isOneOfOne && v.stock > 0) return "1-of-1";
  if (v.stock === 0) return "Out of Stock";
  if (v.stock <= 7) return "Low Stock";
  return "In Stock";
}

/* -------------------------------------------------------------------------- */
/* 6 Catering / Bonalu / Wedding Event Bookings                               */
/* -------------------------------------------------------------------------- */

export const MOCK_BOOKINGS: EventBooking[] = [
  {
    id: "bk-206",
    inquiryCode: "EVT-206",
    clientName: "Ananya Reddy",
    clientPhone: "+91 98480 41234",
    clientEmail: "ananya.reddy@example.com",
    eventType: "Wedding Reception & Pindi Boxes",
    serviceOption: CATERING_TIERS[1].serviceOption,
    eventDate: "2027-02-14",
    location: "Jubilee Hills, Hyderabad",
    guestCount: 450,
    estimatedQuotePaise: 38500000,
    status: "New",
    internalNotes: "Wants istharaku seating for lunch + 300 Sakinalu/Ariselu return gift boxes.",
    createdAt: "2026-12-21T07:45:00+05:30",
  },
  {
    id: "bk-205",
    inquiryCode: "EVT-205",
    clientName: "Harish Yadav",
    clientPhone: "+91 98492 31098",
    clientEmail: "harish.yadav@example.com",
    eventType: "Bonalu Colony Celebration",
    serviceOption: EVENT_PACKAGES[3].serviceOption,
    eventDate: "2027-07-18",
    location: "Malkajgiri, Secunderabad",
    guestCount: 250,
    estimatedQuotePaise: 14500000,
    status: "New",
    internalNotes: "Needs dappu troupe, folk singers, and hot Bagara-Mutton curry counters.",
    createdAt: "2026-12-20T16:15:00+05:30",
  },
  {
    id: "bk-204",
    inquiryCode: "EVT-204",
    clientName: "Kavitha Rao",
    clientPhone: "+91 98661 23901",
    clientEmail: "kavitha.rao@example.com",
    eventType: "Dawath at Home",
    serviceOption: CATERING_TIERS[0].serviceOption,
    eventDate: "2027-01-14",
    location: "Nallagandla, Hyderabad",
    guestCount: 55,
    estimatedQuotePaise: 4800000,
    status: "Quoted",
    internalNotes: "Sankranti family dawath; sent handi delivery + Natukodi pulusu quote.",
    createdAt: "2026-12-18T11:20:00+05:30",
  },
  {
    id: "bk-203",
    inquiryCode: "EVT-203",
    clientName: "TechVerve India Pvt Ltd",
    clientPhone: "+91 91770 88211",
    clientEmail: "events@techverve.example.com",
    eventType: "Corporate Sankranti Thali Lunch",
    serviceOption: BOOKING_SERVICES[2],
    eventDate: "2027-01-13",
    location: "HITEC City, Hyderabad",
    guestCount: 280,
    estimatedQuotePaise: 12600000,
    status: "Confirmed",
    internalNotes: "50% advance received. Mix of 160 Non-Veg and 120 Veg Telangana thalis.",
    createdAt: "2026-12-14T14:00:00+05:30",
  },
  {
    id: "bk-202",
    inquiryCode: "EVT-202",
    clientName: "Venkat Narsimha",
    clientPhone: "+91 99890 55412",
    clientEmail: "venkat.n@example.com",
    eventType: "Maisamma Panduga",
    serviceOption: EVENT_PACKAGES[0].serviceOption,
    eventDate: "2027-01-25",
    location: "Kompally, Hyderabad",
    guestCount: 160,
    estimatedQuotePaise: 11200000,
    status: "Quoted",
    internalNotes: "Requested kitchen crew + Neera station add-on for morning ritual.",
    createdAt: "2026-12-12T09:30:00+05:30",
  },
  {
    id: "bk-201",
    inquiryCode: "EVT-201",
    clientName: "Divya Sree",
    clientPhone: "+91 95501 77420",
    clientEmail: "divya.sree@example.com",
    eventType: "Sangeet Folk Night",
    serviceOption: EVENT_PACKAGES[2].serviceOption,
    eventDate: "2027-01-05",
    location: "Shamshabad Farmhouse",
    guestCount: 180,
    estimatedQuotePaise: 6800000,
    status: "Cancelled",
    internalNotes: "Client rescheduled destination venue outside Hyderabad.",
    createdAt: "2026-12-06T18:10:00+05:30",
  },
];

/* -------------------------------------------------------------------------- */
/* 4 Coupons                                                                  */
/* -------------------------------------------------------------------------- */

export const MOCK_COUPONS: AdminCoupon[] = [
  {
    id: "cpn-1",
    code: "WELCOME10",
    discountType: "percent",
    discountValue: 10,
    minOrderPaise: 49900,
    usedCount: 42,
    maxUses: 200,
    expiresAt: "2027-03-31",
    active: true,
    note: "First-time customer discount",
  },
  {
    id: "cpn-2",
    code: "SANKRANTI15",
    discountType: "percent",
    discountValue: 15,
    minOrderPaise: 149900,
    usedCount: 14,
    maxUses: 100,
    expiresAt: "2027-01-20",
    active: true,
    note: "Festival pindi vantalu & gift boxes",
  },
  {
    id: "cpn-3",
    code: "IKAT500",
    discountType: "flat",
    discountValue: 500,
    minOrderPaise: 600000,
    usedCount: 9,
    maxUses: 50,
    expiresAt: "2027-02-28",
    active: true,
    note: "Handloom sarees above ₹6,000",
  },
  {
    id: "cpn-4",
    code: "BATHUKAMMA",
    discountType: "flat",
    discountValue: 250,
    minOrderPaise: 199900,
    usedCount: 60,
    maxUses: 60,
    expiresAt: "2026-10-31",
    active: false,
    note: "Seasonal campaign completed",
  },
];

/* -------------------------------------------------------------------------- */
/* CMS Content                                                                */
/* -------------------------------------------------------------------------- */

export const MOCK_CMS: CmsContent = {
  announcement: {
    text: "Sankranti pre-orders are open · Free Hyderabad delivery above ₹799 · Use code SANKRANTI15",
    linkUrl: "/shop?category=combos",
    startDate: "2026-12-15",
    endDate: "2027-01-16",
    active: true,
  },
  banners: [
    {
      id: "bn-1",
      headline: "Everything Telangana, in one place",
      subline: "Stone-ground masalas, small-batch pindi vantalu, and Pochampally ikat handlooms.",
      image: "/images/hero-telanganam.jpg",
      ctaLabel: "Shop the collection",
      ctaUrl: "/shop",
      sortOrder: 1,
      active: true,
    },
    {
      id: "bn-2",
      headline: "Sankranti & Wedding Pindi Boxes",
      subline: "Sakinalu, chekkalu, jaggery ariselu, and ghee sunnundalu packed fresh in Hyderabad.",
      image: "/images/sakinalu.jpg",
      ctaLabel: "Browse gift boxes",
      ctaUrl: "/shop?category=combos",
      sortOrder: 2,
      active: true,
    },
    {
      id: "bn-3",
      headline: "Bhoodan Pochampally double-ikat silk",
      subline: "Single-piece heirloom sarees woven directly with artisan households.",
      image: "/images/ikat-silk-saree.jpg",
      ctaLabel: "Explore handlooms",
      ctaUrl: "/shop?category=handlooms",
      sortOrder: 3,
      active: true,
    },
  ],
  faqs: [
    {
      id: "faq-1",
      group: "Kitchen",
      question: "Are your meat masalas vegetarian spice blends?",
      answer: "Yes. Mutton, Chicken, Boti, and Talakaya masalas are 100% plant-based roasted whole-spice blends.",
    },
    {
      id: "faq-2",
      group: "Kitchen",
      question: "How long do fresh pindi vantalu stay crisp?",
      answer: "Sakinalu and chekkalu keep for 25–30 days airtight; jaggery ariselu are best within 18 days.",
    },
    {
      id: "faq-3",
      group: "Handlooms",
      question: "Are Pochampally silk sarees single-piece weaves?",
      answer: "Yes, most double-ikat silk sarees are woven as 1-of-1 pieces with subtle handloom variations.",
    },
    {
      id: "faq-4",
      group: "Shipping",
      question: "When do orders ship from Hyderabad?",
      answer: "Orders placed before 2 PM dispatch the next morning from SR Nagar across India via Delhivery.",
    },
    {
      id: "faq-5",
      group: "Events",
      question: "How far ahead should we book catering or Bonalu crews?",
      answer: "Home dawaths need 7 days notice; weddings and festival setups are best booked 3–6 weeks ahead.",
    },
  ],
  settings: {
    whatsappNumber: "+91 90000 00000",
    freeShippingThresholdPaise: 79900,
    codEnabled: true,
    prepaidDiscountPaise: 5000,
    dispatchNotice: "Fresh batches fried Tue & Fri. Pan-India dispatch within 24–48 hrs.",
  },
};

/* -------------------------------------------------------------------------- */
/* Admin Team                                                                 */
/* -------------------------------------------------------------------------- */

export const MOCK_TEAM: AdminTeamMember[] = [
  {
    id: "tm-1",
    name: "Kiran Munigonda",
    email: "kiran@telangaanam.in",
    role: "OWNER",
    active: true,
    lastActiveAt: "2026-12-21T15:10:00+05:30",
  },
  {
    id: "tm-2",
    name: "Suresh Goud",
    email: "ops.srnagar@telangaanam.in",
    role: "OPS",
    active: true,
    lastActiveAt: "2026-12-21T13:42:00+05:30",
  },
  {
    id: "tm-3",
    name: "Priya Darshini",
    email: "support@telangaanam.in",
    role: "SUPPORT",
    active: true,
    lastActiveAt: "2026-12-21T11:05:00+05:30",
  },
  {
    id: "tm-4",
    name: "Maheshwar Rao",
    email: "kompally@telangaanam.in",
    role: "OPS",
    active: false,
    lastActiveAt: "2026-12-08T18:20:00+05:30",
  },
];

export const INVENTORY_ALERTS: InventoryAlert[] = MOCK_PRODUCTS.flatMap((product) =>
  product.variants
    .filter((v) => v.isOneOfOne || v.stock <= 5)
    .map((v) => ({
      id: v.id,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantLabel: v.label,
      sku: v.sku,
      image: product.images[0] ?? "/images/mutton-masala.jpg",
      stock: v.stock,
      status: getVariantStockStatus(v),
      vertical: product.vertical,
    })),
).slice(0, 7);
