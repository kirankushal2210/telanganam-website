"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CopyButton } from "@/components/admin/CopyButton";
import { LedgerButton } from "@/components/admin/LedgerPrimitives";
import { PageHeader } from "@/components/admin/PageHeader";
import { downloadCsv } from "@/lib/csv";
import { formatDay, istDate } from "@/lib/store/dates";

/* Everyone who gave their email address on the website: the "Get 10% off"
   pop-up and the footer form (GET /api/newsletter). */

interface Subscriber {
  email: string;
  joinedAt: string | null;
}
type LoadState = "loading" | "ready" | "signed-out" | "failed";

// A long list is cut on screen only; the download always has everyone
const ON_SCREEN = 200;

const joinedOn = (s: Subscriber) => (s.joinedAt ? istDate(new Date(s.joinedAt)) : "");

export function EmailList() {
  const [people, setPeople] = useState<Subscriber[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const mine = ++latest.current;
    setRefreshing(true);
    let next: LoadState = "failed";
    let list: Subscriber[] = [];
    try {
      const res = await fetch("/api/newsletter", { cache: "no-store", signal: AbortSignal.timeout(20_000) });
      if (res.status === 401) next = "signed-out";
      else if (res.ok) {
        const data = (await res.json()) as { connected: boolean; subscribers: Subscriber[] };
        if (data.connected) {
          next = "ready";
          list = data.subscribers.sort((a, b) => (b.joinedAt ?? "").localeCompare(a.joinedAt ?? ""));
        }
      }
    } catch {}
    if (mine !== latest.current) return;
    // Signed out: the addresses must not stay on screen
    if (next !== "failed") setPeople(list);
    setState(next);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const first = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(first);
  }, [refresh]);

  const found = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? people.filter((p) => p.email.includes(q)) : people;
  }, [people, search]);

  const problem =
    state === "signed-out"
      ? "Sign in as staff to see the email list."
      : state === "failed"
        ? people.length
          ? "The newest sign-ups could not be loaded. The list below may be out of date."
          : "The email list could not be loaded. The addresses are not lost."
        : null;
  const empty =
    state === "loading" ? "Loading…" : state !== "ready" ? "The list is not loaded." : people.length ? "No addresses match." : "No one has joined yet. New sign-ups appear here.";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Email list"
        subtitle={state === "ready" ? `${people.length} ${people.length === 1 ? "person" : "people"} joined on your website, newest first` : "People who joined on your website"}
        actions={
          <>
            <LedgerButton onClick={() => void refresh()} disabled={refreshing}>
              <RefreshCw className={refreshing ? "size-3.5 animate-spin" : "size-3.5"} />
              Refresh
            </LedgerButton>
            <LedgerButton
              variant="primary"
              disabled={state !== "ready" || !people.length}
              onClick={() => downloadCsv(`telangaanam-email-list-${istDate()}.csv`, [["Email", "Joined"], ...people.map((p) => [p.email, joinedOn(p)])])}
            >
              <Download className="size-3.5" />
              Download list
            </LedgerButton>
          </>
        }
      />

      {problem ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#B9382C]/30 bg-[#B9382C]/[0.06] px-4 py-3 text-[13px] text-[#7E241B]">
          <p>{problem}</p>
          {state === "signed-out" ? (
            <a href="/staff?next=%2Fadmin%2Femails" className="font-semibold underline underline-offset-2">Staff sign-in</a>
          ) : (
            <button type="button" onClick={() => void refresh()} disabled={refreshing} className="cursor-pointer font-semibold underline underline-offset-2 disabled:opacity-50">
              {refreshing ? "Trying…" : "Try again"}
            </button>
          )}
        </div>
      ) : null}

      <div className="relative w-full sm:w-[280px]">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#8A8479]" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search email addresses" placeholder="Search addresses…" className="h-9 border-[#E6E2D8] bg-white pl-8 text-[13px]" />
      </div>

      <div className="ledger-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
              <TableHead className="px-4 text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Email</TableHead>
              <TableHead className="px-4 text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {found.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="py-12 text-center text-[13px] whitespace-normal text-[#6B665E]">{empty}</TableCell>
              </TableRow>
            ) : null}
            {found.slice(0, ON_SCREEN).map((p) => (
              <TableRow key={p.email} className="ledger-row">
                <TableCell className="px-4 py-2 whitespace-normal">
                  <span className="inline-flex items-center gap-1 text-[13px] break-all text-[#141311]">
                    {p.email}
                    <CopyButton value={p.email} label={`Copy ${p.email}`} />
                  </span>
                </TableCell>
                <TableCell className="px-4 py-2 text-right text-[13px] text-[#6B665E]">{p.joinedAt ? formatDay(joinedOn(p)) : "Not recorded"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {found.length > ON_SCREEN ? <p className="text-[13px] text-[#6B665E]">Showing the newest {ON_SCREEN} of {found.length}. The download has everyone.</p> : null}
    </div>
  );
}
