import React from "react";

// Small shared pieces for the staff admin pages

export const BTN =
  "control-transition inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-4 h-9 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
export const BTN_SECONDARY =
  "control-transition inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 h-9 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
export const INPUT =
  "h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]";
export const TH =
  "px-3 py-2 text-left text-xs font-medium text-[var(--text-muted)] whitespace-nowrap";
export const TD = "px-3 py-2 align-top text-sm text-[var(--text-primary)]";

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="mb-6">
      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
        {title}
      </h1>
      {sub ? <p className="mt-1 text-sm text-[var(--text-muted)]">{sub}</p> : null}
    </header>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 ${className}`}>
      {children}
    </section>
  );
}

const TONE = {
  neutral: "bg-[var(--surface-subtle)] text-[var(--text-primary)]",
  good: "bg-[var(--semantic-positive-tint)] text-[var(--semantic-positive)]",
  warn: "bg-[var(--accent-tint)] text-[var(--accent-text)]",
} as const;

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: keyof typeof TONE;
}) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONE[tone]}`}>
      {children}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-8 text-center text-sm text-[var(--text-muted)]">{children}</p>;
}

// Wide tables scroll sideways on phones instead of squashing
export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 sm:mx-0 overflow-x-auto">
      <table className="min-w-full border-collapse">{children}</table>
    </div>
  );
}
