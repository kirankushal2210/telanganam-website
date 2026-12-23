"use client";

import React, { useEffect, useRef, useState } from "react";
import { PRODUCTS } from "@/data/catalog";
import { ASPECTS, type Review } from "@/lib/reviews";
import { formatDateTime } from "@/lib/store/dates";
import { Stars } from "@/components/reviews/Stars";
import { PageTitle } from "@/components/admin/ui";

type Load =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; reviews: Review[]; connected: boolean }
  | { status: "error"; error: string };

/* Staff approve or reject reviews before they appear on the site, and can
   reply. The list comes from the server, so it is the same on every device.
   Staff signed in at /staff see it straight away; otherwise the staff key is
   asked for and kept in memory only. */
export function AdminReviews() {
  const [key, setKey] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [load, setLoad] = useState<Load>({ status: "idle" });
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");

  const fetchPending = async (k: string) => {
    setLoad({ status: "loading" });
    try {
      const res = await fetch("/api/reviews/admin", { headers: { "x-staff-key": k } });
      const data = (await res.json()) as { ok?: boolean; reviews?: Review[]; connected?: boolean; error?: string };
      if (!data.ok) {
        setLoad({ status: "error", error: data.error ?? "Could not load reviews." });
        if (res.status === 401) setKey("");
        return;
      }
      setLoad({ status: "ok", reviews: data.reviews ?? [], connected: Boolean(data.connected) });
    } catch {
      setLoad({ status: "error", error: "The server could not be reached." });
    }
  };

  // Signed-in staff (the /staff cookie) need no second key
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    void (async () => {
      const res = await fetch("/api/reviews/admin").catch(() => null);
      if (!res?.ok) return;
      setKey("signed-in");
      const data = (await res.json()) as { reviews?: Review[]; connected?: boolean };
      setLoad({ status: "ok", reviews: data.reviews ?? [], connected: Boolean(data.connected) });
    })();
  }, []);

  const unlock = (e: React.FormEvent) => {
    e.preventDefault();
    const k = keyInput.trim();
    if (!k) return;
    setKey(k);
    setKeyInput("");
    void fetchPending(k);
  };

  const decide = async (id: string, action: "approve" | "reject") => {
    setBusy(id);
    try {
      const res = await fetch("/api/reviews/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-staff-key": key },
        body: JSON.stringify({ id, action, reply: replies[id] ?? "" }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!data.ok) setLoad({ status: "error", error: data.error ?? "Could not save that." });
      else await fetchPending(key);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-5">
      <PageTitle
        title="Reviews"
        sub="Reviews from verified buyers wait here until you approve them. Approved reviews appear on the product page."
      />

      {!key ? (
        <form onSubmit={unlock} className="rounded-xl surface-card p-4 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end max-w-[640px]">
          <label className="grid gap-1.5 text-sm font-medium text-[var(--text-primary)]">
            Staff key
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              autoComplete="off"
              className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm font-normal"
            />
          </label>
          <button type="submit" className="control-transition h-10 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer">
            Open reviews
          </button>
        </form>
      ) : load.status === "idle" ? (
        <button type="button" onClick={() => fetchPending(key)} className="control-transition h-10 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white cursor-pointer">
          Load reviews waiting for approval
        </button>
      ) : null}

      {load.status === "loading" ? <p className="text-sm text-[var(--text-muted)]">Loading…</p> : null}
      {load.status === "error" ? <p role="alert" className="text-sm font-medium text-[var(--accent-text)]">{load.error}</p> : null}
      {load.status === "ok" && !load.connected ? (
        <p className="rounded-lg bg-[var(--turmeric-tint)] px-4 py-3 text-sm text-[var(--text-primary)]">
          The review store is not connected yet, so reviews are only recorded in the server log. Connect the free
          Upstash Redis integration in Vercel to keep and show them.
        </p>
      ) : null}
      {load.status === "ok" && load.connected && load.reviews.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">No reviews waiting. New ones appear here.</p>
      ) : null}

      {load.status === "ok"
        ? load.reviews.map((r) => {
            const product = PRODUCTS.find((p) => p.id === r.productId);
            const labels = product ? ASPECTS[product.category] : [];
            return (
              <article key={r.id} className="rounded-xl surface-card p-5 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-semibold text-[var(--text-primary)]">{product?.name ?? r.productId}</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Order <span className="font-mono">{r.orderNumber}</span> · {formatDateTime(r.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Stars value={r.rating} />
                  <span className="font-medium">{r.title}</span>
                </div>
                <p className="whitespace-pre-line text-sm text-[var(--text-secondary)]">{r.body}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {r.displayName}
                  {r.city ? `, ${r.city}` : ""} · {r.recommend ? "Recommends it" : "Does not recommend it"}
                  {labels
                    .filter((l) => r.aspects[l.key])
                    .map((l) => ` · ${l.label} ${r.aspects[l.key]}/5`)
                    .join("")}
                </p>
                <label className="grid gap-1 text-sm">
                  Reply (optional, shown under the review)
                  <textarea
                    rows={2}
                    value={replies[r.id] ?? ""}
                    onChange={(e) => setReplies((x) => ({ ...x, [r.id]: e.target.value }))}
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm"
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy === r.id} onClick={() => decide(r.id, "approve")} className="control-transition h-10 rounded-lg bg-[var(--forest)] px-5 text-sm font-medium text-[var(--on-forest)] cursor-pointer disabled:opacity-60">
                    Approve and publish
                  </button>
                  <button type="button" disabled={busy === r.id} onClick={() => decide(r.id, "reject")} className="control-transition h-10 rounded-lg border border-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-text)] cursor-pointer disabled:opacity-60">
                    Reject
                  </button>
                </div>
              </article>
            );
          })
        : null}
    </div>
  );
}
