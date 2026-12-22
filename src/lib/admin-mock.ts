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

export interface OrderLineItem {
  variantId: string;
  productSlug: string;
  name: string;
  variantLabel: string;
  image: string;
  qty: number;
  unitPricePaise: number;
}

export interface OrderTimelineEvent {
  id: string;
  label: string;
  detail: string;
  at: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  vertical: AdminVertical;
  items: OrderLineItem[];
  subtotalPaise: number;
  discountPaise: number;
  gstPaise: number;
  shippingPaise: number;
  totalPaise: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: OrderStatus;
  trackingAwb: string;
  timeline: OrderTimelineEvent[];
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

export interface AdminCustomer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  ordersCount: number;
  lifetimeSpendPaise: number;
  linkedBookingsCount: number;
  lastOrderAt: string;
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

export interface RevenuePoint {
  label: string;
  kitchen: number; // rupees for chart readability
  handlooms: number;
  giftBoxes: number;
}

export interface PeriodMetrics {
  grossRevenuePaise: number;
  revenueDeltaPct: number;
  ordersCount: number;
  ordersDeltaPct: number;
  prepaidCount: number;
  codCount: number;
  aovPaise: number;
  aovDeltaPct: number;
  pendingBookingsCount: number;
  pipelineValuePaise: number;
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

function lineFrom(slug: string, variantId: string, qty: number): OrderLineItem {
  const p = PRODUCTS.find((item) => item.slug === slug) ?? PRODUCTS[0];
  const v = p.variants.find((item) => item.id === variantId) ?? p.variants[0];
  return {
    variantId: v.id,
    productSlug: p.slug,
    name: p.name,
    variantLabel: v.label,
    image: p.image,
    qty,
    unitPricePaise: (v.price ?? 0) * 100,
  };
}

function buildOrder(input: {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  vertical: AdminVertical;
  items: OrderLineItem[];
  discountPaise?: number;
  shippingPaise?: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: OrderStatus;
  trackingAwb?: string;
}): AdminOrder {
  const subtotalPaise = input.items.reduce((sum, i) => sum + i.unitPricePaise * i.qty, 0);
  const discountPaise = input.discountPaise ?? 0;
  const shippingPaise = input.shippingPaise ?? 0;
  const totalPaise = subtotalPaise - discountPaise + shippingPaise;
  // GST is already inclusive at 5% across current catalog working rates
  const gstPaise = Math.round(totalPaise - totalPaise / 1.05);

  const timeline: OrderTimelineEvent[] = [
    {
      id: `${input.id}-t1`,
      label: "Order placed",
      detail: `${input.paymentMethod === "PREPAID" ? "Razorpay prepaid" : "Cash on delivery"} · ${formatINR(totalPaise)}`,
      at: input.createdAt,
    },
  ];
  const baseMs = new Date(input.createdAt).getTime();
  if (["Packed", "Shipped", "Delivered"].includes(input.fulfillmentStatus)) {
    timeline.push({
      id: `${input.id}-t2`,
      label: "Packed at SR Nagar kitchen",
      detail: "Quality checked and sealed for dispatch",
      at: new Date(baseMs + 4 * 3600_000).toISOString(),
    });
  }
  if (["Shipped", "Delivered"].includes(input.fulfillmentStatus)) {
    timeline.push({
      id: `${input.id}-t3`,
      label: "Handed to courier",
      detail: input.trackingAwb ? `AWB ${input.trackingAwb}` : "Delhivery Surface",
      at: new Date(baseMs + 22 * 3600_000).toISOString(),
    });
  }
  if (input.fulfillmentStatus === "Delivered") {
    timeline.push({
      id: `${input.id}-t4`,
      label: "Delivered",
      detail: `Received in ${input.city}`,
      at: new Date(baseMs + 58 * 3600_000).toISOString(),
    });
  }
  if (input.fulfillmentStatus === "Cancelled") {
    timeline.push({
      id: `${input.id}-t5`,
      label: "Order cancelled",
      detail: input.paymentStatus === "Refunded" ? "Refund initiated to original source" : "Cancelled before packing",
      at: new Date(baseMs + 3 * 3600_000).toISOString(),
    });
  }

  return {
    id: input.id,
    orderNumber: input.orderNumber,
    createdAt: input.createdAt,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    customerEmail: input.customerEmail,
    shippingAddress: input.shippingAddress,
    city: input.city,
    state: input.state,
    pincode: input.pincode,
    vertical: input.vertical,
    items: input.items,
    subtotalPaise,
    discountPaise,
    gstPaise,
    shippingPaise,
    totalPaise,
    couponCode: input.couponCode,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentStatus,
    fulfillmentStatus: input.fulfillmentStatus,
    trackingAwb: input.trackingAwb ?? "",
    timeline,
  };
}

/* -------------------------------------------------------------------------- */
/* 12 Realistic Hyderabad / India Orders                                      */
/* -------------------------------------------------------------------------- */

export const MOCK_ORDERS: AdminOrder[] = [
  buildOrder({
    id: "ord-1042",
    orderNumber: "TLG-1042",
    createdAt: "2026-12-21T09:15:00+05:30",
    customerName: "Ananya Reddy",
    customerPhone: "+91 98480 41234",
    customerEmail: "ananya.reddy@example.com",
    shippingAddress: "Plot 42, Road No. 12, Banjara Hills",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500034",
    vertical: "Handlooms",
    items: [lineFrom("ikat-silk-saree", "ikat-silk-saree-gift", 1)],
    discountPaise: 50000,
    couponCode: "IKAT500",
    paymentMethod: "PREPAID",
    paymentStatus: "Paid",
    fulfillmentStatus: "Pending",
  }),
  buildOrder({
    id: "ord-1041",
    orderNumber: "TLG-1041",
    createdAt: "2026-12-21T08:02:00+05:30",
    customerName: "Ramesh Goud",
    customerPhone: "+91 97012 88451",
    customerEmail: "ramesh.goud@example.com",
    shippingAddress: "H.No. 7-1-395, Near Umesh Chandra Statue, SR Nagar",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500038",
    vertical: "Kitchen",
    items: [
      lineFrom("mutton-masala", "mutton-masala-250g", 2),
      lineFrom("sakinalu", "sakinalu-500g", 1),
    ],
    paymentMethod: "COD",
    paymentStatus: "Pending",
    fulfillmentStatus: "Pending",
  }),
  buildOrder({
    id: "ord-1040",
    orderNumber: "TLG-1040",
    createdAt: "2026-12-20T18:40:00+05:30",
    customerName: "Kavitha Rao",
    customerPhone: "+91 98661 23901",
    customerEmail: "kavitha.rao@example.com",
    shippingAddress: "Flat 304, Aparna Sarovar, Nallagandla",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500019",
    vertical: "Gift Boxes",
    items: [lineFrom("telanganam-utsav-hamper", "utsav-hamper-std", 1)],
    discountPaise: 29500,
    couponCode: "WELCOME10",
    paymentMethod: "PREPAID",
    paymentStatus: "Paid",
    fulfillmentStatus: "Packed",
  }),
  buildOrder({
    id: "ord-1039",
    orderNumber: "TLG-1039",
    createdAt: "2026-12-20T14:22:00+05:30",
    customerName: "Srinivas Chary",
    customerPhone: "+91 94401 77623",
    customerEmail: "srinivas.chary@example.com",
    shippingAddress: "14-2-118, Nakkalagutta, Hanamkonda",
    city: "Warangal",
    state: "Telangana",
    pincode: "506001",
    vertical: "Kitchen",
    items: [
      lineFrom("boti-masala", "boti-masala-250g", 1),
      lineFrom("chicken-masala", "chicken-masala-500g", 1),
      lineFrom("chekkalu", "chekkalu-500g", 1),
    ],
    paymentMethod: "PREPAID",
    paymentStatus: "Paid",
    fulfillmentStatus: "Packed",
  }),
  buildOrder({
    id: "ord-1038",
    orderNumber: "TLG-1038",
    createdAt: "2026-12-19T19:10:00+05:30",
    customerName: "Meenakshi Iyer",
    customerPhone: "+91 98450 90123",
    customerEmail: "meenakshi.iyer@example.com",
    shippingAddress: "28, 4th Cross, Indiranagar Stage 2",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    vertical: "Handlooms",
    items: [
      lineFrom("gadwal-saree", "gadwal-saree-sico", 1),
      lineFrom("ikat-dupatta", "ikat-dupatta-cotton", 1),
    ],
    discountPaise: 50000,
    couponCode: "IKAT500",
    paymentMethod: "PREPAID",
    paymentStatus: "Paid",
    fulfillmentStatus: "Shipped",
    trackingAwb: "DLV489201945IN",
  }),
  buildOrder({
    id: "ord-1037",
    orderNumber: "TLG-1037",
    createdAt: "2026-12-19T11:30:00+05:30",
    customerName: "Venkat Narsimha",
    customerPhone: "+91 99890 55412",
    customerEmail: "venkat.n@example.com",
    shippingAddress: "Villa 9, Kompally Greens, Suchitra",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500067",
    vertical: "Gift Boxes",
    items: [lineFrom("panduga-pindi-box", "pindi-box-25", 2)],
    paymentMethod: "COD",
    paymentStatus: "Pending",
    fulfillmentStatus: "Shipped",
    trackingAwb: "HYD-LOCAL-2218",
  }),
  buildOrder({
    id: "ord-1036",
    orderNumber: "TLG-1036",
    createdAt: "2026-12-18T16:48:00+05:30",
    customerName: "Lakshmi Prasanna",
    customerPhone: "+91 90004 33890",
    customerEmail: "lakshmi.p@example.com",
    shippingAddress: "B-12, Journalists Colony, Jubilee Hills",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500033",
    vertical: "Kitchen",
    items: [
      lineFrom("ariselu", "ariselu-500g", 2),
      lineFrom("sunnundalu", "sunnundalu-500g", 1),
    ],
    paymentMethod: "PREPAID",
    paymentStatus: "Paid",
    fulfillmentStatus: "Delivered",
    trackingAwb: "HYD-LOCAL-2194",
  }),
  buildOrder({
    id: "ord-1035",
    orderNumber: "TLG-1035",
    createdAt: "2026-12-17T10:15:00+05:30",
    customerName: "Praveen Kumar",
    customerPhone: "+91 98201 66789",
    customerEmail: "praveen.k@example.com",
    shippingAddress: "502, Sea Breeze Residency, Bandra West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    vertical: "Gift Boxes",
    items: [lineFrom("telangana-masala-combo", "masala-combo-4x250", 2)],
    paymentMethod: "PREPAID",
    paymentStatus: "Paid",
    fulfillmentStatus: "Delivered",
    trackingAwb: "DLV488712304IN",
  }),
  buildOrder({
    id: "ord-1034",
    orderNumber: "TLG-1034",
    createdAt: "2026-12-16T15:05:00+05:30",
    customerName: "Ananya Reddy",
    customerPhone: "+91 98480 41234",
    customerEmail: "ananya.reddy@example.com",
    shippingAddress: "Plot 42, Road No. 12, Banjara Hills",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500034",
    vertical: "Kitchen",
    items: [
      lineFrom("talakaya-masala", "talakaya-masala-500g", 1),
      lineFrom("murukulu", "murukulu-500g", 1),
    ],
    paymentMethod: "PREPAID",
    paymentStatus: "Paid",
    fulfillmentStatus: "Delivered",
    trackingAwb: "HYD-LOCAL-2160",
  }),
  buildOrder({
    id: "ord-1033",
    orderNumber: "TLG-1033",
    createdAt: "2026-12-15T20:20:00+05:30",
    customerName: "Swapna Devi",
    customerPhone: "+91 96182 44019",
    customerEmail: "swapna.devi@example.com",
    shippingAddress: "8-3-222, Madhura Nagar, Yusufguda",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500045",
    vertical: "Handlooms",
    items: [lineFrom("ikat-cotton-saree", "ikat-cotton-saree-62", 1)],
    paymentMethod: "COD",
    paymentStatus: "Pending",
    fulfillmentStatus: "Delivered",
    trackingAwb: "HYD-LOCAL-2141",
  }),
  buildOrder({
    id: "ord-1032",
    orderNumber: "TLG-1032",
    createdAt: "2026-12-14T13:12:00+05:30",
    customerName: "Meenakshi Iyer",
    customerPhone: "+91 98450 90123",
    customerEmail: "meenakshi.iyer@example.com",
    shippingAddress: "28, 4th Cross, Indiranagar Stage 2",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    vertical: "Handlooms",
    items: [lineFrom("ikat-fabric", "ikat-fabric-5m", 1)],
    shippingPaise: 9000,
    paymentMethod: "PREPAID",
    paymentStatus: "Refunded",
    fulfillmentStatus: "Cancelled",
  }),
  buildOrder({
    id: "ord-1031",
    orderNumber: "TLG-1031",
    createdAt: "2026-12-13T17:50:00+05:30",
    customerName: "Ramesh Goud",
    customerPhone: "+91 97012 88451",
    customerEmail: "ramesh.goud@example.com",
    shippingAddress: "H.No. 7-1-395, Near Umesh Chandra Statue, SR Nagar",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500038",
    vertical: "Kitchen",
    items: [
      lineFrom("bellam-gavvalu", "bellam-gavvalu-1kg", 1),
      lineFrom("nuvvula-undalu", "nuvvula-undalu-500g", 1),
    ],
    paymentMethod: "COD",
    paymentStatus: "Pending",
    fulfillmentStatus: "Delivered",
    trackingAwb: "HYD-LOCAL-2119",
  }),
];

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
/* 8 Customers (LTV + order count + linked bookings)                          */
/* -------------------------------------------------------------------------- */

export const MOCK_CUSTOMERS: AdminCustomer[] = [
  {
    id: "cus-1",
    name: "Ananya Reddy",
    phone: "+91 98480 41234",
    email: "ananya.reddy@example.com",
    city: "Hyderabad",
    ordersCount: 4,
    lifetimeSpendPaise: 1845000,
    linkedBookingsCount: MOCK_BOOKINGS.filter((b) => b.clientPhone === "+91 98480 41234").length,
    lastOrderAt: "2026-12-21T09:15:00+05:30",
  },
  {
    id: "cus-2",
    name: "Meenakshi Iyer",
    phone: "+91 98450 90123",
    email: "meenakshi.iyer@example.com",
    city: "Bengaluru",
    ordersCount: 3,
    lifetimeSpendPaise: 1465000,
    linkedBookingsCount: 0,
    lastOrderAt: "2026-12-19T19:10:00+05:30",
  },
  {
    id: "cus-3",
    name: "Venkat Narsimha",
    phone: "+91 99890 55412",
    email: "venkat.n@example.com",
    city: "Hyderabad",
    ordersCount: 3,
    lifetimeSpendPaise: 628000,
    linkedBookingsCount: MOCK_BOOKINGS.filter((b) => b.clientPhone === "+91 99890 55412").length,
    lastOrderAt: "2026-12-19T11:30:00+05:30",
  },
  {
    id: "cus-4",
    name: "Kavitha Rao",
    phone: "+91 98661 23901",
    email: "kavitha.rao@example.com",
    city: "Hyderabad",
    ordersCount: 2,
    lifetimeSpendPaise: 512000,
    linkedBookingsCount: MOCK_BOOKINGS.filter((b) => b.clientPhone === "+91 98661 23901").length,
    lastOrderAt: "2026-12-20T18:40:00+05:30",
  },
  {
    id: "cus-5",
    name: "Praveen Kumar",
    phone: "+91 98201 66789",
    email: "praveen.k@example.com",
    city: "Mumbai",
    ordersCount: 2,
    lifetimeSpendPaise: 388000,
    linkedBookingsCount: 0,
    lastOrderAt: "2026-12-17T10:15:00+05:30",
  },
  {
    id: "cus-6",
    name: "Ramesh Goud",
    phone: "+91 97012 88451",
    email: "ramesh.goud@example.com",
    city: "Hyderabad",
    ordersCount: 3,
    lifetimeSpendPaise: 341000,
    linkedBookingsCount: 0,
    lastOrderAt: "2026-12-21T08:02:00+05:30",
  },
  {
    id: "cus-7",
    name: "Srinivas Chary",
    phone: "+91 94401 77623",
    email: "srinivas.chary@example.com",
    city: "Warangal",
    ordersCount: 2,
    lifetimeSpendPaise: 248000,
    linkedBookingsCount: 0,
    lastOrderAt: "2026-12-20T14:22:00+05:30",
  },
  {
    id: "cus-8",
    name: "Lakshmi Prasanna",
    phone: "+91 90004 33890",
    email: "lakshmi.p@example.com",
    city: "Hyderabad",
    ordersCount: 1,
    lifetimeSpendPaise: 137000,
    linkedBookingsCount: 0,
    lastOrderAt: "2026-12-18T16:48:00+05:30",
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

/* -------------------------------------------------------------------------- */
/* Overview Analytics (7D / 30D / 90D)                                        */
/* -------------------------------------------------------------------------- */

export const PERIOD_METRICS: Record<DateRangeKey, PeriodMetrics> = {
  "7D": {
    grossRevenuePaise: 4685000,
    revenueDeltaPct: 12.4,
    ordersCount: 28,
    ordersDeltaPct: 7.7,
    prepaidCount: 19,
    codCount: 9,
    aovPaise: 167321,
    aovDeltaPct: 4.3,
    pendingBookingsCount: 4,
    pipelineValuePaise: 69000000,
  },
  "30D": {
    grossRevenuePaise: 19420000,
    revenueDeltaPct: 18.2,
    ordersCount: 118,
    ordersDeltaPct: 14.6,
    prepaidCount: 82,
    codCount: 36,
    aovPaise: 164576,
    aovDeltaPct: 3.1,
    pendingBookingsCount: 4,
    pipelineValuePaise: 69000000,
  },
  "90D": {
    grossRevenuePaise: 54890000,
    revenueDeltaPct: 26.8,
    ordersCount: 342,
    ordersDeltaPct: 21.4,
    prepaidCount: 244,
    codCount: 98,
    aovPaise: 160497,
    aovDeltaPct: 4.5,
    pendingBookingsCount: 4,
    pipelineValuePaise: 69000000,
  },
};

export const REVENUE_SERIES: Record<DateRangeKey, RevenuePoint[]> = {
  "7D": [
    { label: "Mon", kitchen: 2450, handlooms: 0, giftBoxes: 1890 },
    { label: "Tue", kitchen: 3180, handlooms: 3550, giftBoxes: 1180 },
    { label: "Wed", kitchen: 2890, handlooms: 0, giftBoxes: 2950 },
    { label: "Thu", kitchen: 4120, handlooms: 7900, giftBoxes: 990 },
    { label: "Fri", kitchen: 3760, handlooms: 1350, giftBoxes: 2360 },
    { label: "Sat", kitchen: 4840, handlooms: 12950, giftBoxes: 3780 },
    { label: "Sun", kitchen: 3610, handlooms: 3200, giftBoxes: 1890 },
  ],
  "30D": [
    { label: "Wk 1", kitchen: 14200, handlooms: 18400, giftBoxes: 9600 },
    { label: "Wk 2", kitchen: 16800, handlooms: 24600, giftBoxes: 12400 },
    { label: "Wk 3", kitchen: 15900, handlooms: 21200, giftBoxes: 11800 },
    { label: "Wk 4", kitchen: 19400, handlooms: 28900, giftBoxes: 15200 },
  ],
  "90D": [
    { label: "Oct", kitchen: 48500, handlooms: 72400, giftBoxes: 31200 },
    { label: "Nov", kitchen: 56200, handlooms: 88900, giftBoxes: 44800 },
    { label: "Dec", kitchen: 66300, handlooms: 93100, giftBoxes: 49000 },
  ],
};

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
