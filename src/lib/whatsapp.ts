import { SITE_CONFIG } from "@/data/config";
import { formatClock } from "@/lib/store/dates";

export interface CartMessageItem {
  name: string;
  variantLabel: string;
  qty: number;
  unitPrice: number | null;
}

export interface CheckoutCustomerDetails {
  name: string;
  phone: string;
  address: string;
  city: string;
  state?: string;
  pincode: string;
  zone: "hyderabad" | "india";
  giftNote?: string;
}

export interface BookingMessagePayload {
  service: string;
  date?: string;
  time?: string;
  guests?: string;
  vegGuests?: string;
  nonVegGuests?: string;
  foodService?: string;
  area?: string;
  servingStyle?: string;
  selectedDishes?: string[];
  name: string;
  phone: string;
  notes?: string;
}

export function buildCartWhatsAppMessage(
  items: CartMessageItem[],
  customer?: CheckoutCustomerDetails,
): string {
  const lines = items.map((item) => {
    const linePrice =
      typeof item.unitPrice === "number" && SITE_CONFIG.showStarterPrices
        ? ` — ₹${(item.unitPrice * item.qty).toLocaleString("en-IN")}`
        : "";
    return `• ${item.name} (${item.variantLabel}) × ${item.qty}${linePrice}`;
  });

  const sections = ["Namaste Telangaanam. I would like to order:", ...lines];

  if (customer) {
    sections.push(
      "",
      `Name: ${customer.name}`,
      `Phone: ${customer.phone}`,
      `Delivery Zone: ${customer.zone === "hyderabad" ? "Hyderabad Local" : "Rest of India"}`,
      `Address: ${customer.address}, ${customer.city}${customer.state ? `, ${customer.state}` : ""} - ${customer.pincode}`,
    );
    if (customer.giftNote?.trim()) {
      sections.push(`Gift / Packing Note: ${customer.giftNote.trim()}`);
    }
  } else {
    sections.push("", "Please share the total, delivery timeline, and payment link.");
  }

  return sections.join("\n");
}

export function buildBookingWhatsAppMessage(payload: BookingMessagePayload): string {
  const formattedDate = payload.date
    ? new Date(`${payload.date}T00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not decided";

  const lines = [
    "Namaste Telangaanam. I would like to enquire / book:",
    `Service: ${payload.service}`,
    `Date: ${formattedDate}`,
    payload.time ? `Time: ${formatClock(payload.time)}` : "",
    `Guests: ${payload.guests?.trim() || "Not sure yet"}`,
    payload.vegGuests ? `Veg: ${payload.vegGuests}` : "",
    payload.nonVegGuests ? `Non-veg: ${payload.nonVegGuests}` : "",
    payload.foodService ? `Food: ${payload.foodService}` : "",
    `Area / Venue: ${payload.area?.trim() || "-"}`,
    payload.servingStyle ? `Serving style: ${payload.servingStyle}` : "",
    payload.selectedDishes && payload.selectedDishes.length > 0
      ? `Dishes of interest: ${payload.selectedDishes.join(", ")}`
      : "",
    `Name: ${payload.name}`,
    `Phone: ${payload.phone}`,
    payload.notes?.trim() ? `Notes: ${payload.notes.trim()}` : "",
  ];

  return lines.filter(Boolean).join("\n");
}

export function getWhatsAppUrl(message: string): string | null {
  if (!SITE_CONFIG.whatsapp) return null;
  return `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
}
