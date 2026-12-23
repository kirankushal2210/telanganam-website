"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ProductCategory } from "@/data/catalog";
import { summarize, type PublicReview } from "@/lib/reviews";
import { formatDay } from "@/lib/store/dates";
import { Stars } from "@/components/reviews/Stars";
import { Button } from "@/components/ui/Button";
import { LoadingLine } from "@/components/ui/Notice";

type Sort = "newest" | "highest" | "lowest";
type Load =
  | { status: "loading" }
  | { status: "ok"; reviews: PublicReview[]; connected: boolean }
  | { status: "error" };

/* Reviews on a product page: rating summary, the score for each part
   (taste, freshness… or weave, colour…), and the reviews themselves. Only
   verified buyers can write one, from their order's tracking link, and each
   is approved by staff first. Only real, approved reviews ever show
   (PD-17): none, or no review store, is the empty state (PD-18, PD-16).
   Loading reserves ~120px; an error offers Try again (PD-15). */
export function ProductReviews({
  productId,
  productName,
  category,
}: {
  productId: string;
  productName: string;
  category: ProductCategory;
}) {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [sort, setSort] = useState<Sort>("newest");
  const [stars, setStars] = useState(0);
  // Bumped by "Try again" to fetch once more
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    fetch(`/api/reviews?product=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((d: { ok?: boolean; reviews?: PublicReview[]; connected?: boolean }) => {
        if (!live) return;
        setLoad(d.ok && Array.isArray(d.reviews) ? { status: "ok", reviews: d.reviews, connected: Boolean(d.connected) } : { status: "error" });
      })
      .catch(() => live && setLoad({ status: "error" }));
    return () => {
      live = false;
    };
  }, [productId, attempt]);

  const reviews = useMemo(() => (load.status === "ok" ? load.reviews : []), [load]);
  const summary = useMemo(() => summarize(reviews, category), [reviews, category]);
  const shown = useMemo(() => {
    const list = stars ? reviews.filter((r) => r.rating === stars) : [...reviews];
    if (sort === "highest") list.sort((a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt));
    else if (sort === "lowest") list.sort((a, b) => a.rating - b.rating || b.createdAt.localeCompare(a.createdAt));
    else list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return list;
  }, [reviews, sort, stars]);

  return (
    <section aria-labelledby="reviews-heading" id="reviews">
      <h2 id="reviews-heading" className="type-editorial-m text-center">
        Customer reviews
      </h2>

      {load.status === "loading" ? (
        <div className="mt-4 flex min-h-[120px] justify-center">
          <LoadingLine>Loading reviews…</LoadingLine>
        </div>
      ) : load.status === "error" ? (
        <p role="status" className="mt-4 flex flex-wrap items-center justify-center gap-x-2 text-[15px] text-[var(--text-primary)]">
          Reviews couldn&apos;t load just now.
          <Button
            variant="quiet"
            onClick={() => {
              setLoad({ status: "loading" });
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </Button>
        </p>
      ) : summary.count === 0 ? (
        <div className="mx-auto mt-4 max-w-[60ch] text-center text-[15px] leading-relaxed">
          <p className="text-[var(--text-primary)]">No reviews of {productName} yet.</p>
          <HowToReview productName={productName} />
        </div>
      ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <div className="space-y-5">
            <div>
              <p className="flex items-center gap-3">
                <span className="font-sans text-5xl font-semibold text-[var(--text-primary)] tabular-nums">{summary.average.toFixed(1)}</span>
                <span>
                  <Stars value={summary.average} size={20} label={`${summary.average} out of 5 stars`} />
                  <span className="block text-sm text-[var(--text-muted)]">
                    {summary.count} verified {summary.count === 1 ? "review" : "reviews"}
                  </span>
                </span>
              </p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {summary.recommendPercent}% would recommend it
              </p>
            </div>

            <ul className="space-y-1.5" aria-label="Reviews by star rating">
              {summary.byStars.map((n, i) => {
                const level = 5 - i;
                const pct = summary.count ? Math.round((n / summary.count) * 100) : 0;
                return (
                  <li key={level}>
                    <button
                      type="button"
                      onClick={() => setStars(stars === level ? 0 : level)}
                      aria-pressed={stars === level}
                      disabled={n === 0}
                      className="grid w-full grid-cols-[3.2rem_1fr_2.5rem] items-center gap-2 rounded px-1 py-1 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default aria-pressed:bg-[var(--turmeric-tint)]"
                    >
                      <span className="text-left tabular-nums">{level} star</span>
                      <span className="h-2 rounded-full bg-[var(--surface-subtle)] overflow-hidden" aria-hidden="true">
                        <span className="block h-full rounded-full bg-[var(--brand-line)]" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="text-right tabular-nums">{n}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {summary.aspects.some((a) => a.count > 0) ? (
              <dl className="space-y-2 border-t border-[var(--border)] pt-4">
                {summary.aspects.filter((a) => a.count > 0).map((a) => (
                  <div key={a.key} className="flex items-center justify-between gap-3 text-sm">
                    <dt className="text-[var(--text-secondary)]">{a.label}</dt>
                    <dd className="flex items-center gap-2 tabular-nums">
                      <Stars value={a.average} size={14} />
                      <span className="text-[var(--text-primary)]">{a.average.toFixed(1)}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <HowToReview productName={productName} />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
              <p className="text-sm text-[var(--text-muted)]" aria-live="polite">
                {stars ? `${shown.length} with ${stars} star${stars > 1 ? "s" : ""}` : `${shown.length} ${shown.length === 1 ? "review" : "reviews"}`}
                {stars ? (
                  <Button variant="quiet" onClick={() => setStars(0)} className="ml-1 -my-3 text-sm">
                    Show all reviews
                  </Button>
                ) : null}
              </p>
              <label className="flex items-center gap-2 text-[15px] font-semibold text-[var(--text-primary)]">
                Sort
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="ui-field w-auto cursor-pointer font-normal"
                >
                  <option value="newest">Newest first</option>
                  <option value="highest">Highest rated</option>
                  <option value="lowest">Lowest rated</option>
                </select>
              </label>
            </div>
            <ol className="divide-y divide-[var(--border)]">
              {shown.map((r) => (
                <li key={r.id} className="py-5">
                  <article aria-label={`Review by ${r.displayName}`}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Stars value={r.rating} />
                      <h3 className="font-sans text-base font-semibold text-[var(--text-primary)]">{r.title}</h3>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {r.displayName}
                      {r.city ? `, ${r.city}` : ""} · {formatDay(r.createdAt.slice(0, 10))} ·{" "}
                      <span className="font-medium text-[var(--forest)]">Verified buyer</span>
                    </p>
                    <p className="mt-3 whitespace-pre-line text-[var(--text-secondary)] leading-relaxed">{r.body}</p>
                    <p className="mt-2 text-sm text-[var(--text-muted)]">
                      {r.recommend ? "Recommends this product" : "Does not recommend this product"}
                    </p>
                    {r.reply ? (
                      <div className="mt-3 rounded-[var(--radius-card)] bg-[var(--surface-subtle)] px-4 py-3 text-sm">
                        <p className="font-medium text-[var(--text-primary)]">Reply from Telangaanam</p>
                        <p className="mt-1 whitespace-pre-line text-[var(--text-secondary)]">{r.reply.text}</p>
                      </div>
                    ) : null}
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}

// PD-16
function HowToReview({ productName }: { productName: string }) {
  return (
    <p className="mt-1 text-[15px] text-[var(--text-muted)] leading-relaxed">
      Bought it? Open your order&apos;s tracking link and choose Review {productName}. Reviews come only from buyers and
      are checked before they appear.{" "}
      <Link href="/track" className="text-link">
        Track an order
      </Link>
    </p>
  );
}
