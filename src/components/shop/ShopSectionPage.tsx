import React, { Suspense } from "react";
import Link from "next/link";
import { IkatBand } from "@/components/brand/IkatBand";
import { ShopCatalogView } from "@/components/shop/ShopCatalogView";
import { SHOP_SECTIONS, type ShopSection } from "@/data/sections";

// One shop section page: Telangana Kitchen, Handlooms or Gifts
export function ShopSectionPage({ section }: { section: ShopSection }) {
  const others = SHOP_SECTIONS.filter((s) => s.id !== section.id);
  return (
    <>
      <IkatBand />
      <section>
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 pt-12 sm:pt-16">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
              {section.label}
            </h1>
            <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
              {section.te}
            </span>
          </div>
          <p className="mt-3 text-[var(--text-muted)]">
            {section.line} We ship across India, or you can order on WhatsApp.
          </p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Also see{" "}
            {others.map((s, i) => (
              <React.Fragment key={s.id}>
                {i > 0 ? " · " : null}
                <Link href={s.href} className="font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]">
                  {s.label}
                </Link>
              </React.Fragment>
            ))}
            {" · "}
            <Link href="/shop" className="font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]">
              All products
            </Link>
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-16 text-sm text-[var(--text-muted)]">
            Loading products…
          </div>
        }
      >
        <ShopCatalogView categories={section.categories} />
      </Suspense>
    </>
  );
}
