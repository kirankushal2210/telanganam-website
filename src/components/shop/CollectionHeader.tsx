import React from "react";
import Link from "next/link";

export interface Crumb {
  href?: string;
  label: string;
}

/* Collection header (spec §2, SC-14, SC-15): breadcrumb (44px links, from
   globals), the page's h1 in the editorial serif and the section's one line,
   first on the page so the title and the products lead (audit #6). */
export function CollectionHeader({
  crumbs,
  title,
  description,
}: {
  crumbs: Crumb[];
  title: string;
  description: string;
}) {
  return (
    <div className="container-page pt-4 sm:pt-6">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-1.5 text-sm text-[var(--text-muted)]">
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
      <h1 className="type-editorial-xl mt-2">{title}</h1>
      <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.6] text-[var(--text-muted)]">{description}</p>
    </div>
  );
}
