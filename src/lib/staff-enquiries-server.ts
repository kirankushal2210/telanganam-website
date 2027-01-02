import type { EnquiryDraft } from "@/lib/enquiry-rules";
import { changeInInbox, findInInbox, readInbox, type InboxRow } from "@/lib/inbox";
import { NEW_ENQUIRY, changeEnquiryProgress, type EnquiryChange, type EnquiryProgress, type StaffEnquiry } from "@/lib/staff-enquiries";

/* Server side of Admin > Events & Catering: the enquiries people sent, from
   the shop's inbox, with what staff have done so far. */

// As /api/enquiry keeps it, plus what staff have done
type KeptEnquiry = EnquiryDraft & { staff?: EnquiryProgress };

const text = (v: unknown) => (typeof v === "string" ? v : "");

function staffEnquiry(row: InboxRow): StaffEnquiry | null {
  const e = row.payload as Partial<KeptEnquiry> | null;
  if (!e || typeof e !== "object" || !text(e.name) || !text(e.phone)) return null;
  return {
    ref: row.ref,
    createdAt: row.createdAt,
    service: text(e.service),
    date: text(e.date),
    time: text(e.time),
    guests: text(e.guests),
    vegGuests: text(e.vegGuests),
    nonVegGuests: text(e.nonVegGuests),
    foodService: text(e.foodService),
    area: text(e.area),
    servingStyle: text(e.servingStyle),
    dishes: Array.isArray(e.dishes) ? e.dishes.filter((d) => typeof d === "string") : [],
    name: text(e.name),
    phone: text(e.phone),
    notes: text(e.notes),
    marketingOptIn: e.marketingOptIn === true,
    ...NEW_ENQUIRY,
    ...e.staff,
  };
}

export const MOST_ENQUIRIES = 500;

export async function readStaffEnquiries(): Promise<{ connected: boolean; enquiries: StaffEnquiry[]; unreadable: number }> {
  const { connected, rows } = await readInbox("enquiry", MOST_ENQUIRIES);
  // One damaged entry must not hide the others; Admin says how many there are
  const enquiries = rows.flatMap((row) => staffEnquiry(row) ?? []);
  return { connected, enquiries, unreadable: rows.length - enquiries.length };
}

export type SavedEnquiryChange = { ok: true } | { ok: false; status: 404 | 409 | 422 | 503; error: string };

// rev is the version the staff member was looking at
export async function changeStaffEnquiry(ref: string, rev: number, change: EnquiryChange, now: Date = new Date()): Promise<SavedEnquiryChange> {
  const row = await findInInbox("enquiry", ref);
  if (!row) return { ok: false, status: 404, error: "That enquiry was not found. Refresh and try again." };
  const kept = row.payload as KeptEnquiry;
  const saved: EnquiryProgress = { ...NEW_ENQUIRY, ...kept.staff };
  const changedElsewhere = { ok: false, status: 409, error: "Someone else has just changed this enquiry. It is up to date now; please check it and try again." } as const;
  if (saved.rev !== rev) return changedElsewhere;
  const result = changeEnquiryProgress(saved, change, now.toISOString());
  if (!result.ok) return { ok: false, status: 422, error: result.error };
  const outcome = await changeInInbox("enquiry", ref, { ...kept, staff: result.progress }, saved.rev);
  if (outcome === "saved") return { ok: true };
  return outcome === "changed" ? changedElsewhere : { ok: false, status: 503, error: "The change could not be saved. Please try again." };
}
