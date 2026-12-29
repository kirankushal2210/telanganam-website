import type { EnquiryDraft } from "@/lib/enquiry-rules";
import type { EnquiryStatus } from "@/lib/store/types";

/* What staff do with a booking enquiry in Admin, and the rules for it. The
   website's server keeps it inside the enquiry's own entry in the shop's
   inbox (payload.staff, see lib/staff-enquiries-server.ts), so every staff
   device sees the same thing. Nothing here talks to the customer. */

export const ENQUIRY_STATUS_NAME = {
  new: "New",
  called: "Called",
  quoted: "Quoted",
  confirmed: "Confirmed",
  done: "Done",
  lost: "Lost",
} as const satisfies Record<EnquiryStatus, string>;
export const ENQUIRY_STATUSES = Object.keys(ENQUIRY_STATUS_NAME) as EnquiryStatus[];

export interface EnquiryProgress {
  // Goes up by one with every change, so two people changing the same
  // enquiry at once can't overwrite each other
  rev: number;
  status: EnquiryStatus;
  // Rupees; null until a quote is saved
  quote: number | null;
  staffNotes: { at: string; text: string }[];
}

export const NEW_ENQUIRY: EnquiryProgress = { rev: 0, status: "new", quote: null, staffNotes: [] };

// One change at a time: a status, a quote or a note
export type EnquiryChange = { status: EnquiryStatus } | { quote: number } | { note: string };

export const MAX_QUOTE = 1_00_00_000;
export const MAX_NOTE = 500;
const MOST_NOTES = 100;

export type EnquiryChangeResult = { ok: true; progress: EnquiryProgress } | { ok: false; error: string };

export function changeEnquiryProgress(now: EnquiryProgress, change: EnquiryChange, at: string): EnquiryChangeResult {
  const next: EnquiryProgress = { ...now, rev: now.rev + 1 };
  if ("status" in change) return { ok: true, progress: { ...next, status: change.status } };
  if ("quote" in change) {
    if (!Number.isInteger(change.quote) || change.quote <= 0 || change.quote > MAX_QUOTE) {
      return { ok: false, error: "Enter the quote in whole rupees, up to ₹1 crore." };
    }
    // A first quote moves the enquiry on by itself
    const status = now.status === "new" || now.status === "called" ? "quoted" : now.status;
    return { ok: true, progress: { ...next, status, quote: change.quote } };
  }
  const text = change.note.trim();
  if (!text) return { ok: false, error: "Write the note first." };
  if (text.length > MAX_NOTE) return { ok: false, error: `Keep the note under ${MAX_NOTE} characters.` };
  if (now.staffNotes.length >= MOST_NOTES) return { ok: false, error: `This enquiry already has ${MOST_NOTES} notes.` };
  return { ok: true, progress: { ...next, staffNotes: [...now.staffNotes, { at, text }] } };
}

// What Admin receives
export interface StaffEnquiry extends EnquiryDraft, EnquiryProgress {
  ref: string;
  createdAt: string;
}
