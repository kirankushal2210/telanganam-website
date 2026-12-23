"use client";

import { istDate } from "@/lib/store/dates";
import { readStore, updateStore } from "@/lib/store/store";
import type { Enquiry, EnquiryStatus } from "@/lib/store/types";

export const ENQUIRY_STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: "New",
  called: "Called",
  quoted: "Quoted",
  confirmed: "Confirmed",
  done: "Done",
  lost: "Lost",
};

export type EnquiryInput = Omit<
  Enquiry,
  "ref" | "createdAt" | "status" | "quote" | "staffNotes"
>;

// Saves a booking-form enquiry and returns it; serverRef is the reference
// the server gave (POST /api/enquiry), otherwise one is made on this device
export function saveEnquiry(input: EnquiryInput, serverRef?: string): Enquiry {
  const state = readStore();
  const n = state.counters.enquiry + 1;
  const rand = Math.random().toString(36).slice(2, 4).toUpperCase();
  const enquiry: Enquiry = {
    ...input,
    ref: serverRef ?? `ENQ-${istDate().slice(2).replace(/-/g, "")}-${String(n).padStart(3, "0")}${rand}`,
    createdAt: new Date().toISOString(),
    status: "new",
    quote: null,
    staffNotes: [],
  };
  updateStore((s) => ({
    ...s,
    enquiries: [enquiry, ...s.enquiries],
    counters: { ...s.counters, enquiry: n },
  }));
  return enquiry;
}

export function updateEnquiry(ref: string, change: Partial<Pick<Enquiry, "status" | "quote">>) {
  updateStore((s) => ({
    ...s,
    enquiries: s.enquiries.map((e) => (e.ref === ref ? { ...e, ...change } : e)),
  }));
}

export function addEnquiryNote(ref: string, text: string) {
  if (!text.trim()) return;
  updateStore((s) => ({
    ...s,
    enquiries: s.enquiries.map((e) =>
      e.ref === ref
        ? { ...e, staffNotes: [...e.staffNotes, { at: new Date().toISOString(), text: text.trim() }] }
        : e,
    ),
  }));
}

// An enquiry read from the shop's inbox, added once
export function importEnquiry(ref: string, createdAt: string, input: EnquiryInput) {
  if (readStore().enquiries.some((e) => e.ref === ref)) return;
  const enquiry: Enquiry = { ...input, recordedOnServer: true, ref, createdAt, status: "new", quote: null, staffNotes: [] };
  updateStore((s) => ({
    ...s,
    enquiries: [enquiry, ...s.enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }));
}
