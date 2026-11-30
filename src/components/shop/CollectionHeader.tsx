import React from "react";
import Link from "next/link";

export interface Crumb {
  href?: string;
  label: string;
}

// Breadcrumbs, title and one-line description shared by every collection
export function CollectionHeader({
  crumbs,
  title,
  te,
  description,
}: {
  crumbs: Crumb[];
  title: string;
  te?: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12 pt-6 sm:pt-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--text-muted)]">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex items-center gap-1.5">
              {i > 0 ? <span aria-hidden="true">/</span> : null}
              {c.href ? (
                <Link href={c.href} className="hover:text-[var(--text-primary)] underline-offset-4 hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-[var(--text-primary)]">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl text-[var(--text-primary)]">{title}</h1>
      {te ? (
        <p lang="te" className="mt-1 font-telugu text-base text-[var(--text-muted)]">
          {te}
        </p>
      ) : null}
      <p className="mt-3 max-w-2xl text-[var(--text-muted)]">{description}</p>
    </div>
  );
}
