"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/PageHeader";
import { LedgerButton, SegmentedToggle } from "@/components/admin/LedgerPrimitives";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatInr } from "@/lib/format";
import { ENQUIRY_STATUSES, ENQUIRY_STATUS_NAME, MAX_NOTE, type EnquiryChange, type StaffEnquiry } from "@/lib/staff-enquiries";
import { formatClock, formatDateTime, formatDay } from "@/lib/store/dates";
import type { EnquiryStatus } from "@/lib/store/types";

/* The real booking enquiries, read from the website's server
   (GET /api/staff/enquiries): when the page opens, every minute while it is
   on screen, when staff come back to it, and after every change. */

type LoadState = "loading" | "ready" | "signed-out" | "failed";
type Save = (enquiry: StaffEnquiry, change: EnquiryChange) => Promise<boolean>;

function useStaffEnquiries() {
  const [enquiries, setEnquiries] = useState<StaffEnquiry[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [unreadable, setUnreadable] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  // Only the newest answer counts, so a slow one can't undo a later change
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const mine = ++latest.current;
    setRefreshing(true);
    let next: LoadState = "failed";
    let data: { connected: boolean; enquiries: StaffEnquiry[]; unreadable: number } | null = null;
    try {
      const res = await fetch("/api/staff/enquiries", { cache: "no-store", signal: AbortSignal.timeout(15_000) });
      if (res.status === 401) next = "signed-out";
      else if (res.ok) {
        data = await res.json();
        if (data?.connected) next = "ready";
      }
    } catch {}
    if (mine !== latest.current) return;
    if (next === "ready" && data) {
      setEnquiries(data.enquiries);
      setUnreadable(data.unreadable);
    }
    // A signed-out screen must not keep showing customers' details
    if (next === "signed-out") setEnquiries([]);
    setState(next);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const ifVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const first = setTimeout(ifVisible, 0);
    const timer = setInterval(ifVisible, 60_000);
    document.addEventListener("visibilitychange", ifVisible);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ifVisible);
    };
  }, [refresh]);

  const save = useCallback<Save>(
    async (enquiry, change) => {
      let error = "The change was not saved: the server could not be reached. Check your internet and try again.";
      let saved = false;
      try {
        const res = await fetch("/api/staff/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ref: enquiry.ref, rev: enquiry.rev, ...change }),
          signal: AbortSignal.timeout(20_000),
        });
        const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
        saved = res.ok && data?.ok === true;
        if (data?.error) error = data.error;
      } catch {}
      if (saved) toast.success(`${enquiry.ref} updated`);
      else toast.error(error);
      await refresh();
      return saved;
    },
    [refresh],
  );

  return { enquiries, state, unreadable, refreshing, refresh, save };
}

const FIELD = "h-9 rounded-md border border-[#E6E2D8] bg-white px-2.5 text-[13px] text-[#141311] focus-visible:outline-2 focus-visible:outline-[#141311]";

function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2 md:col-span-4" : "min-w-0"}>
      <dt className="text-[11px] text-[#6B665E]">{label}</dt>
      <dd className="break-words text-[13px] text-[#141311]">{children}</dd>
    </div>
  );
}

function EnquiryCard({ enquiry, save }: { enquiry: StaffEnquiry; save: Save }) {
  const [quote, setQuote] = useState(enquiry.quote === null ? "" : String(enquiry.quote));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const digits = enquiry.phone.replace(/\D/g, "").slice(-10);
  const hello = encodeURIComponent(`Namaste ${enquiry.name}, this is Telangaanam about your ${enquiry.service} enquiry (${enquiry.ref}).`);
  const send = async (change: EnquiryChange) => {
    setBusy(true);
    const saved = await save(enquiry, change);
    setBusy(false);
    return saved;
  };

  return (
    <article aria-label={`Enquiry ${enquiry.ref}`} className="ledger-panel space-y-4 p-4">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[200px] flex-1">
          <h2 className="text-[15px] font-semibold text-[#141311]">{enquiry.name}</h2>
          <p className="text-[13px] text-[#141311]">{enquiry.service}</p>
          <p className="mt-0.5 text-[11px] text-[#6B665E]">
            <span className="ledger-mono">{enquiry.ref}</span> · {formatDateTime(enquiry.createdAt)}
          </p>
        </div>
        <StatusBadge status={ENQUIRY_STATUS_NAME[enquiry.status]} />
        <select
          value={enquiry.status}
          disabled={busy}
          onChange={(e) => void send({ status: e.target.value as EnquiryStatus })}
          aria-label={`Status of ${enquiry.ref}`}
          className={FIELD}
        >
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>{ENQUIRY_STATUS_NAME[s]}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
        <a href={`tel:${enquiry.phone}`} className="inline-flex min-h-9 items-center font-medium text-[#141311] underline underline-offset-2">Call {enquiry.phone}</a>
        {digits.length === 10 ? (
          <a href={`https://wa.me/91${digits}?text=${hello}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center font-medium text-[#285943] underline underline-offset-2">WhatsApp</a>
        ) : null}
      </div>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Fact label="Event date">{enquiry.date ? formatDay(enquiry.date) : "Not decided"}</Fact>
        <Fact label="Guests">{enquiry.guests || "Not given"}</Fact>
        <Fact label="Area or venue">{enquiry.area || "Not given"}</Fact>
        <Fact label="Offers">{enquiry.marketingOptIn ? "Agreed to offers" : "No marketing messages"}</Fact>
        {enquiry.time ? <Fact label="Start time">{formatClock(enquiry.time)}</Fact> : null}
        {enquiry.vegGuests ? <Fact label="Veg guests">{enquiry.vegGuests}</Fact> : null}
        {enquiry.nonVegGuests ? <Fact label="Non-veg guests">{enquiry.nonVegGuests}</Fact> : null}
        {enquiry.foodService ? <Fact label="Food">{enquiry.foodService}</Fact> : null}
        {enquiry.servingStyle ? <Fact label="Serving style" wide>{enquiry.servingStyle}</Fact> : null}
        {enquiry.dishes.length ? <Fact label="Dishes" wide>{enquiry.dishes.join(", ")}</Fact> : null}
        {enquiry.notes ? <Fact label="What they wrote" wide>{enquiry.notes}</Fact> : null}
      </dl>

      <div className="grid gap-3 border-t border-[#E6E2D8] pt-3 md:grid-cols-[auto_1fr]">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send({ quote: Number(quote) });
          }}
        >
          <label className="flex items-center gap-2 text-[13px] text-[#141311]">
            Quote ₹
            <input type="number" inputMode="numeric" min={1} step={1} required value={quote} onChange={(e) => setQuote(e.target.value)} className={`${FIELD} w-28 tabular-nums`} />
          </label>
          <LedgerButton type="submit" size="md" disabled={busy}>Save quote</LedgerButton>
        </form>
        <form
          className="flex min-w-0 gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await send({ note })) setNote("");
          }}
        >
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={MAX_NOTE} required placeholder="Call notes, menu changes" aria-label={`Staff note for ${enquiry.ref}`} className={`${FIELD} min-w-0 flex-1`} />
          <LedgerButton type="submit" size="md" disabled={busy}>Add note</LedgerButton>
        </form>
      </div>
      {enquiry.quote !== null || enquiry.staffNotes.length ? (
        <ul className="space-y-1 text-[13px] text-[#6B665E]">
          {enquiry.quote !== null ? <li className="font-medium text-[#141311]">Quoted {formatInr(enquiry.quote)}</li> : null}
          {enquiry.staffNotes.map((n, i) => <li key={i} className="break-words">{formatDateTime(n.at)} · {n.text}</li>)}
        </ul>
      ) : null}
    </article>
  );
}

type Filter = "open" | "all" | EnquiryStatus;
const FILTERS: Filter[] = ["open", "all", ...ENQUIRY_STATUSES];
const matches = (e: StaffEnquiry, f: Filter) => (f === "all" ? true : f === "open" ? e.status !== "done" && e.status !== "lost" : e.status === f);

export function AdminEnquiries() {
  const { enquiries, state, unreadable, refreshing, refresh, save } = useStaffEnquiries();
  const [filter, setFilter] = useState<Filter>("open");
  const shown = enquiries.filter((e) => matches(e, filter));
  const problem =
    state === "signed-out"
      ? "Sign in as staff to see your enquiries."
      : state === "failed"
        ? enquiries.length
          ? "The newest enquiries could not be loaded. The list below may be out of date."
          : "Your enquiries could not be loaded. They are not lost."
        : unreadable
          ? `${unreadable} ${unreadable === 1 ? "enquiry" : "enquiries"} could not be shown here. Check your alert emails.`
          : "";
  const empty =
    state === "loading"
      ? "Loading your enquiries…"
      : state !== "ready" && !enquiries.length
        ? "Enquiries are not loaded."
        : enquiries.length
          ? "No enquiries match this filter."
          : "No enquiries yet. New ones appear here by themselves.";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Events & Catering"
        subtitle={state === "ready" ? `${enquiries.length} ${enquiries.length === 1 ? "enquiry" : "enquiries"} from your website, newest first` : "Booking enquiries from your website"}
        actions={
          <LedgerButton onClick={() => void refresh()} disabled={refreshing}>
            <RefreshCw className={refreshing ? "size-3.5 animate-spin" : "size-3.5"} />
            Refresh
          </LedgerButton>
        }
      />
      {problem ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#B9382C]/30 bg-[#B9382C]/[0.06] px-4 py-3 text-[13px] text-[#7E241B]">
          <p>{problem}</p>
          {state === "signed-out" ? (
            <a href="/staff?next=%2Fadmin%2Fenquiries" className="font-semibold underline underline-offset-2">Staff sign-in</a>
          ) : (
            <button type="button" onClick={() => void refresh()} disabled={refreshing} className="cursor-pointer font-semibold underline underline-offset-2 disabled:opacity-50">
              {refreshing ? "Trying…" : "Try again"}
            </button>
          )}
        </div>
      ) : null}
      <div className="max-w-full overflow-x-auto">
        <SegmentedToggle
          layoutId="enquiries-status-pill"
          ariaLabel="Enquiry status"
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((f) => ({
            value: f,
            label: f === "open" ? "Open" : f === "all" ? "All" : ENQUIRY_STATUS_NAME[f],
            count: enquiries.filter((e) => matches(e, f)).length,
          }))}
        />
      </div>
      {shown.length ? (
        <div className="space-y-3">{shown.map((e) => <EnquiryCard key={e.ref} enquiry={e} save={save} />)}</div>
      ) : (
        <p className="ledger-panel px-4 py-10 text-center text-[13px] text-[#6B665E]">{empty}</p>
      )}
    </div>
  );
}
