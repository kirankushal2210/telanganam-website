/* What a customer sends from the tracking page after ordering: "cancel this
   order" or "I want to return a handloom" (POST /api/order-request). The
   server records it beside the order (the server log and the shop's inbox,
   lib/inbox.ts), so the shop hears about it and not just the customer's own
   browser. */

export type OrderRequestType = "cancel" | "return";

// One request as the server keeps it
export interface OrderRequestRecord {
  type: OrderRequestType;
  number: string;
  receivedAt: string;
  // Why, in the customer's words: needed for a return, empty for a cancel
  reason: string;
  // true: sent with the order's sealed tracking link, which only someone
  // holding the order has. false: an older order with no link, sent with its
  // number and mobile, so staff check the mobile against the order first.
  verified: boolean;
  customer: { name: string; phone: string };
  // From the sealed order; unknown when not verified
  total: number | null;
  items: { variantId: string; qty: number }[];
}

// The inbox keeps one of each kind per order, so a second tap adds nothing.
// Only a request sent with the sealed link gets this reference: it is the one
// that shows an order as cancelled.
export const orderRequestRef = (number: string, type: OrderRequestType) => `${number}:${type}`;

// Where a request is kept. One that is not verified has its own reference, so
// somebody guessing order numbers can neither make a customer's order look
// cancelled nor block the customer's own request.
export const orderRequestKey = (r: Pick<OrderRequestRecord, "number" | "type" | "verified" | "customer">) =>
  r.verified ? orderRequestRef(r.number, r.type) : `${orderRequestRef(r.number, r.type)}:unverified:${r.customer.phone}`;
