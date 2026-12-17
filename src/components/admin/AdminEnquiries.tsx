"use client";

import React, { useState } from "react";
import { useStore } from "@/lib/store/store";
import {
  ENQUIRY_STATUS_LABEL,
  addEnquiryNote,
  updateEnquiry,
} from "@/lib/store/enquiries";
import type { Enquiry, EnquiryStatus } from "@/lib/store/types";
import { formatDateTime, formatDay } from "@/lib/store/dates";
import { formatInr } from "@/lib/format";
import { BTN_SECONDARY, Badge, Card, Empty, INPUT, PageTitle } from "@/components/admin/ui";

const STATUSES = Object.keys(ENQUIRY_STATUS_LABEL) as EnquiryStatus[];

function EnquiryCard({ enquiry }: { enquiry: Enquiry }) {
  const [quote, setQuote] = useState(enquiry.quote === null ? "" : String(enquiry.quote));
  const [note, setNote] = useState("");
  const phoneDigits = enquiry.phone.replace(/\D/g, "").slice(-10);
  const wa = encodeURIComponent(
    `Namaste ${enquiry.name}, this is Telangaanam about your ${enquiry.service} enquiry (${enquiry.ref}).`,
  );

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex-1 min-w-[220px]">
          <p className="font-medium">{enquiry.service}</p>
          <p className="text-xs text-[var(--text-muted)]">
            <span className="font-mono">{enquiry.ref}</span> · received {formatDateTime(enquiry.createdAt)}
          </p>
        </div>
        <Badge tone={enquiry.status === "new" ? "warn" : enquiry.status === "confirmed" || enquiry.status === "done" ? "good" : "neutral"}>
          {ENQUIRY_STATUS_LABEL[enquiry.status]}
        </Badge>
        <select
          value={enquiry.status}
          onChange={(e) => updateEnquiry(enquiry.ref, { status: e.target.value as EnquiryStatus })}
          aria-label="Enquiry status"
          className={INPUT}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{ENQUIRY_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>

      <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div><dt className="text-xs text-[var(--text-muted)]">Customer</dt><dd>{enquiry.name}</dd></div>
        <div><dt className="text-xs text-[var(--text-muted)]">Offers</dt><dd>{enquiry.marketingOptIn ? "Agreed to offers" : "Not agreed: no marketing messages"}</dd></div>
        <div>
          <dt className="text-xs text-[var(--text-muted)]">Server check</dt>
          <dd>
            {enquiry.recordedOnServer === true
              ? "Checked and recorded on the server"
              : enquiry.recordedOnServer === false
                ? "Server not reached: on this device only"
                : "Sent before server checks"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[var(--text-muted)]">Phone</dt>
          <dd>
            <a href={`tel:${enquiry.phone}`} className="underline underline-offset-2">{enquiry.phone}</a>
            {phoneDigits.length === 10 ? (
              <a href={`https://wa.me/91${phoneDigits}?text=${wa}`} target="_blank" rel="noopener noreferrer" className="ml-2 text-[var(--semantic-positive)] underline underline-offset-2">WhatsApp</a>
            ) : null}
          </dd>
        </div>
        <div><dt className="text-xs text-[var(--text-muted)]">Date</dt><dd>{enquiry.date ? formatDay(enquiry.date) : "Not decided"}</dd></div>
        <div><dt className="text-xs text-[var(--text-muted)]">Guests</dt><dd>{enquiry.guests || "—"}</dd></div>
        <div><dt className="text-xs text-[var(--text-muted)]">Area / venue</dt><dd>{enquiry.area || "—"}</dd></div>
        <div><dt className="text-xs text-[var(--text-muted)]">Serving style</dt><dd>{enquiry.servingStyle || "—"}</dd></div>
        <div className="col-span-2"><dt className="text-xs text-[var(--text-muted)]">Dishes</dt><dd>{enquiry.dishes.length ? enquiry.dishes.join(", ") : "—"}</dd></div>
        {enquiry.notes ? <div className="col-span-2 md:col-span-4"><dt className="text-xs text-[var(--text-muted)]">Customer notes</dt><dd>{enquiry.notes}</dd></div> : null}
      </dl>

      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
        <label className="flex items-center gap-2 text-sm">
          Quote ₹
          <input
            type="number"
            min={0}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className={`${INPUT} w-28 tabular-nums`}
          />
        </label>
        <button
          type="button"
          className={BTN_SECONDARY}
          onClick={() => {
            const n = Number(quote);
            if (!quote.trim() || !Number.isFinite(n) || n <= 0) return;
            updateEnquiry(enquiry.ref, {
              quote: n,
              status: enquiry.status === "new" || enquiry.status === "called" ? "quoted" : enquiry.status,
            });
          }}
        >
          Save quote
        </button>
        {enquiry.quote !== null ? <span className="text-sm text-[var(--text-muted)]">Quoted {formatInr(enquiry.quote)}</span> : null}
      </div>

      <div className="text-sm">
        {enquiry.staffNotes.length > 0 ? (
          <ul className="mb-2 space-y-1 text-[var(--text-muted)]">
            {enquiry.staffNotes.map((n, i) => <li key={i}>{formatDateTime(n.at)} · {n.text}</li>)}
          </ul>
        ) : null}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addEnquiryNote(enquiry.ref, note);
            setNote("");
          }}
        >
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Call notes, menu changes…" aria-label="Staff note" className={`${INPUT} flex-1 min-w-0`} />
          <button type="submit" className={BTN_SECONDARY}>Add note</button>
        </form>
      </div>
    </Card>
  );
}

export function AdminEnquiries() {
  const state = useStore();
  const [filter, setFilter] = useState<"open" | "all" | EnquiryStatus>("open");
  const list = state.enquiries.filter((e) =>
    filter === "all" ? true : filter === "open" ? !["done", "lost"].includes(e.status) : e.status === filter,
  );

  return (
    <div className="space-y-5">
      <PageTitle title="Catering & event enquiries" sub="Every booking-form and catering-menu enquiry, newest first." />
      <div className="flex flex-wrap gap-2">
        {(["open", "all", ...STATUSES] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`control-transition h-8 rounded-full border px-3 text-xs font-medium cursor-pointer ${
              filter === f ? "bg-[var(--accent)] border-[var(--accent)] text-white" : "border-[var(--border-strong)] hover:border-[var(--accent)]"
            }`}
          >
            {f === "open" ? "Open" : f === "all" ? "All" : ENQUIRY_STATUS_LABEL[f]}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <Card><Empty>No enquiries here. Send one from the booking form on this device to see it.</Empty></Card>
      ) : (
        <div className="space-y-3">{list.map((e) => <EnquiryCard key={e.ref} enquiry={e} />)}</div>
      )}
    </div>
  );
}
