// Shapes of everything the shop and the staff admin keep. These match the
// tables planned for the database, so moving to Supabase changes where the
// data lives, not what it looks like.

export type DeliveryZone = "hyderabad" | "india";

export type OrderStatus =
  | "placed" // waiting for the team to confirm and collect payment
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "refund-due" | "refunded";

export interface OrderItem {
  productId: string;
  slug: string;
  variantId: string;
  name: string;
  te: string;
  image: string;
  variantLabel: string;
  sku: string;
  hsn: string;
  gstRate: number;
  qty: number;
  unitPrice: number;
  // Food batches the items were picked from, oldest first
  batches: { code: string; qty: number; bestBefore: string }[];
}

export interface OrderEvent {
  at: string; // ISO time
  text: string;
  by: "customer" | "staff" | "system";
}

export interface Order {
  number: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    // Missing on orders placed before checkout asked for it
    state?: string;
    pincode: string;
    zone: DeliveryZone;
  };
  giftNote: string;
  items: OrderItem[];
  subtotal: number;
  couponCode: string | null;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  payment: PaymentStatus;
  courier: string;
  awb: string;
  returnRequest: { at: string; reason: string } | null;
  staffNotes: { at: string; text: string }[];
  history: OrderEvent[];
}

export interface Batch {
  id: string;
  variantId: string;
  code: string;
  madeOn: string; // YYYY-MM-DD
  bestBefore: string; // YYYY-MM-DD
  qty: number;
}

export type EnquiryStatus =
  | "new"
  | "called"
  | "quoted"
  | "confirmed"
  | "done"
  | "lost";

export interface Enquiry {
  ref: string;
  createdAt: string;
  service: string;
  date: string;
  guests: string;
  area: string;
  servingStyle: string;
  dishes: string[];
  name: string;
  phone: string;
  notes: string;
  status: EnquiryStatus;
  quote: number | null;
  staffNotes: { at: string; text: string }[];
}

export interface Coupon {
  code: string;
  kind: "percent" | "flat";
  value: number;
  minOrder: number;
  expiresOn: string | null; // YYYY-MM-DD, last valid day
  usageLimit: number | null;
  used: number;
  active: boolean;
}

export interface StoreState {
  version: 2;
  // false only in the placeholder used before the browser has loaded
  ready: boolean;
  seededAt: string;
  // Non-food stock per size (food stock is the sum of its batches)
  stock: Record<string, number>;
  batches: Batch[];
  // Below this many, the size counts as low stock
  lowStockLimit: Record<string, number>;
  priceOverrides: Record<string, number>;
  hiddenProducts: string[];
  orders: Order[];
  enquiries: Enquiry[];
  coupons: Coupon[];
  counters: { order: number; enquiry: number; batch: number };
}
