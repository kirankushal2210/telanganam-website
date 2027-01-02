import { BOOKING_SERVICES, CATERING_DISHES, FOOD_SERVICES, FOOD_SERVICE_CHOICES } from "@/data/services";
import { addDays, istDate } from "@/lib/store/dates";
import { normalisePhone } from "@/lib/validate";

/* Booking-form rules that both the browser and the server run. The server
   version (POST /api/enquiry) is the one that counts: the browser checks
   only so the visitor sees mistakes straight away. */

export type EnquiryField =
  | "service"
  | "date"
  | "time"
  | "guests"
  | "vegGuests"
  | "nonVegGuests"
  | "foodService"
  | "area"
  | "servingStyle"
  | "dishes"
  | "name"
  | "phone"
  | "notes";

export interface EnquiryDraft {
  service: string;
  date: string;
  // "19:30", or "" when not given
  time: string;
  guests: string;
  // Food enquiries only (FOOD_SERVICES); "" otherwise
  vegGuests: string;
  nonVegGuests: string;
  foodService: string;
  area: string;
  servingStyle: string;
  dishes: string[];
  name: string;
  phone: string;
  notes: string;
  marketingOptIn: boolean;
}

export type EnquiryCheck =
  | { ok: true; value: EnquiryDraft }
  | { ok: false; errors: Partial<Record<EnquiryField, string>> };

export const MAX_GUESTS = 5000;
// Furthest ahead an event date can be booked
export const MAX_DAYS_AHEAD = 730;

const LIMITS = { name: 80, area: 120, servingStyle: 120, notes: 1000, dishes: 40 };
const DISH_NAMES = new Set(CATERING_DISHES.map((d) => d.name));
const SERVICES = new Set<string>(BOOKING_SERVICES);

const FOOD_CHOICES = new Set<string>(FOOD_SERVICE_CHOICES);

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// How many eat veg or non-veg: a whole number, 0 allowed, or nothing
function eaters(v: unknown): { value: string; error?: string } {
  const raw = str(v);
  if (!raw) return { value: "" };
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0) return { value: "", error: "Enter a whole number." };
  if (n > MAX_GUESTS) return { value: "", error: `Enter ${MAX_GUESTS.toLocaleString("en-IN")} or fewer.` };
  return { value: String(n) };
}

// Checks and tidies a booking enquiry; `today` is YYYY-MM-DD in India time
export function checkEnquiry(raw: unknown, today: string = istDate()): EnquiryCheck {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: Partial<Record<EnquiryField, string>> = {};

  const service = str(b.service);
  if (!service) errors.service = "Choose what you need from the list.";
  else if (!SERVICES.has(service)) errors.service = "Please choose a service from the list.";

  const name = str(b.name).replace(/\s+/g, " ");
  if (!name) errors.name = "Enter your name.";
  else if (name.length < 2) errors.name = "Enter your full name.";
  else if (name.length > LIMITS.name) errors.name = `Keep the name under ${LIMITS.name} characters.`;

  const phone = normalisePhone(str(b.phone));
  if (!str(b.phone)) errors.phone = "Enter your mobile number.";
  else if (!phone) errors.phone = "Enter a 10-digit Indian mobile number.";

  const date = str(b.date);
  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
      errors.date = "Choose a valid date.";
    } else if (date < today) {
      errors.date = "Choose today or a later date.";
    } else if (date > addDays(today, MAX_DAYS_AHEAD)) {
      errors.date = "Choose a date within the next two years.";
    }
  }

  const guestsRaw = str(b.guests);
  let guests = "";
  if (guestsRaw) {
    const n = Number(guestsRaw);
    if (!Number.isInteger(n) || n < 1) errors.guests = "Enter the number of guests as a whole number.";
    else if (n > MAX_GUESTS) errors.guests = `For more than ${MAX_GUESTS.toLocaleString("en-IN")} guests, tell us in the notes.`;
    else guests = String(n);
  }

  const time = str(b.time);
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.time = "Choose a valid time.";

  const isFood = FOOD_SERVICES.includes(service);
  const veg = eaters(isFood ? b.vegGuests : "");
  const nonVeg = eaters(isFood ? b.nonVegGuests : "");
  if (veg.error) errors.vegGuests = veg.error;
  if (nonVeg.error) errors.nonVegGuests = nonVeg.error;
  const eating = Number(veg.value) + Number(nonVeg.value);
  if (guests && eating > Number(guests)) {
    errors.nonVegGuests = `Veg and non-veg add up to ${eating}, more than your ${guests} guests.`;
  } else if (!guestsRaw && veg.value && nonVeg.value && eating > 0) {
    // Both numbers but no total: the total is their sum
    if (eating > MAX_GUESTS) errors.guests = `For more than ${MAX_GUESTS.toLocaleString("en-IN")} guests, tell us in the notes.`;
    else guests = String(eating);
  }

  const foodService = isFood ? str(b.foodService) : "";
  if (foodService && !FOOD_CHOICES.has(foodService)) errors.foodService = "Choose delivery only, or we set up and serve.";

  const area = str(b.area);
  if (area.length > LIMITS.area) errors.area = `Keep the area under ${LIMITS.area} characters.`;

  const servingStyle = str(b.servingStyle);
  if (servingStyle.length > LIMITS.servingStyle) errors.servingStyle = "Choose a serving style from the list.";

  const dishList = Array.isArray(b.dishes) ? b.dishes.map(str).filter(Boolean) : [];
  const dishes = [...new Set(dishList)];
  if (dishes.length > LIMITS.dishes || dishes.some((d) => !DISH_NAMES.has(d))) {
    errors.dishes = "Choose dishes from the menu.";
  }

  const notes = str(b.notes);
  if (notes.length > LIMITS.notes) errors.notes = `Keep the notes under ${LIMITS.notes} characters.`;

  if (Object.keys(errors).length > 0 || !phone) return { ok: false, errors };
  return {
    ok: true,
    value: {
      service,
      date,
      time,
      guests,
      vegGuests: veg.value,
      nonVegGuests: nonVeg.value,
      foodService,
      area,
      servingStyle,
      dishes,
      name,
      phone,
      notes,
      marketingOptIn: b.marketingOptIn === true,
    },
  };
}

// Reference for a new enquiry, e.g. ENQ-261201-K7Q2MN
export function enquiryRef(now: Date = new Date(), random: () => number = Math.random): string {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let tail = "";
  for (let i = 0; i < 6; i++) tail += letters[Math.floor(random() * letters.length)];
  return `ENQ-${istDate(now).slice(2).replace(/-/g, "")}-${tail}`;
}

/* Result of sending an enquiry to the server, as the booking form reads it:
   recorded (with the server's reference), rejected (field errors), or null
   when the server could not be reached. */
export type EnquiryServerResult =
  | { ok: true; ref: string }
  | { ok: false; errors: Partial<Record<EnquiryField, string>>; error?: string };

export async function sendEnquiry(
  draft: EnquiryDraft & { website?: string },
): Promise<EnquiryServerResult | null> {
  try {
    const res = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (res.status >= 500) return null;
    const data = (await res.json()) as EnquiryServerResult;
    return data && typeof data === "object" && "ok" in data ? data : null;
  } catch {
    return null;
  }
}
