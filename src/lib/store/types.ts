// Shapes of everything the shop and the staff admin keep. These match the
// tables planned for the database, so moving to Supabase changes where the
// data lives, not what it looks like.

// "international": outside India; the delivery charge is confirmed on
// WhatsApp unless a rate is set in config, and GST is zero-rated (export)
export type DeliveryZone = "hyderabad" | "india" | "international";

export type OrderStatus =
  | "placed" // waiting for the team to confirm and collect payment
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "refund-due" | "refunded";

// How the customer chose to pay at checkout. Missing on orders placed before
// checkout asked: the team sent those a payment link.
export type PayBy = "online" | "cod";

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
  // Only on orders placed before stock was kept on the server
  batches: { code: string; qty: number; bestBefore: string }[];
  // GST inside this line, after its share of the coupon (in rupees, to the
  // paisa). Missing on orders placed before GST was recorded.
  tax?: LineTax;
}

export interface LineTax {
  amount: number; // what the customer paid for this line, after the coupon
  discountShare: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
}

export interface OrderTax {
  // CGST + SGST when delivered in the seller's state, IGST elsewhere in
  // India, nothing on an export (zero-rated supply)
  kind: "intra" | "inter" | "export";
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  // Delivery charge, taxed at the highest rate of the goods it carries
  shipping: LineTax & { rate: number };
}

export type ReturnStatus = "requested" | "approved" | "rejected" | "received";

export interface ReturnRequest {
  at: string;
  reason: string;
  // Missing on requests made before staff could act on them = "requested"
  status?: ReturnStatus;
  note?: string; // staff's reason when rejecting, shown to the customer
  restocked?: boolean;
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
    // PIN code in India; postcode or ZIP elsewhere
    pincode: string;
    zone: DeliveryZone;
    // ISO country code for orders outside India; missing = India
    country?: string;
    // Ticked "send me offers" at checkout; order updates are sent either way
    marketingOptIn?: boolean;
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
  payBy?: PayBy;
  courier: string;
  awb: string;
  tax?: OrderTax;
  // One-time key from the checkout page: the same key never makes a second
  // order (double tap, refresh, back button)
  checkoutKey?: string;
  priceCheck?: PriceCheck;
  // Sealed tracking link from the server (lib/receipt.ts), when it answered
  receipt?: string;
  returnRequest: ReturnRequest | null;
  staffNotes: { at: string; text: string }[];
  history: OrderEvent[];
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
  // Left out of enquiries sent before these questions were added
  time?: string;
  vegGuests?: string;
  nonVegGuests?: string;
  foodService?: string;
  area: string;
  servingStyle: string;
  dishes: string[];
  name: string;
  phone: string;
  notes: string;
  // Ticked "send me offers" on the booking form
  marketingOptIn?: boolean;
  // true: the server checked it and gave the reference (POST /api/enquiry);
  // false: the server could not be reached, so it is on this device only
  recordedOnServer?: boolean;
  status: EnquiryStatus;
  quote: number | null;
  staffNotes: { at: string; text: string }[];
}

// Result of the server price check made when the order was placed
export interface PriceCheck {
  // verified: server total matched; staff-prices: the bag used a staff price
  // or coupon the server cannot see yet; offline: the server was unreachable
  status: "verified" | "staff-prices" | "offline";
  serverTotal?: number;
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
  // First-order codes: once per mobile number
  oncePerCustomer?: boolean;
}

export interface StoreState {
  version: 3;
  // false only in the placeholder used before the browser has loaded
  ready: boolean;
  seededAt: string;
  // The shop's counts as last read from its server (lib/store/stock.ts), up to
  // the most one order can hold. A size that is missing has no count and
  // sells without a limit.
  stock: Record<string, number>;
  // false until the server has been asked once
  stockKnown: boolean;
  // The shop is not taking orders yet ("Opening soon"), as its server last said
  closed?: boolean;
  // Below this many, the size counts as low stock
  lowStockLimit: Record<string, number>;
  priceOverrides: Record<string, number>;
  hiddenProducts: string[];
  orders: Order[];
  enquiries: Enquiry[];
  coupons: Coupon[];
  counters: { order: number; enquiry: number };
}
