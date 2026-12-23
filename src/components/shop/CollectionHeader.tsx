import React from "react";
import Image from "next/image";
import Link from "next/link";

export interface Crumb {
  href?: string;
  label: string;
}

/* Page header (spec §2, SC-14, SC-15): a white band with the breadcrumb, the
   page's h1 and its one line, and from 1024px a photo on the right. Phones
   get no photo, so the products stay on the first screen (audit #6); it is
   lazy, so phones do not download it either. */
export function CollectionHeader({
  crumbs,
  title,
  description,
  image,
  focus,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  description?: React.ReactNode;
  image?: string;
  /** Part of the photo to keep when cropped, e.g. "50% 0%" */
  focus?: string;
  /** The page's actions, under the line */
  children?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div className={`container-page relative z-10 pt-3 pb-7 sm:pt-5 sm:pb-9 ${image ? "lg:pt-8 lg:pb-14" : "lg:pb-10"}`}>
        <div className={image ? "lg:w-[54%]" : ""}>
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
          <h1 className="type-editorial-xl mt-2 text-balance">{title}</h1>
          {description ? (
            <p className="mt-2 max-w-[60ch] text-[15px] leading-normal text-[var(--text-muted)]">{description}</p>
          ) : null}
          {children ? <div className="mt-6">{children}</div> : null}
        </div>
      </div>
      {image ? (
        <div className="page-head__photo" aria-hidden="true">
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 1023px) 1px, 42vw"
            style={focus ? { objectPosition: focus } : undefined}
            className="object-cover"
          />
        </div>
      ) : null}
    </div>
  );
}
