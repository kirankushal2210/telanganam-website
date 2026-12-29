"use client";

import { istDate } from "@/lib/store/dates";
import { readStore, updateStore } from "@/lib/store/store";
import type { Enquiry } from "@/lib/store/types";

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
