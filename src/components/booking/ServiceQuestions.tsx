import React from "react";
import { Disclosure } from "@/components/ui/Disclosure";
import type { ServiceQuestion } from "@/data/service-questions";

// The questions at the foot of a service page, laid out like /faq
export function ServiceQuestions({ items }: { items: ServiceQuestion[] }) {
  return (
    <section aria-labelledby="service-questions" className="container-page pb-[var(--section-y)] pt-4 lg:grid lg:grid-cols-12 lg:gap-12">
      <h2 id="service-questions" className="type-panel mb-2 lg:col-span-4 lg:pt-3">
        Questions and answers
      </h2>
      <ul className="border-b border-[var(--border)] lg:col-span-8">
        {items.map((item) => (
          <li key={item.q} className="border-t border-[var(--border)]">
            <Disclosure
              headingLevel="h3"
              summary={<span className="type-name py-3 normal-case">{item.q}</span>}
              panelClassName="pb-5"
            >
              <p className="max-w-[var(--measure)] text-[17px] leading-[1.65] text-[var(--text-muted)]">{item.a}</p>
            </Disclosure>
          </li>
        ))}
      </ul>
    </section>
  );
}
